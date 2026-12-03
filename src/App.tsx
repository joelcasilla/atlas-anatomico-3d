import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createAtlasViewer,
  isWebGL2Available,
  type AtlasCatalog,
  type AtlasViewer,
  type ProgressEvent,
  type StandardView,
} from './engine/atlas';
import {
  BODY_PROFILE_DEFAULTS,
  DEFAULT_PHYSIOLOGY_CONFIG,
  MALE_ONLY_STRUCTURE_IDS,
  NORMAL_PATHOLOGY_MODIFIERS,
  PhysiologyController,
  resolvePathologySimulation,
  type BodyProfile,
  type PhysiologyConfig,
  type PhysiologySystemKey,
  type PhysiologyTelemetry,
} from './engine/physiology';
import type { DiseaseStageIndex } from './data/pathologyProgression';
import { PHYSIOLOGY_STRINGS } from './i18n/physiologyTranslations';
import { PhysiologyPanel } from './components/PhysiologyPanel';
import { BodyProfileSelector } from './components/BodyProfileSelector';
import {
  BODY_COVERAGE_LAYERS,
  BodyCoverageControl,
} from './components/BodyCoverageControl';
import {
  Activity,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Focus,
  FolderTree,
  Globe,
  HelpCircle,
  Layers,
  Maximize2,
  Menu,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  CURATED_PLATES,
  resolveUiSystemId,
  type CuratedPlate,
  type SystemDefinition,
} from './data/anatomySpanish';
import { PATHOLOGIES, type PathologyEntry } from './data/pathologies';
import {
  SUPPORTED_LANGUAGES,
  UI_STRINGS,
  type AppLang,
} from './i18n/translations';
import {
  expandMultilingualQuery,
  formatLocalizedLabel,
  getLocalizedPlate,
  getLocalizedSystem,
} from './i18n/helpers';
import { localizePathology } from './i18n/pathologyTranslations';
import { AnatomyTree } from './components/AnatomyTree';
import { InspectorPanel } from './components/InspectorPanel';
import { PathologyPanel } from './components/PathologyPanel';
import { AttributionDialog } from './components/AttributionDialog';

type SidebarTab = 'systems' | 'pathologies' | 'plates' | 'tree';

const DATA_URL = '/anatomy-data/1.2.0/';
const SYSTEMS_BY_ID = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s]));

interface SearchMatch {
  id: string;
  label: string;
  labelLa: string | null;
  systemShort: string;
  systemColor: string;
}

function getInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem('atlas-lang');
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved as AppLang;
    }
  } catch {
    // ignore storage errors
  }
  return 'es';
}

export const App: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<AtlasViewer | null>(null);
  const physiologyRef = useRef<PhysiologyController | null>(null);
  const bodyProfileRef = useRef<BodyProfile>('male');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [lang, setLang] = useState<AppLang>(getInitialLang);
  const ui = UI_STRINGS[lang];
  const physUi = PHYSIOLOGY_STRINGS[lang];

  // Live 3D Physiology animation state
  const [physPanelOpen, setPhysPanelOpen] = useState(false);
  const [physConfig, setPhysConfig] = useState<PhysiologyConfig>(DEFAULT_PHYSIOLOGY_CONFIG);
  const [physTelemetry, setPhysTelemetry] = useState<PhysiologyTelemetry>({
    heartPhase: 'diastole',
    ecgSample: 0,
    breathPhase: 'inspiration',
    lungVolumePct: 0,
    brainWaveHz: 10.5,
    giMotilityCpm: 9,
    gfrMlMin: 105,
    bladderFillPct: 35,
    bladderPhase: 'filling',
    lymphDrainPct: 100,
    emgLoadPct: 45,
    skinTempC: 36.6,
  });

  const [catalog, setCatalog] = useState<AtlasCatalog | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [viewerReady, setViewerReady] = useState(false);

  // Navigation & layout state
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('systems');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSystem, setExpandedSystem] = useState<string | null>('nervous');
  const [activePlate, setActivePlate] = useState<string>('inner-body');
  const [activePathology, setActivePathology] = useState<PathologyEntry | null>(null);
  const [pathologySystemFilter, setPathologySystemFilter] = useState<string>('all');
  const [pathologySearch, setPathologySearch] = useState<string>('');
  const [aboutOpen, setAboutOpen] = useState(false);

  // Live viewer mirror state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [hiddenCount, setHiddenCount] = useState<number>(0);
  const [isIsolated, setIsIsolated] = useState<boolean>(false);
  const [transparency, setTransparency] = useState<number>(0);
  const [quality, setQuality] = useState<'standard' | 'economy'>('standard');
  const [currentView, setCurrentView] = useState<StandardView | null>('anterior');
  const [visibilityTick, setVisibilityTick] = useState<number>(0);
  const [layerOpacities, setLayerOpacities] = useState<Record<string, number>>({});
  const [progress, setProgress] = useState<ProgressEvent | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  // Persist language & sync document metadata
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = UI_STRINGS[lang].pageTitle;
    try {
      localStorage.setItem('atlas-lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  // Hide male-specific external genitalia whenever Female or Child body profile is active
  const enforceBodyProfileExclusions = useCallback((viewer: AtlasViewer, profile: BodyProfile) => {
    if (profile === 'male') return;
    const validIds = MALE_ONLY_STRUCTURE_IDS.filter((id) => viewer.catalog.index.get(id));
    if (validIds.length > 0) {
      viewer.hide(validIds, { source: 'ui' });
    }
  }, []);

  // Switch between Adult Male, Adult Female, and Child (~6 yr) body profiles
  const handleChangeBodyProfile = useCallback(
    (profile: BodyProfile) => {
      bodyProfileRef.current = profile;
      const viewer = viewerRef.current;
      const defaults = BODY_PROFILE_DEFAULTS[profile];
      if (viewer) {
        viewer.setBodyProfile(profile);
        enforceBodyProfileExclusions(viewer, profile);
      }
      setPhysConfig((prev) => {
        const next: PhysiologyConfig = {
          ...prev,
          bodyProfile: profile,
          bpm: defaults.bpm,
          rpm: defaults.rpm,
        };
        physiologyRef.current?.setConfig(next);
        return next;
      });
      if (viewer) {
        viewer.frameAll({ animate: true });
      }
    },
    [enforceBodyProfileExclusions],
  );

  // Apply a curated plate cleanly
  const applyPlate = useCallback(
    async (viewer: AtlasViewer, plate: CuratedPlate) => {
      setActivePlate(plate.id);
      setActivePathology(null);
      setLayerOpacities({});
      viewer.clearStructureOpacities();
      setPhysConfig((prev) => {
        if (!prev.pathology.pathologyId) return prev;
        const defaults = BODY_PROFILE_DEFAULTS[prev.bodyProfile];
        const next = {
          ...prev,
          circulatory: false,
          respiratory: false,
          nervous: false,
          digestive: false,
          urinary: false,
          endocrine: false,
          lymphatic: false,
          locomotor: false,
          playing: false,
          bpm: defaults.bpm,
          rpm: defaults.rpm,
          pathology: { ...NORMAL_PATHOLOGY_MODIFIERS },
        };
        physiologyRef.current?.setConfig(next);
        return next;
      });
      if (plate.mode === 'all') {
        viewer.clearIsolation({ source: 'ui' });
        viewer.exitSurroundings({ source: 'ui' });
        await viewer.loadAll();
        viewer.showHidden({ source: 'ui' });
        enforceBodyProfileExclusions(viewer, bodyProfileRef.current);
        viewer.setView(plate.view ?? 'anterior', { animate: true });
        return;
      }

      if (plate.mode === 'focus-surroundings' && plate.focusId) {
        await viewer.reset();
        await viewer.showSurroundings(plate.focusId, {
          level: plate.surroundingsLevel ?? 2,
          transparency: plate.transparency ?? 0.8,
          source: 'ui',
          focus: true,
        });
        enforceBodyProfileExclusions(viewer, bodyProfileRef.current);
        if (plate.view) viewer.setView(plate.view, { animate: true });
        return;
      }

      await viewer.reset();
      await viewer.addStructures(plate.structureIds, {
        select: false,
        focus: false,
        source: 'ui',
      });
      enforceBodyProfileExclusions(viewer, bodyProfileRef.current);

      if (plate.mode === 'multi-focus' && plate.focusId) {
        await viewer.selectStructure(plate.focusId, {
          source: 'ui',
          focus: true,
          ensureVisible: false,
        });
      } else {
        viewer.frameAll({ animate: true });
      }
      if (plate.view) {
        viewer.setView(plate.view, { animate: true });
      }
    },
    [enforceBodyProfileExclusions],
  );

  // Load & focus a pathology in 3D with X-Ray context (auto-switching body profile when recommended)
  const applyPathology = useCallback(
    async (pathology: PathologyEntry) => {
      const viewer = viewerRef.current;
      if (!viewer) return;
      setActivePlate('');
      setActivePathology(pathology);
      setSidebarOpen(false);
      setLayerOpacities({});
      viewer.clearStructureOpacities();

      const targetProfile: BodyProfile = pathology.recommendedBodyProfile ?? bodyProfileRef.current;
      if (targetProfile !== bodyProfileRef.current) {
        bodyProfileRef.current = targetProfile;
        viewer.setBodyProfile(targetProfile);
        setPhysConfig((prev) => {
          const next = { ...prev, bodyProfile: targetProfile };
          physiologyRef.current?.setConfig(next);
          return next;
        });
      }

      await viewer.reset();
      await viewer.addStructures(pathology.sceneIds, {
        select: false,
        focus: false,
        source: 'ui',
      });
      enforceBodyProfileExclusions(viewer, targetProfile);
      await viewer.selectStructure(pathology.focusId, {
        source: 'ui',
        focus: true,
        ensureVisible: false,
      });
      viewer.setTransparency(pathology.xrayTransparency, { source: 'ui' });
      setTransparency(viewer.transparency);
      if (pathology.view) {
        viewer.setView(pathology.view, { animate: true });
      }
    },
    [enforceBodyProfileExclusions],
  );

  // Update live 3D physiology animation config
  const updatePhysiology = useCallback((partial: Partial<PhysiologyConfig>) => {
    setPhysConfig((prev) => {
      const next = { ...prev, ...partial };
      physiologyRef.current?.setConfig(next);
      return next;
    });
  }, []);

  // Phase 3-5: Automatically adapt live 3D physiology for all 32 pathologies & 4D stages
  const handlePathologyStageChange = useCallback(
    (pathologyId: string, stage: DiseaseStageIndex) => {
      const sim = resolvePathologySimulation(pathologyId, stage);
      if (sim) {
        updatePhysiology({
          circulatory: sim.circulatory,
          respiratory: sim.respiratory,
          nervous: sim.nervous,
          digestive: sim.digestive,
          urinary: sim.urinary,
          endocrine: sim.endocrine,
          lymphatic: sim.lymphatic,
          locomotor: sim.locomotor,
          bpm: sim.bpm,
          rpm: sim.rpm,
          brainMode: sim.brainMode,
          endocrineAxis: sim.endocrineAxis,
          locomotorMode: sim.locomotorMode,
          pathology: sim.modifiers,
          playing: true,
        });
      } else {
        updatePhysiology({
          circulatory: false,
          respiratory: false,
          nervous: false,
          digestive: false,
          urinary: false,
          endocrine: false,
          lymphatic: false,
          locomotor: false,
          playing: false,
          pathology: { ...NORMAL_PATHOLOGY_MODIFIERS },
        });
      }
    },
    [updatePhysiology],
  );

  // Close pathology panel and restore healthy physiology modifiers
  const handleClosePathology = useCallback(() => {
    setActivePathology(null);
    const defaults = BODY_PROFILE_DEFAULTS[bodyProfileRef.current];
    updatePhysiology({
      circulatory: false,
      respiratory: false,
      nervous: false,
      digestive: false,
      urinary: false,
      endocrine: false,
      lymphatic: false,
      locomotor: false,
      playing: false,
      bpm: defaults.bpm,
      rpm: defaults.rpm,
      pathology: { ...NORMAL_PATHOLOGY_MODIFIERS },
    });
  }, [updatePhysiology]);

  // Load optimal 3D anatomy & camera framing for all 8 animated physiological systems
  const focusPhysiologySystem = useCallback(
    async (system: PhysiologySystemKey) => {
      const viewer = viewerRef.current;
      if (!viewer) return;
      setActivePlate('');
      setActivePathology(null);
      const cleanPatho = { ...NORMAL_PATHOLOGY_MODIFIERS };

      if (system === 'circulatory') {
        await viewer.reset();
        await viewer.addStructures(['cardiovascular'], { select: false, focus: false, source: 'ui' });
        viewer.setTransparency(0, { source: 'ui' });
        setTransparency(0);
        viewer.frameAll({ animate: true });
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ circulatory: true, playing: true, pathology: cleanPatho });
      } else if (system === 'respiratory') {
        await viewer.reset();
        await viewer.addStructures(
          ['visceral.respiratory_system', 'muscular.diaphragm', 'skeletal.thoracic_skeleton'],
          { select: false, focus: false, source: 'ui' },
        );
        await viewer.selectStructure('visceral.tracheobronchial_tree', { source: 'ui', focus: true, ensureVisible: false });
        viewer.setTransparency(0.62, { source: 'ui' });
        setTransparency(viewer.transparency);
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ respiratory: true, playing: true, pathology: cleanPatho });
      } else if (system === 'nervous') {
        await viewer.reset();
        await viewer.addStructures(
          ['nervous.brain', 'nervous.spinal_cord', 'nervous.cranial_nerves', 'nervous.spinal_nerves'],
          { select: false, focus: false, source: 'ui' },
        );
        await viewer.selectStructure('nervous.brainstem', { source: 'ui', focus: false, ensureVisible: false });
        viewer.focus(['nervous.brain'], { animate: true, padding: 1.35 });
        viewer.setTransparency(0.56, { source: 'ui' });
        setTransparency(viewer.transparency);
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ nervous: true, playing: true, pathology: cleanPatho });
      } else if (system === 'digestive') {
        await viewer.reset();
        await viewer.addStructures(
          ['visceral.digestive_system', 'cardiovascular.hepatic_portal_vein'],
          { select: false, focus: false, source: 'ui' },
        );
        await viewer.selectStructure('visceral.stomach', { source: 'ui', focus: false, ensureVisible: false });
        viewer.frameAll({ animate: true });
        viewer.setTransparency(0.45, { source: 'ui' });
        setTransparency(viewer.transparency);
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ digestive: true, playing: true, pathology: cleanPatho });
      } else if (system === 'urinary') {
        await viewer.reset();
        await viewer.addStructures(
          ['visceral.urinary_system', 'cardiovascular.abdominal_aorta', 'cardiovascular.left_renal_artery', 'cardiovascular.right_renal_artery'],
          { select: false, focus: false, source: 'ui' },
        );
        await viewer.selectStructure('visceral.urinary_bladder', { source: 'ui', focus: false, ensureVisible: false });
        viewer.frameAll({ animate: true });
        viewer.setTransparency(0.48, { source: 'ui' });
        setTransparency(viewer.transparency);
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ urinary: true, playing: true, pathology: cleanPatho });
      } else if (system === 'endocrine') {
        await viewer.reset();
        await viewer.addStructures(
          ['visceral.endocrine_glands', 'visceral.pancreas', 'visceral.liver', 'cardiovascular.heart', 'cardiovascular.aorta'],
          { select: false, focus: false, source: 'ui' },
        );
        await viewer.selectStructure('visceral.thyroid_gland', { source: 'ui', focus: false, ensureVisible: false });
        viewer.frameAll({ animate: true });
        viewer.setTransparency(0.45, { source: 'ui' });
        setTransparency(viewer.transparency);
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ endocrine: true, playing: true, pathology: cleanPatho });
      } else if (system === 'lymphatic') {
        await viewer.reset();
        await viewer.addStructures(['lymphoid', 'skeletal.thoracic_skeleton'], { select: false, focus: false, source: 'ui' });
        await viewer.selectStructure('lymphoid.spleen', { source: 'ui', focus: false, ensureVisible: false });
        viewer.frameAll({ animate: true });
        viewer.setTransparency(0.55, { source: 'ui' });
        setTransparency(viewer.transparency);
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ lymphatic: true, playing: true, pathology: cleanPatho });
      } else {
        await viewer.reset();
        const mode = physConfig.locomotorMode;
        const ids =
          mode === 'thermal'
            ? ['regions']
            : mode === 'marrow'
              ? ['skeletal', 'joints']
              : ['muscular', 'skeletal', 'joints', 'insertions'];
        await viewer.addStructures(ids, { select: false, focus: false, source: 'ui' });
        viewer.setTransparency(0, { source: 'ui' });
        setTransparency(0);
        viewer.frameAll({ animate: true });
        viewer.setView('anterior', { animate: true });
        updatePhysiology({ locomotor: true, playing: true, pathology: cleanPatho });
      }
    },
    [updatePhysiology, physConfig.locomotorMode],
  );

  // Initialize headless WebGL2 viewer
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    if (!isWebGL2Available()) {
      setWebglError('webgl');
      return;
    }

    const abort = new AbortController();
    let disposed = false;
    let instance: AtlasViewer | null = null;
    const unsubs: (() => void)[] = [];

    (async () => {
      try {
        const viewer = await createAtlasViewer({
          container,
          dataUrl: DATA_URL,
          quality: 'standard',
          lang: 'en',
          latin: true,
          background: '#06090f',
          colors: {
            highlight: '#38bdf8',
            hover: '#7dd3fc',
            ghostTint: '#94a3b8',
          },
          signal: abort.signal,
        });

        if (disposed) {
          viewer.dispose();
          return;
        }

        instance = viewer;
        viewerRef.current = viewer;
        const phys = new PhysiologyController(viewer);
        phys.onTelemetry((tel) => setPhysTelemetry(tel));
        physiologyRef.current = phys;
        setCatalog(viewer.catalog);
        setViewerReady(true);

        unsubs.push(
          viewer.on('select', (ev) => {
            setSelectedId(ev.primary);
          }),
          viewer.on('hover', (ev) => {
            setHoveredId(ev.id);
          }),
          viewer.on('visibility', (ev) => {
            setVisibleCount(ev.visible);
            setHiddenCount(ev.hidden.length);
            setIsIsolated(ev.isolate !== null);
            setVisibilityTick((t) => t + 1);
          }),
          viewer.on('surroundings', (ev) => {
            setTransparency(ev.transparency);
          }),
          viewer.on('progress', (ev) => {
            setProgress(ev);
          }),
          viewer.on('camera', () => {
            setCurrentView(viewer.currentView);
          }),
          viewer.on('quality', (ev) => {
            setQuality(ev.quality);
          }),
        );

        const defaultPlate = CURATED_PLATES[0];
        await applyPlate(viewer, defaultPlate);
      } catch (err) {
        if (!disposed && !abort.signal.aborted) {
          console.error('Error initializing 3D anatomy atlas:', err);
          setWebglError('load');
        }
      }
    })();

    return () => {
      disposed = true;
      abort.abort();
      for (const u of unsubs) u();
      if (physiologyRef.current) {
        physiologyRef.current.dispose();
        physiologyRef.current = null;
      }
      if (instance) {
        instance.dispose();
        viewerRef.current = null;
      }
    };
  }, [applyPlate]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
          searchInputRef.current?.blur();
        } else if (viewerRef.current?.primarySelection) {
          viewerRef.current.clearSelection({ source: 'keyboard' });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const getDisplayMode = useCallback(
    (id: string): 'hidden' | 'opaque' | 'ghost' | 'mixed' | 'absent' => {
      void visibilityTick;
      return viewerRef.current?.displayOf(id) ?? 'absent';
    },
    [visibilityTick],
  );

  const isSystemVisible = useCallback(
    (sys: SystemDefinition): boolean => {
      void visibilityTick;
      const viewer = viewerRef.current;
      if (!viewer) return false;
      return sys.structureIds.some((id) => {
        const mode = viewer.displayOf(id);
        return mode === 'opaque' || mode === 'ghost' || mode === 'mixed';
      });
    },
    [visibilityTick],
  );

  const handleToggleSystem = async (sys: SystemDefinition) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setActivePlate('');
    if (isSystemVisible(sys)) {
      viewer.hide(sys.structureIds, { source: 'ui' });
    } else {
      await viewer.show(sys.structureIds, { source: 'ui' });
      enforceBodyProfileExclusions(viewer, bodyProfileRef.current);
      const savedOp = layerOpacities[sys.id];
      if (savedOp !== undefined && savedOp > 0 && savedOp < 100) {
        viewer.setStructureOpacities(sys.structureIds, savedOp / 100);
      }
    }
  };

  // Independent per-layer fade opacity (0% hidden .. 1..99% translucent GPU pass .. 100% solid opaque)
  const handleSetLayerOpacity = useCallback(
    async (sys: SystemDefinition, pct: number) => {
      const viewer = viewerRef.current;
      if (!viewer) return;
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      setActivePlate('');

      if (clamped <= 0) {
        setLayerOpacities((prev) => {
          if (!(sys.id in prev)) return prev;
          const next = { ...prev };
          delete next[sys.id];
          return next;
        });
        viewer.clearStructureOpacities(sys.structureIds);
        if (isSystemVisible(sys)) {
          viewer.hide(sys.structureIds, { source: 'ui' });
        }
        return;
      }

      setLayerOpacities((prev) => {
        if (clamped >= 100) {
          if (!(sys.id in prev)) return prev;
          const next = { ...prev };
          delete next[sys.id];
          return next;
        }
        return { ...prev, [sys.id]: clamped };
      });

      if (!isSystemVisible(sys)) {
        await viewer.show(sys.structureIds, { source: 'ui' });
        enforceBodyProfileExclusions(viewer, bodyProfileRef.current);
      }
      viewer.setStructureOpacities(sys.structureIds, clamped / 100);
    },
    [enforceBodyProfileExclusions, isSystemVisible],
  );

  const handleResetLayerOpacities = useCallback(() => {
    const viewer = viewerRef.current;
    setLayerOpacities({});
    viewer?.clearStructureOpacities();
  }, []);

  // Apply body coverage percentage (0% = hide all, 1..99% = peel anatomical layers, 100% = full body)
  const handleApplyBodyPercentage = useCallback(async (pct: number) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setActivePlate(pct >= 100 ? 'full-body' : '');
    setActivePathology(null);
    setLayerOpacities({});
    viewer.clearStructureOpacities();

    if (pct <= 0) {
      viewer.clearIsolation({ source: 'ui' });
      viewer.exitSurroundings({ source: 'ui' });
      await viewer.reset();
      return;
    }

    if (pct >= 100) {
      viewer.clearIsolation({ source: 'ui' });
      viewer.exitSurroundings({ source: 'ui' });
      await viewer.loadAll();
      viewer.showHidden({ source: 'ui' });
      enforceBodyProfileExclusions(viewer, bodyProfileRef.current);
      return;
    }

    viewer.clearIsolation({ source: 'ui' });
    viewer.exitSurroundings({ source: 'ui' });

    const toShow: string[] = [];
    const toHide: string[] = [];
    for (const layer of BODY_COVERAGE_LAYERS) {
      if (layer.threshold <= pct) {
        toShow.push(...layer.structureIds);
      } else {
        toHide.push(...layer.structureIds);
      }
    }
    // Ensure at least skeletal core is shown for 1..9%
    if (toShow.length === 0) {
      const first = BODY_COVERAGE_LAYERS[0]!;
      toShow.push(...first.structureIds);
      const idx = toHide.indexOf(first.structureIds[0]!);
      if (idx >= 0) toHide.splice(idx, first.structureIds.length);
    }
    // Also hide optional reproductive/insertions below 100%
    toHide.push('visceral.genital_systems', 'insertions');

    if (toShow.length > 0) {
      await viewer.show(toShow, { source: 'ui' });
    }
    if (toHide.length > 0) {
      viewer.hide(toHide, { source: 'ui' });
    }
    enforceBodyProfileExclusions(viewer, bodyProfileRef.current);
  }, [enforceBodyProfileExclusions]);

  const handleSoloSystem = async (sys: SystemDefinition) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setActivePlate('');
    setActivePathology(null);
    await viewer.reset();
    await viewer.addStructures(sys.structureIds, {
      select: false,
      focus: false,
      source: 'ui',
    });
    viewer.frameAll({ animate: true });
    viewer.setView('anterior', { animate: true });
  };

  const handleSelectStructure = async (id: string, keepPathology = false) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setSearchOpen(false);
    if (!keepPathology) setActivePathology(null);
    await viewer.selectStructure(id, {
      source: 'ui',
      focus: true,
      ensureVisible: true,
    });
  };

  const handleToggleNodeVisibility = async (id: string) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const mode = viewer.displayOf(id);
    if (mode === 'opaque' || mode === 'ghost' || mode === 'mixed') {
      viewer.hide([id], { source: 'ui' });
    } else {
      await viewer.show([id], { source: 'ui' });
    }
  };

  const handleIsolate = (id: string) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (viewer.isolates(id)) {
      viewer.clearIsolation({ source: 'ui' });
    } else {
      viewer.isolate([id], { source: 'ui' });
      viewer.focus([id], { animate: true });
    }
  };

  const handleSurroundings = async (id: string) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (viewer.surroundings.explicit && viewer.transparency > 0) {
      viewer.exitSurroundings({ source: 'ui' });
      setTransparency(viewer.transparency);
    } else {
      await viewer.showSurroundings(id, {
        level: 2,
        transparency: 0.8,
        source: 'ui',
        focus: true,
      });
      if (viewer.transparency === 0) {
        viewer.setTransparency(0.8, { source: 'ui' });
      }
      setTransparency(viewer.transparency);
    }
  };

  const handleHideStructure = (id: string) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.hide([id], { source: 'ui' });
    viewer.clearSelection({ source: 'ui' });
  };

  const handleFocusStructure = (id: string) => {
    viewerRef.current?.focus([id], { animate: true });
  };

  // Multilingual search across ES, EN, PT, FR, DE, LA
  const searchResults: SearchMatch[] = useMemo(() => {
    if (!catalog || !searchQuery.trim()) return [];
    const expanded = expandMultilingualQuery(searchQuery);
    const seen = new Map<string, number>();

    for (const q of expanded) {
      const hits = catalog.search.search(q, { lang: 'en', limit: 22 });
      for (const hit of hits) {
        const prev = seen.get(hit.id);
        if (prev === undefined || hit.score > prev) {
          seen.set(hit.id, hit.score);
        }
      }
    }

    return Array.from(seen.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 24)
      .map(([id]) => {
        const node = catalog.index.get(id);
        const la = catalog.names.entry(id, 'la')?.name ?? null;
        const ancestorIds = node ? catalog.index.ancestors(node).map((a) => a.id) : [];
        const uiSysId = node ? resolveUiSystemId(id, node.system, ancestorIds) : 'skeletal';
        const sysMeta = SYSTEMS_BY_ID.get(uiSysId);
        const locSys = sysMeta ? getLocalizedSystem(sysMeta, lang) : null;
        return {
          id,
          label: formatLocalizedLabel(id, lang, catalog, node?.side),
          labelLa: la,
          systemShort: locSys?.short ?? '',
          systemColor: sysMeta?.color ?? '#94a3b8',
        };
      });
  }, [catalog, searchQuery, lang]);

  // Hover tooltip metadata
  const hoverMeta = useMemo(() => {
    if (!catalog || !hoveredId) return null;
    const node = catalog.index.get(hoveredId);
    if (!node) return null;
    const la = catalog.names.entry(hoveredId, 'la')?.name ?? null;
    const ancestorIds = catalog.index.ancestors(node).map((a) => a.id);
    const uiSysId = resolveUiSystemId(hoveredId, node.system, ancestorIds);
    const sysMeta = SYSTEMS_BY_ID.get(uiSysId);
    return {
      label: formatLocalizedLabel(hoveredId, lang, catalog, node.side),
      labelLa: la,
      color: sysMeta?.color ?? '#38bdf8',
    };
  }, [catalog, hoveredId, lang]);

  const isLoading = progress?.phase === 'loading' && progress.totalFiles > progress.loadedFiles;
  const loadPct =
    progress && progress.totalFiles > 0
      ? Math.round((progress.loadedFiles / progress.totalFiles) * 100)
      : 0;

  const views: { id: StandardView; label: string }[] = [
    { id: 'anterior', label: ui.viewAnt },
    { id: 'posterior', label: ui.viewPost },
    { id: 'left', label: ui.viewLeft },
    { id: 'right', label: ui.viewRight },
    { id: 'superior', label: ui.viewSup },
    { id: 'inferior', label: ui.viewInf },
  ];

  const anyPhysActive =
    physConfig.circulatory ||
    physConfig.respiratory ||
    physConfig.nervous ||
    physConfig.digestive ||
    physConfig.urinary ||
    physConfig.endocrine ||
    physConfig.lymphatic ||
    physConfig.locomotor;

  const activeLocalizedPathology = activePathology
    ? localizePathology(activePathology, lang)
    : null;

  return (
    <div className="atlas-shell">
      {/* Top Bar */}
      <header className="atlas-header">
        <div className="atlas-brand">
          <button
            type="button"
            className="btn-icon mobile-toggle-btn"
            aria-label={ui.tabSystems}
            onClick={() => setSidebarOpen((o) => !o)}
          >
            <Menu size={18} />
          </button>

          <div className="atlas-brand-mark" aria-hidden="true">
            <Activity size={17} />
          </div>

          <div className="atlas-title-group">
            <h1 className="atlas-title">{ui.brandTitle}</h1>
            <span className="atlas-title-tag">{ui.brandTag}</span>
          </div>

          {catalog && (
            <div className="atlas-telemetry">
              <span>
                <strong>{visibleCount.toLocaleString()}</strong> /{' '}
                {catalog.index.structures.length.toLocaleString()} {ui.structuresLabel}
              </span>
            </div>
          )}
        </div>

        {/* Search */}
        <div className="atlas-search-wrap">
          <div className="atlas-search-input-box">
            <Search size={15} color="#657489" />
            <input
              ref={searchInputRef}
              type="text"
              className="atlas-search-input"
              placeholder={ui.searchPlaceholder}
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              aria-label={ui.searchPlaceholder}
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label={ui.ctrlClear}
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
              >
                <X size={14} color="#9aa7b8" />
              </button>
            ) : (
              <span className="atlas-search-kbd">/</span>
            )}
          </div>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="atlas-search-results" role="listbox">
              {searchResults.length === 0 ? (
                <div style={{ padding: '12px', color: '#657489', fontSize: 12 }}>
                  {ui.searchNoResults(searchQuery)}
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="atlas-search-item"
                    onClick={() => handleSelectStructure(item.id)}
                  >
                    <div className="atlas-search-item-main">
                      <span className="atlas-search-item-name">{item.label}</span>
                      {item.labelLa && lang !== 'la' && (
                        <span className="atlas-search-item-latin">{item.labelLa}</span>
                      )}
                    </div>
                    <span className="atlas-search-item-sys">
                      <span
                        className="system-dot"
                        style={{ width: 7, height: 7, backgroundColor: item.systemColor }}
                      />
                      {item.systemShort}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Header Actions + Language Selector */}
        <div className="atlas-header-actions">
          <label className="lang-picker" title="Idioma / Language">
            <Globe size={14} />
            <select
              className="lang-select"
              value={lang}
              aria-label="Language"
              onChange={(e) => setLang(e.target.value as AppLang)}
            >
              {SUPPORTED_LANGUAGES.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.short} · {opt.nativeName}
                </option>
              ))}
            </select>
          </label>

          <BodyProfileSelector
            profile={physConfig.bodyProfile}
            lang={lang}
            disabled={!viewerReady}
            onChange={handleChangeBodyProfile}
          />

          <BodyCoverageControl
            lang={lang}
            disabled={!viewerReady}
            isSystemVisible={isSystemVisible}
            layerOpacities={layerOpacities}
            onApplyPercentage={handleApplyBodyPercentage}
            onToggleSystem={handleToggleSystem}
            onSetLayerOpacity={handleSetLayerOpacity}
            onResetLayerOpacities={handleResetLayerOpacities}
          />

          <button
            type="button"
            className="btn-ghost"
            disabled={!viewerReady}
            onClick={() => {
              if (viewerRef.current) applyPlate(viewerRef.current, CURATED_PLATES[0]);
            }}
            title={ui.resetTitle}
          >
            <RotateCcw size={14} />
            {ui.resetBtn}
          </button>

          <button
            type="button"
            className="btn-icon"
            aria-label={ui.helpTitle}
            title={ui.helpTitle}
            onClick={() => setAboutOpen(true)}
          >
            <HelpCircle size={17} />
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="atlas-workspace">
        {/* Left Sidebar */}
        <aside className={`atlas-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label={ui.tabSystems}>
          <div className="sidebar-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'systems'}
              className={`sidebar-tab ${sidebarTab === 'systems' ? 'active' : ''}`}
              onClick={() => setSidebarTab('systems')}
            >
              <Layers size={13} />
              {ui.tabSystems}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'pathologies'}
              className={`sidebar-tab ${sidebarTab === 'pathologies' ? 'active' : ''}`}
              onClick={() => setSidebarTab('pathologies')}
            >
              <Stethoscope size={13} />
              {ui.tabPathologies}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'plates'}
              className={`sidebar-tab ${sidebarTab === 'plates' ? 'active' : ''}`}
              onClick={() => setSidebarTab('plates')}
            >
              <BookOpen size={13} />
              {ui.tabPlates}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'tree'}
              className={`sidebar-tab ${sidebarTab === 'tree' ? 'active' : ''}`}
              onClick={() => setSidebarTab('tree')}
            >
              <FolderTree size={13} />
              {ui.tabTree}
            </button>
          </div>

          <div className="sidebar-scroll">
            {sidebarTab === 'systems' && (
              <>
                <div className="sidebar-section-meta">
                  <span>{ui.systemsCount(ANATOMY_SYSTEMS.length)}</span>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      const fullPlate = CURATED_PLATES.find((p) => p.id === 'full-body');
                      if (viewerRef.current && fullPlate) applyPlate(viewerRef.current, fullPlate);
                    }}
                  >
                    {ui.activateAll}
                  </button>
                </div>

                {ANATOMY_SYSTEMS.map((sys) => {
                  const visible = isSystemVisible(sys);
                  const expanded = expandedSystem === sys.id;
                  const locSys = getLocalizedSystem(sys, lang);
                  return (
                    <div
                      key={sys.id}
                      className={`system-card ${visible ? 'visible' : ''}`}
                    >
                      <div className="system-card-row">
                        <span
                          className="system-dot"
                          style={{
                            backgroundColor: sys.color,
                            opacity: visible ? 1 : 0.35,
                          }}
                        />

                        <button
                          type="button"
                          className="system-info-btn"
                          onClick={() =>
                            setExpandedSystem(expanded ? null : sys.id)
                          }
                        >
                          <span className="system-name">{locSys.name}</span>
                          {lang !== 'la' && (
                            <span className="system-latin">{sys.nameLa}</span>
                          )}
                        </button>

                        <div className="system-actions">
                          <button
                            type="button"
                            className="sys-act-btn"
                            title={`${ui.isolate} ${locSys.name}`}
                            aria-label={`${ui.isolate} ${locSys.name}`}
                            onClick={() => handleSoloSystem(sys)}
                          >
                            <Focus size={14} />
                          </button>

                          <button
                            type="button"
                            className={`sys-act-btn ${visible ? 'on' : ''}`}
                            title={locSys.name}
                            aria-label={locSys.name}
                            onClick={() => handleToggleSystem(sys)}
                          >
                            {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                          </button>

                          <button
                            type="button"
                            className="sys-act-btn"
                            aria-label={locSys.name}
                            onClick={() =>
                              setExpandedSystem(expanded ? null : sys.id)
                            }
                          >
                            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="system-organs">
                          <p className="system-desc">{locSys.description}</p>
                          {sys.keyOrgans.length > 0 && (
                            <div className="organ-chips">
                              {sys.keyOrgans.map((organ) => {
                                const organLabel =
                                  lang === 'es'
                                    ? organ.labelEs
                                    : formatLocalizedLabel(
                                        organ.id,
                                        lang,
                                        catalog,
                                        catalog?.index.get(organ.id)?.side,
                                      );
                                return (
                                  <button
                                    key={organ.id}
                                    type="button"
                                    className="organ-chip"
                                    onClick={() => handleSelectStructure(organ.id)}
                                  >
                                    {organLabel}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {sidebarTab === 'pathologies' && (
              <>
                <div className="sidebar-section-meta">
                  <span>{ui.pathologiesMeta(PATHOLOGIES.length)}</span>
                </div>

                <div className="pathology-search-box">
                  <Search size={13} color="#657489" />
                  <input
                    type="text"
                    className="pathology-search-input"
                    value={pathologySearch}
                    onChange={(e) => setPathologySearch(e.target.value)}
                    placeholder={`${ui.tabPathologies}… (ICD-11 / ${ui.frequentSymptoms.toLowerCase()})`}
                    aria-label={ui.tabPathologies}
                  />
                  {pathologySearch && (
                    <button
                      type="button"
                      onClick={() => setPathologySearch('')}
                      aria-label={ui.ctrlClear}
                    >
                      <X size={13} color="#9aa7b8" />
                    </button>
                  )}
                </div>

                <div className="pathology-filter-bar" role="group">
                  <button
                    type="button"
                    className={`filter-chip ${pathologySystemFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setPathologySystemFilter('all')}
                  >
                    {ui.filterAll}
                  </button>
                  {ANATOMY_SYSTEMS.filter((s) =>
                    PATHOLOGIES.some((p) => p.systemId === s.id),
                  ).map((sys) => {
                    const locSys = getLocalizedSystem(sys, lang);
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        className={`filter-chip ${pathologySystemFilter === sys.id ? 'active' : ''}`}
                        onClick={() => setPathologySystemFilter(sys.id)}
                      >
                        <span
                          className="system-dot"
                          style={{ width: 6, height: 6, backgroundColor: sys.color }}
                        />
                        {locSys.short}
                      </button>
                    );
                  })}
                </div>

                {PATHOLOGIES.filter((p) => {
                  if (pathologySystemFilter !== 'all' && p.systemId !== pathologySystemFilter) {
                    return false;
                  }
                  if (!pathologySearch.trim()) return true;
                  const q = pathologySearch.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                  const locP = localizePathology(p, lang);
                  const haystack = `${locP.name} ${locP.tagline} ${p.name} ${p.icd11} ${locP.symptoms.join(' ')}`
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '');
                  return haystack.includes(q);
                }).map((patho) => {
                  const sysMeta = SYSTEMS_BY_ID.get(patho.systemId);
                  const locP = localizePathology(patho, lang);
                  return (
                    <button
                      key={patho.id}
                      type="button"
                      className={`pathology-card ${activePathology?.id === patho.id ? 'active' : ''}`}
                      onClick={() => applyPathology(patho)}
                    >
                      <div className="plate-head">
                        <div className="plate-title-wrap">
                          <span
                            className="system-dot"
                            style={{ backgroundColor: sysMeta?.color ?? '#f43f5e' }}
                          />
                          <span className="plate-title">{locP.name}</span>
                        </div>
                        <div className="plate-badges-right">
                          {patho.recommendedBodyProfile === 'female' && (
                            <span className="plate-profile-pill female">
                              {lang === 'en' ? 'Female' : lang === 'pt' ? 'Mulher' : lang === 'fr' ? 'Femme' : lang === 'de' ? 'Frau' : lang === 'la' ? 'Femina' : 'Mujer'}
                            </span>
                          )}
                          {patho.recommendedBodyProfile === 'child' && (
                            <span className="plate-profile-pill child">
                              {lang === 'en' ? 'Child' : lang === 'pt' ? 'Criança' : lang === 'fr' ? 'Enfant' : lang === 'de' ? 'Kind' : lang === 'la' ? 'Puer' : 'Niño'}
                            </span>
                          )}
                          <span className="plate-badge">{ui.severityMap[patho.severity]}</span>
                        </div>
                      </div>
                      <span className="plate-subtitle">{locP.tagline}</span>
                    </button>
                  );
                })}
              </>
            )}

            {sidebarTab === 'plates' && (
              <>
                <div className="sidebar-section-meta">
                  <span>{ui.platesMeta}</span>
                </div>
                {CURATED_PLATES.map((plate) => {
                  const locPlate = getLocalizedPlate(plate, lang);
                  return (
                    <button
                      key={plate.id}
                      type="button"
                      className={`plate-card ${activePlate === plate.id ? 'active' : ''}`}
                      onClick={() => {
                        if (viewerRef.current) applyPlate(viewerRef.current, plate);
                        setSidebarOpen(false);
                      }}
                    >
                      <div className="plate-head">
                        <div className="plate-title-wrap">
                          <span
                            className="system-dot"
                            style={{ backgroundColor: plate.color }}
                          />
                          <span className="plate-title">{locPlate.title}</span>
                        </div>
                        <span className="plate-badge">{locPlate.badge}</span>
                      </div>
                      <span className="plate-subtitle">{locPlate.subtitle}</span>
                    </button>
                  );
                })}
              </>
            )}

            {sidebarTab === 'tree' && catalog && (
              <AnatomyTree
                catalog={catalog}
                lang={lang}
                selectedId={selectedId}
                getDisplayMode={getDisplayMode}
                onSelect={handleSelectStructure}
                onToggleVisibility={handleToggleNodeVisibility}
              />
            )}
          </div>
        </aside>

        {/* Central 3D Viewport */}
        <main
          className="atlas-stage-wrap"
          onPointerMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
          onClick={() => {
            if (searchOpen) setSearchOpen(false);
          }}
        >
          {/* Loading Ribbon */}
          {isLoading && (
            <div className="atlas-progress-bar">
              <div className="atlas-progress-track">
                <div className="atlas-progress-fill" style={{ width: `${loadPct}%` }} />
              </div>
              <div className="atlas-progress-pill">
                <span className="spinner" />
                <span>{ui.loadingGeometry(progress.loadedFiles, progress.totalFiles, loadPct)}</span>
              </div>
            </div>
          )}

          {/* Active Dissection, Physiology & Pathology Banner Pills */}
          {(activeLocalizedPathology ||
            isIsolated ||
            hiddenCount > 0 ||
            (!physPanelOpen && physConfig.playing && anyPhysActive)) && (
            <div className="stage-status-pills">
              {!physPanelOpen && physConfig.playing && anyPhysActive && (
                <div className="stage-pill">
                  <span className="phys-live-dot live" />
                  <span>
                    {physUi.activeBanner(
                      [
                        physConfig.circulatory ? physUi.circTitle : null,
                        physConfig.respiratory ? physUi.respTitle : null,
                        physConfig.nervous ? physUi.nervTitle : null,
                        physConfig.digestive ? physUi.digTitle : null,
                        physConfig.urinary ? physUi.uriTitle : null,
                        physConfig.endocrine ? physUi.endoTitle : null,
                        physConfig.lymphatic ? physUi.lymphTitle : null,
                        physConfig.locomotor ? physUi.locoTitle : null,
                      ].filter((x): x is string => Boolean(x)),
                    )}
                  </span>
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={() => setPhysPanelOpen(true)}
                  >
                    {physUi.dockBtn}
                  </button>
                </div>
              )}
              {activeLocalizedPathology && (
                <div className="stage-pill pathology-stage-banner">
                  <Stethoscope size={13} color="#fda4af" />
                  <span>{ui.pathologyBanner(activeLocalizedPathology.name)}</span>
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={handleClosePathology}
                  >
                    {ui.close}
                  </button>
                </div>
              )}
              {isIsolated && (
                <div className="stage-pill">
                  <Focus size={13} color="#38bdf8" />
                  <span>{ui.isolatedBanner}</span>
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={() => viewerRef.current?.clearIsolation({ source: 'ui' })}
                  >
                    {ui.exitIsolation}
                  </button>
                </div>
              )}
              {hiddenCount > 0 && (
                <div className="stage-pill">
                  <EyeOff size={13} color="#9aa7b8" />
                  <span>{ui.hiddenBanner(hiddenCount)}</span>
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={() => viewerRef.current?.showHidden({ source: 'ui' })}
                  >
                    {ui.showAllHidden}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* WebGL2 Canvas Container */}
          {webglError ? (
            <div
              style={{
                height: '100%',
                display: 'grid',
                placeItems: 'center',
                padding: 32,
                textAlign: 'center',
                color: '#9aa7b8',
              }}
            >
              <div style={{ maxWidth: 420 }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#eef2f7' }}>
                  {ui.webglUnavailable}
                </h2>
                <p>{ui.webglFallback}</p>
              </div>
            </div>
          ) : (
            <div ref={stageRef} className="atlas-canvas-host" />
          )}

          {/* Live 3D Physiology Controls Overlay */}
          <PhysiologyPanel
            open={physPanelOpen}
            lang={lang}
            config={physConfig}
            telemetry={physTelemetry}
            linkedPathologyName={activeLocalizedPathology?.name ?? null}
            onUpdate={updatePhysiology}
            onFocusSystem={focusPhysiologySystem}
            onClose={() => setPhysPanelOpen(false)}
          />

          {/* Bottom Camera, Physiology & X-Ray Control Dock */}
          <div className="viewport-dock" role="toolbar">
            <button
              type="button"
              className={`dock-btn phys-dock-btn ${
                physConfig.playing && anyPhysActive ? 'running' : physPanelOpen ? 'active' : ''
              }`}
              title={physUi.dockBtnTitle}
              onClick={() => setPhysPanelOpen((v) => !v)}
            >
              <span className={`phys-live-dot ${physConfig.playing && anyPhysActive ? 'live' : ''}`} />
              <Activity size={13} />
              <span>{physUi.dockBtn}</span>
            </button>

            <div className="dock-divider" />

            <div className="dock-group">
              <Compass size={14} color="#657489" style={{ marginRight: 4 }} />
              {views.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`dock-btn ${currentView === v.id ? 'active' : ''}`}
                  onClick={() => viewerRef.current?.setView(v.id, { animate: true })}
                >
                  {v.label}
                </button>
              ))}
              <button
                type="button"
                className="dock-btn"
                title={ui.frameAllTitle}
                onClick={() => viewerRef.current?.frameAll({ animate: true })}
              >
                <Maximize2 size={13} />
                {ui.frameAll}
              </button>
            </div>

            <div className="dock-divider" />

            <div className="xray-slider-wrap" title={ui.xrayTitle}>
              <button
                type="button"
                className={`dock-btn ${transparency > 0 ? 'active' : ''}`}
                onClick={() => {
                  const viewer = viewerRef.current;
                  if (!viewer) return;
                  if (transparency > 0) {
                    viewer.setTransparency(0, { source: 'ui' });
                  } else {
                    viewer.setTransparency(0.78, { source: 'ui' });
                  }
                }}
              >
                {ui.xray}
              </button>
              <input
                type="range"
                min={0}
                max={95}
                step={5}
                value={Math.round(transparency * 100)}
                className="xray-slider"
                aria-label={ui.xrayTitle}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  viewerRef.current?.setTransparency(val, { source: 'ui' });
                }}
              />
              <span className="xray-val">{Math.round(transparency * 100)}%</span>
            </div>

            <div className="dock-divider" />

            <button
              type="button"
              className="dock-btn"
              title={ui.qualityTitle}
              onClick={() => {
                const next = quality === 'standard' ? 'economy' : 'standard';
                viewerRef.current?.setQuality(next);
              }}
            >
              {quality === 'standard' ? ui.qualityHd : ui.qualityLite}
            </button>
          </div>
        </main>

        {/* Right Panel: Pathology Visual Atlas OR Structure Inspector */}
        {activePathology ? (
          <PathologyPanel
            pathology={activePathology}
            lang={lang}
            catalog={catalog}
            physConfig={physConfig}
            physTelemetry={physTelemetry}
            onStageChange={handlePathologyStageChange}
            onToggleSimPlaying={() => updatePhysiology({ playing: !physConfig.playing })}
            onClose={handleClosePathology}
            onFocusStructure={(id) => handleSelectStructure(id, true)}
            onRefocusPathology={applyPathology}
          />
        ) : (
          catalog &&
          selectedId && (
            <InspectorPanel
              catalog={catalog}
              lang={lang}
              structureId={selectedId}
              isIsolated={isIsolated}
              xrayActive={transparency > 0}
              onClose={() => viewerRef.current?.clearSelection({ source: 'ui' })}
              onSelectStructure={handleSelectStructure}
              onIsolate={handleIsolate}
              onSurroundings={handleSurroundings}
              onHide={handleHideStructure}
              onFocus={handleFocusStructure}
              onOpenSystemPathologies={(sysId) => {
                setSidebarTab('pathologies');
                setPathologySystemFilter(sysId);
                setSidebarOpen(true);
              }}
            />
          )
        )}
      </div>

      {/* Hover Tooltip */}
      {hoverMeta && !searchOpen && (
        <div
          className="hover-tooltip"
          style={{
            left: Math.min(cursorPos.x + 16, window.innerWidth - 295),
            top: Math.max(cursorPos.y - 12, 64),
          }}
        >
          <div className="hover-tooltip-top">
            <span
              className="system-dot"
              style={{ width: 8, height: 8, backgroundColor: hoverMeta.color }}
            />
            <span className="hover-tooltip-name">{hoverMeta.label}</span>
          </div>
          {hoverMeta.labelLa && lang !== 'la' && (
            <div className="hover-tooltip-latin">{hoverMeta.labelLa}</div>
          )}
        </div>
      )}

      {/* Attribution & Shortcuts Dialog */}
      <AttributionDialog open={aboutOpen} lang={lang} onClose={() => setAboutOpen(false)} />
    </div>
  );
};

export default App;

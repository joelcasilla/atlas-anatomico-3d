import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createAtlasViewer,
  isWebGL2Available,
  type AtlasCatalog,
  type AtlasViewer,
  type ProgressEvent,
  type StandardView,
} from '@authorod/svitylo-3d-anatomy-atlas/core';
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
  HelpCircle,
  Layers,
  Maximize2,
  Menu,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  CURATED_PLATES,
  expandSpanishQuery,
  formatSpanishLabel,
  resolveUiSystemId,
  type CuratedPlate,
  type SystemDefinition,
} from './data/anatomySpanish';
import { AnatomyTree } from './components/AnatomyTree';
import { InspectorPanel } from './components/InspectorPanel';
import { AttributionDialog } from './components/AttributionDialog';

type SidebarTab = 'systems' | 'plates' | 'tree';

const DATA_URL = '/anatomy-data/1.2.0/';
const SYSTEMS_BY_ID = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s]));

interface SearchMatch {
  id: string;
  labelEs: string;
  labelLa: string | null;
  systemShort: string;
  systemColor: string;
}

export const App: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<AtlasViewer | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [catalog, setCatalog] = useState<AtlasCatalog | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [viewerReady, setViewerReady] = useState(false);

  // Navigation & layout state
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('systems');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSystem, setExpandedSystem] = useState<string | null>('nervous');
  const [activePlate, setActivePlate] = useState<string>('inner-body');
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
  const [progress, setProgress] = useState<ProgressEvent | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  // Apply a curated plate cleanly
  const applyPlate = useCallback(async (viewer: AtlasViewer, plate: CuratedPlate) => {
    setActivePlate(plate.id);
    if (plate.mode === 'all') {
      viewer.clearIsolation({ source: 'ui' });
      viewer.exitSurroundings({ source: 'ui' });
      await viewer.loadAll();
      viewer.showHidden({ source: 'ui' });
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
      if (plate.view) viewer.setView(plate.view, { animate: true });
      return;
    }

    await viewer.reset();
    await viewer.addStructures(plate.structureIds, {
      select: false,
      focus: false,
      source: 'ui',
    });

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
  }, []);

  // Initialize headless WebGL2 viewer
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    if (!isWebGL2Available()) {
      setWebglError(
        'Tu navegador o dispositivo no dispone de WebGL2 activo. Activa la aceleración por hardware para explorar el cuerpo humano 3D.',
      );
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

        // Load flagship internal body anatomy on startup
        const defaultPlate = CURATED_PLATES[0];
        await applyPlate(viewer, defaultPlate);
      } catch (err) {
        if (!disposed && !abort.signal.aborted) {
          console.error('Error initializing 3D anatomy atlas:', err);
          setWebglError('No se pudo cargar el conjunto de datos anatómicos 3D.');
        }
      }
    })();

    return () => {
      disposed = true;
      abort.abort();
      for (const u of unsubs) u();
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

  // Compute display mode helper
  const getDisplayMode = useCallback(
    (id: string): 'hidden' | 'opaque' | 'ghost' | 'mixed' | 'absent' => {
      // depend on visibilityTick so React re-renders accurately
      void visibilityTick;
      return viewerRef.current?.displayOf(id) ?? 'absent';
    },
    [visibilityTick],
  );

  // Check if a UI medical system is visible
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

  // Toggle a medical system layer
  const handleToggleSystem = async (sys: SystemDefinition) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setActivePlate('');
    if (isSystemVisible(sys)) {
      viewer.hide(sys.structureIds, { source: 'ui' });
    } else {
      await viewer.show(sys.structureIds, { source: 'ui' });
    }
  };

  // Solo a single medical system
  const handleSoloSystem = async (sys: SystemDefinition) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setActivePlate('');
    await viewer.reset();
    await viewer.addStructures(sys.structureIds, {
      select: false,
      focus: false,
      source: 'ui',
    });
    viewer.frameAll({ animate: true });
    viewer.setView('anterior', { animate: true });
  };

  // Select & zoom to any structure (from organ chips, search, tree, or inspector)
  const handleSelectStructure = async (id: string) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setSearchOpen(false);
    await viewer.selectStructure(id, {
      source: 'ui',
      focus: true,
      ensureVisible: true,
    });
  };

  // Toggle any tree node visibility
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

  // Inspector actions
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

  // Bilingual Spanish + Latin + English search over all 4,484 structures
  const searchResults: SearchMatch[] = useMemo(() => {
    if (!catalog || !searchQuery.trim()) return [];
    const expanded = expandSpanishQuery(searchQuery);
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
        const en = catalog.names.label(id, 'en');
        const la = catalog.names.entry(id, 'la')?.name ?? null;
        const ancestorIds = node ? catalog.index.ancestors(node).map((a) => a.id) : [];
        const uiSysId = node ? resolveUiSystemId(id, node.system, ancestorIds) : 'skeletal';
        const sysMeta = SYSTEMS_BY_ID.get(uiSysId);
        return {
          id,
          labelEs: formatSpanishLabel(id, en, node?.side),
          labelLa: la,
          systemShort: sysMeta?.shortEs ?? 'Anatomía',
          systemColor: sysMeta?.color ?? '#94a3b8',
        };
      });
  }, [catalog, searchQuery]);

  // Hover tooltip metadata
  const hoverMeta = useMemo(() => {
    if (!catalog || !hoveredId) return null;
    const node = catalog.index.get(hoveredId);
    if (!node) return null;
    const en = catalog.names.label(hoveredId, 'en');
    const la = catalog.names.entry(hoveredId, 'la')?.name ?? null;
    const ancestorIds = catalog.index.ancestors(node).map((a) => a.id);
    const uiSysId = resolveUiSystemId(hoveredId, node.system, ancestorIds);
    const sysMeta = SYSTEMS_BY_ID.get(uiSysId);
    return {
      labelEs: formatSpanishLabel(hoveredId, en, node.side),
      labelLa: la,
      color: sysMeta?.color ?? '#38bdf8',
    };
  }, [catalog, hoveredId]);

  const isLoading = progress?.phase === 'loading' && progress.totalFiles > progress.loadedFiles;
  const loadPct =
    progress && progress.totalFiles > 0
      ? Math.round((progress.loadedFiles / progress.totalFiles) * 100)
      : 0;

  const views: { id: StandardView; label: string }[] = [
    { id: 'anterior', label: 'Ant.' },
    { id: 'posterior', label: 'Post.' },
    { id: 'left', label: 'Izq.' },
    { id: 'right', label: 'Der.' },
    { id: 'superior', label: 'Sup.' },
    { id: 'inferior', label: 'Inf.' },
  ];

  return (
    <div className="atlas-shell">
      {/* Top Bar */}
      <header className="atlas-header">
        <div className="atlas-brand">
          <button
            type="button"
            className="btn-icon mobile-toggle-btn"
            aria-label="Abrir menú de sistemas"
            onClick={() => setSidebarOpen((o) => !o)}
          >
            <Menu size={18} />
          </button>

          <div className="atlas-brand-mark" aria-hidden="true">
            <Activity size={17} />
          </div>

          <div className="atlas-title-group">
            <h1 className="atlas-title">Atlas Anatómico</h1>
            <span className="atlas-title-tag">3D Completo</span>
          </div>

          {catalog && (
            <div className="atlas-telemetry">
              <span>
                <strong>{visibleCount.toLocaleString('es-ES')}</strong> /{' '}
                {catalog.index.structures.length.toLocaleString('es-ES')} estructuras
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
              placeholder="Buscar órgano, hueso, nervio, arteria… (ej. corazón, pulmón, fémur)"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              aria-label="Buscar estructura anatómica"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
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
                  Sin resultados para «{searchQuery}». Prueba con nombres en español, latín o inglés.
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
                      <span className="atlas-search-item-name">{item.labelEs}</span>
                      {item.labelLa && (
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

        {/* Header Actions */}
        <div className="atlas-header-actions">
          <button
            type="button"
            className="btn-accent"
            disabled={!viewerReady}
            onClick={() => {
              const fullPlate = CURATED_PLATES.find((p) => p.id === 'full-body');
              if (viewerRef.current && fullPlate) applyPlate(viewerRef.current, fullPlate);
            }}
            title="Cargar todas las capas del cuerpo humano"
          >
            <Sparkles size={14} />
            Cuerpo 100%
          </button>

          <button
            type="button"
            className="btn-ghost"
            disabled={!viewerReady}
            onClick={() => {
              if (viewerRef.current) applyPlate(viewerRef.current, CURATED_PLATES[0]);
            }}
            title="Volver a la vista anatómica interna inicial"
          >
            <RotateCcw size={14} />
            Restaurar
          </button>

          <button
            type="button"
            className="btn-icon"
            aria-label="Atajos y créditos"
            title="Atajos de teclado y licencias"
            onClick={() => setAboutOpen(true)}
          >
            <HelpCircle size={17} />
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="atlas-workspace">
        {/* Left Sidebar */}
        <aside className={`atlas-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Explorador anatómico">
          <div className="sidebar-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'systems'}
              className={`sidebar-tab ${sidebarTab === 'systems' ? 'active' : ''}`}
              onClick={() => setSidebarTab('systems')}
            >
              <Layers size={14} />
              Sistemas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'plates'}
              className={`sidebar-tab ${sidebarTab === 'plates' ? 'active' : ''}`}
              onClick={() => setSidebarTab('plates')}
            >
              <BookOpen size={14} />
              Láminas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'tree'}
              className={`sidebar-tab ${sidebarTab === 'tree' ? 'active' : ''}`}
              onClick={() => setSidebarTab('tree')}
            >
              <FolderTree size={14} />
              Árbol
            </button>
          </div>

          <div className="sidebar-scroll">
            {sidebarTab === 'systems' && (
              <>
                <div className="sidebar-section-meta">
                  <span>{ANATOMY_SYSTEMS.length} sistemas y capas</span>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      const fullPlate = CURATED_PLATES.find((p) => p.id === 'full-body');
                      if (viewerRef.current && fullPlate) applyPlate(viewerRef.current, fullPlate);
                    }}
                  >
                    Activar todos
                  </button>
                </div>

                {ANATOMY_SYSTEMS.map((sys) => {
                  const visible = isSystemVisible(sys);
                  const expanded = expandedSystem === sys.id;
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
                          <span className="system-name">{sys.nameEs}</span>
                          <span className="system-latin">{sys.nameLa}</span>
                        </button>

                        <div className="system-actions">
                          <button
                            type="button"
                            className="sys-act-btn"
                            title={`Aislar ${sys.nameEs}`}
                            aria-label={`Aislar ${sys.nameEs}`}
                            onClick={() => handleSoloSystem(sys)}
                          >
                            <Focus size={14} />
                          </button>

                          <button
                            type="button"
                            className={`sys-act-btn ${visible ? 'on' : ''}`}
                            title={visible ? `Ocultar ${sys.nameEs}` : `Mostrar ${sys.nameEs}`}
                            aria-label={visible ? `Ocultar ${sys.nameEs}` : `Mostrar ${sys.nameEs}`}
                            onClick={() => handleToggleSystem(sys)}
                          >
                            {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                          </button>

                          <button
                            type="button"
                            className="sys-act-btn"
                            aria-label={expanded ? 'Contraer órganos' : 'Ver órganos clave'}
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
                          <p className="system-desc">{sys.description}</p>
                          {sys.keyOrgans.length > 0 && (
                            <div className="organ-chips">
                              {sys.keyOrgans.map((organ) => (
                                <button
                                  key={organ.id}
                                  type="button"
                                  className="organ-chip"
                                  onClick={() => handleSelectStructure(organ.id)}
                                >
                                  {organ.labelEs}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {sidebarTab === 'plates' && (
              <>
                <div className="sidebar-section-meta">
                  <span>Láminas de disección guiada</span>
                </div>
                {CURATED_PLATES.map((plate) => (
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
                        <span className="plate-title">{plate.title}</span>
                      </div>
                      <span className="plate-badge">{plate.badge}</span>
                    </div>
                    <span className="plate-subtitle">{plate.subtitle}</span>
                  </button>
                ))}
              </>
            )}

            {sidebarTab === 'tree' && catalog && (
              <AnatomyTree
                catalog={catalog}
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
                <span>
                  Cargando geometría 3D ({progress.loadedFiles}/{progress.totalFiles} bloques ·{' '}
                  {loadPct}%)
                </span>
              </div>
            </div>
          )}

          {/* Active Dissection Banner Pills */}
          {(isIsolated || hiddenCount > 0) && (
            <div className="stage-status-pills">
              {isIsolated && (
                <div className="stage-pill">
                  <Focus size={13} color="#38bdf8" />
                  <span>Vista aislada</span>
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={() => viewerRef.current?.clearIsolation({ source: 'ui' })}
                  >
                    Salir
                  </button>
                </div>
              )}
              {hiddenCount > 0 && (
                <div className="stage-pill">
                  <EyeOff size={13} color="#9aa7b8" />
                  <span>{hiddenCount} ocultos</span>
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={() => viewerRef.current?.showHidden({ source: 'ui' })}
                  >
                    Mostrar todos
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
                  Visor 3D no disponible
                </h2>
                <p>{webglError}</p>
              </div>
            </div>
          ) : (
            <div ref={stageRef} className="atlas-canvas-host" />
          )}

          {/* Bottom Camera & X-Ray Control Dock */}
          <div className="viewport-dock" role="toolbar" aria-label="Controles de cámara y visualización">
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
                title="Encuadrar todo el cuerpo visible"
                onClick={() => viewerRef.current?.frameAll({ animate: true })}
              >
                <Maximize2 size={13} />
                Encuadrar
              </button>
            </div>

            <div className="dock-divider" />

            <div className="xray-slider-wrap" title="Transparencia Rayos X de estructuras no seleccionadas">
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
                Rayos X
              </button>
              <input
                type="range"
                min={0}
                max={95}
                step={5}
                value={Math.round(transparency * 100)}
                className="xray-slider"
                aria-label="Nivel de transparencia Rayos X"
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
              title="Cambiar nivel de detalle de mallas 3D"
              onClick={() => {
                const next = quality === 'standard' ? 'economy' : 'standard';
                viewerRef.current?.setQuality(next);
              }}
            >
              {quality === 'standard' ? 'HD' : 'Ligero'}
            </button>
          </div>
        </main>

        {/* Right Inspector Panel (shown when a structure is selected) */}
        {catalog && selectedId && (
          <InspectorPanel
            catalog={catalog}
            structureId={selectedId}
            isIsolated={isIsolated}
            xrayActive={transparency > 0}
            onClose={() => viewerRef.current?.clearSelection({ source: 'ui' })}
            onSelectStructure={handleSelectStructure}
            onIsolate={handleIsolate}
            onSurroundings={handleSurroundings}
            onHide={handleHideStructure}
            onFocus={handleFocusStructure}
          />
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
            <span className="hover-tooltip-name">{hoverMeta.labelEs}</span>
          </div>
          {hoverMeta.labelLa && (
            <div className="hover-tooltip-latin">{hoverMeta.labelLa}</div>
          )}
        </div>
      )}

      {/* Attribution & Shortcuts Dialog */}
      <AttributionDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
};

export default App;

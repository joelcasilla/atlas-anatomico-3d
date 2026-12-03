import React, { useEffect, useRef, useState } from 'react';
import type { AtlasCatalog } from '@authorod/svitylo-3d-anatomy-atlas/core';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bone,
  Brain,
  Camera,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Droplets,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Heart,
  Maximize2,
  Pause,
  Play,
  ScanLine,
  Shield,
  Skull,
  Stethoscope,
  Utensils,
  Wind,
  X,
} from 'lucide-react';
import type { PathologyEntry } from '../data/pathologies';
import {
  getPathologyProgression,
  type DiseaseStageIndex,
} from '../data/pathologyProgression';
import { getClinicalGallery } from '../data/pathologyImages';
import { ANATOMY_SYSTEMS } from '../data/anatomySpanish';
import { UI_STRINGS, type AppLang } from '../i18n/translations';
import { PHYSIOLOGY_STRINGS } from '../i18n/physiologyTranslations';
import { localizePathology } from '../i18n/pathologyTranslations';
import { formatLocalizedLabel, getLocalizedSystem } from '../i18n/helpers';
import {
  getPathologySimSummary,
  resolvePathologySimulation,
  type PhysiologyConfig,
  type PhysiologyTelemetry,
} from '../engine/physiology';
import { PathologyDiagram } from './PathologyDiagram';

interface PathologyPanelProps {
  pathology: PathologyEntry;
  lang: AppLang;
  catalog: AtlasCatalog | null;
  physConfig: PhysiologyConfig;
  physTelemetry: PhysiologyTelemetry;
  onStageChange: (pathologyId: string, stage: DiseaseStageIndex) => void;
  onToggleSimPlaying: () => void;
  onClose: () => void;
  onFocusStructure: (id: string) => void;
  onRefocusPathology: (pathology: PathologyEntry) => void;
}

const SYSTEMS_BY_ID = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s]));
const STAGE_INDICES: DiseaseStageIndex[] = [0, 1, 2, 3];

export const PathologyPanel: React.FC<PathologyPanelProps> = ({
  pathology,
  lang,
  catalog,
  physConfig,
  physTelemetry,
  onStageChange,
  onToggleSimPlaying,
  onClose,
  onFocusStructure,
  onRefocusPathology,
}) => {
  const [mediaTab, setMediaTab] = useState<'evolution' | 'real'>('evolution');
  const [galleryIdx, setGalleryIdx] = useState<number>(0);
  const [stage, setStage] = useState<DiseaseStageIndex>(2);
  const [isPlaying, setIsPlaying] = useState(false);
  const [revealedSensitive, setRevealedSensitive] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [miniEcg, setMiniEcg] = useState<number[]>(() => Array(48).fill(0));
  const miniEcgRef = useRef<number[]>(Array(48).fill(0));
  const lightboxRef = useRef<HTMLDialogElement>(null);

  // Sync live 3D physiology simulation whenever pathology or 4D stage changes
  useEffect(() => {
    onStageChange(pathology.id, stage);
  }, [pathology.id, stage, onStageChange]);

  // Rolling mini ECG buffer when a circulatory pathology simulation is active
  useEffect(() => {
    if (!physConfig.circulatory || !physConfig.playing) return;
    const next = miniEcgRef.current.slice(1);
    next.push(physTelemetry.ecgSample);
    miniEcgRef.current = next;
    setMiniEcg(next);
  }, [physTelemetry, physConfig.circulatory, physConfig.playing]);

  // Reset stage, gallery index & sensitive blur state when switching pathology
  useEffect(() => {
    setStage(2);
    setGalleryIdx(0);
    setIsPlaying(false);
    setRevealedSensitive(false);
    setLightboxOpen(false);
  }, [pathology.id]);

  // Reset sensitive reveal when switching between images in gallery
  useEffect(() => {
    setRevealedSensitive(false);
  }, [galleryIdx]);

  // Sync fullscreen clinical lightbox <dialog>
  useEffect(() => {
    const dlg = lightboxRef.current;
    if (!dlg) return;
    if (lightboxOpen && !dlg.open) dlg.showModal();
    else if (!lightboxOpen && dlg.open) dlg.close();
  }, [lightboxOpen]);

  // Auto-play progression simulation from 0 -> 1 -> 2 -> 3
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStage((prev) => {
        if (prev >= 3) {
          setIsPlaying(false);
          return 3;
        }
        return (prev + 1) as DiseaseStageIndex;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const ui = UI_STRINGS[lang];
  const physUi = PHYSIOLOGY_STRINGS[lang];
  const loc = localizePathology(pathology, lang);
  const liveSim = resolvePathologySimulation(pathology.id, stage);
  const miniEcgPolyline = miniEcg
    .map((v, idx) => `${((idx / 47) * 200).toFixed(1)},${(22 - v * 16).toFixed(1)}`)
    .join(' ');
  const progression = getPathologyProgression(pathology.id, lang);
  const currentStage = progression.stages[stage];
  const gallery = getClinicalGallery(pathology.id, lang);
  const safeIdx = gallery.length > 0 ? Math.min(galleryIdx, gallery.length - 1) : 0;
  const clinicalImg = gallery[safeIdx] ?? null;
  const hasMultipleImages = gallery.length > 1;
  const sysMeta = SYSTEMS_BY_ID.get(pathology.systemId);
  const locSys = sysMeta ? getLocalizedSystem(sysMeta, lang) : null;

  const isBlurred = Boolean(clinicalImg?.sensitive && !revealedSensitive);

  const stepGallery = (delta: number) => {
    if (!gallery.length) return;
    setGalleryIdx((prev) => (prev + delta + gallery.length) % gallery.length);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setMediaTab('evolution');
      setStage(0);
      setIsPlaying(true);
    }
  };

  return (
    <aside className="atlas-inspector pathology-inspector" aria-label={loc.name}>
      <div className="inspector-header">
        <div style={{ minWidth: 0 }}>
          <div className="inspector-badges">
            {sysMeta && locSys && (
              <span className="sys-pill">
                <span
                  className="system-dot"
                  style={{ width: 7, height: 7, backgroundColor: sysMeta.color }}
                />
                {locSys.short}
              </span>
            )}
            <span className="pathology-sev-pill">{ui.severityMap[pathology.severity]}</span>
            <span className="pathology-icd-pill">ICD-11: {pathology.icd11}</span>
          </div>
          <h2 className="inspector-title">{loc.name}</h2>
          <p className="pathology-tagline">{loc.tagline}</p>
        </div>

        <button
          type="button"
          className="btn-icon"
          onClick={onClose}
          aria-label={ui.close}
        >
          <X size={16} />
        </button>
      </div>

      <div className="inspector-scroll">
        {/* Visual Card with Switcher: 4-Stage Evolution vs Real Clinical Multi-Image Gallery */}
        <div
          className={`pathology-visual-card ${
            mediaTab === 'evolution' ? `stage-card-${stage}` : ''
          }`}
        >
          <div className="pathology-visual-head">
            <div className="media-tab-switch" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mediaTab === 'evolution'}
                className={`media-tab-btn ${mediaTab === 'evolution' ? 'active' : ''}`}
                onClick={() => setMediaTab('evolution')}
              >
                <Eye size={12} />
                {ui.tabEvolutionView}
              </button>
              {gallery.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaTab === 'real'}
                  className={`media-tab-btn ${mediaTab === 'real' ? 'active' : ''}`}
                  onClick={() => {
                    setIsPlaying(false);
                    setMediaTab('real');
                  }}
                >
                  <Camera size={12} />
                  {ui.tabRealImageView}
                  {gallery.length > 1 && (
                    <span className="gallery-count-badge">{gallery.length}</span>
                  )}
                </button>
              )}
            </div>

            {mediaTab === 'evolution' ? (
              <button
                type="button"
                className={`sim-play-btn ${isPlaying ? 'playing' : ''}`}
                onClick={handleTogglePlay}
              >
                {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                {isPlaying ? ui.pauseEvolution : ui.playEvolution}
              </button>
            ) : (
              clinicalImg && (
                <button
                  type="button"
                  className="sim-play-btn"
                  onClick={() => {
                    if (isBlurred) setRevealedSensitive(true);
                    setLightboxOpen(true);
                  }}
                  title={ui.expandImage}
                >
                  <Maximize2 size={11} />
                  {ui.expandImage}
                </button>
              )
            )}
          </div>

          {mediaTab === 'evolution' ? (
            <>
              {/* 4-Stage Selector Bar */}
              <div className="stage-stepper" role="tablist" aria-label={ui.evolutionTitle}>
                {STAGE_INDICES.map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={stage === idx}
                    className={`stage-step-btn step-${idx} ${stage === idx ? 'active' : ''}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setStage(idx);
                    }}
                  >
                    <span className="stage-step-dot" />
                    <span>{ui.stageShort[idx]}</span>
                  </button>
                ))}
              </div>

              <PathologyDiagram
                kind={pathology.diagramKind}
                stage={stage}
                stageBadge={currentStage.diagramBadge}
                lang={lang}
              />

              {/* Selected Stage Live Breakdown */}
              <div className="stage-detail-box">
                <div className="stage-detail-meta">
                  <span className={`rev-pill rev-${currentStage.reversibility}`}>
                    {ui.reversibilityMap[currentStage.reversibility]}
                  </span>
                  <span className="stage-timeframe">{currentStage.timeframe}</span>
                </div>
                <strong className="stage-detail-title">{currentStage.title}</strong>
                <p className="stage-detail-text">{currentStage.mechanism}</p>
              </div>
            </>
          ) : (
            clinicalImg && (
              <div className="real-scan-container">
                <div className="real-scan-frame">
                  <img
                    src={clinicalImg.src}
                    alt={`${loc.name} — ${clinicalImg.modality}`}
                    className={`real-scan-img ${isBlurred ? 'blurred' : ''}`}
                    onClick={() => {
                      if (isBlurred) setRevealedSensitive(true);
                      else setLightboxOpen(true);
                    }}
                  />
                  <span className="real-scan-modality">{clinicalImg.modality}</span>

                  {hasMultipleImages && (
                    <>
                      <span className="real-scan-counter">
                        {safeIdx + 1} / {gallery.length}
                      </span>
                      <button
                        type="button"
                        className="gallery-nav-btn prev"
                        aria-label="Previous image"
                        onClick={(e) => {
                          e.stopPropagation();
                          stepGallery(-1);
                        }}
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        className="gallery-nav-btn next"
                        aria-label="Next image"
                        onClick={(e) => {
                          e.stopPropagation();
                          stepGallery(1);
                        }}
                      >
                        <ChevronRight size={15} />
                      </button>
                    </>
                  )}

                  {clinicalImg.sensitive && revealedSensitive && (
                    <button
                      type="button"
                      className="real-scan-blur-toggle"
                      onClick={() => setRevealedSensitive(false)}
                    >
                      <EyeOff size={11} />
                      {ui.blurImageBtn}
                    </button>
                  )}

                  {isBlurred && (
                    <div className="real-scan-shield">
                      <span>{ui.sensitiveWarning}</span>
                      <button
                        type="button"
                        className="real-scan-reveal-btn"
                        onClick={() => setRevealedSensitive(true)}
                      >
                        <Eye size={13} />
                        {ui.revealImageBtn}
                      </button>
                    </div>
                  )}
                </div>

                {/* Multi-image thumbnail / modality switcher */}
                {hasMultipleImages && (
                  <div className="gallery-thumbs" role="tablist">
                    {gallery.map((item, idx) => (
                      <button
                        key={item.src}
                        type="button"
                        role="tab"
                        aria-selected={safeIdx === idx}
                        className={`gallery-thumb-btn ${safeIdx === idx ? 'active' : ''}`}
                        onClick={() => setGalleryIdx(idx)}
                      >
                        <img
                          src={item.src}
                          alt={item.modality}
                          className={`gallery-thumb-img ${item.sensitive ? 'blurred-sm' : ''}`}
                        />
                        <span className="gallery-thumb-label">{item.modality}</span>
                      </button>
                    ))}
                  </div>
                )}

                <p className="real-scan-caption">{clinicalImg.caption}</p>

                <div className="real-scan-credit">
                  <span>
                    {ui.sourceAttribution}: {clinicalImg.author} · {clinicalImg.license}
                  </span>
                  <a
                    href={clinicalImg.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Wikimedia Commons"
                  >
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            )
          )}
        </div>

        {/* Live 3D Physiological Simulation Coupled to 4D Disease Stage */}
        {liveSim && (
          <div className={`patho-sim-card ${physConfig.playing ? 'live' : ''}`}>
            <div className="patho-sim-head">
              <div className="patho-sim-title-row">
                <span className={`phys-live-dot ${physConfig.playing ? 'live' : ''}`} />
                <span className="patho-sim-title">{physUi.pathologySimTitle}</span>
              </div>
              <button
                type="button"
                className={`patho-sim-toggle ${physConfig.playing ? 'active' : ''}`}
                onClick={onToggleSimPlaying}
              >
                {physConfig.playing ? <Pause size={11} /> : <Play size={11} />}
                <span>{physConfig.playing ? physUi.pathologySimActive : physUi.pathologySimPaused}</span>
              </button>
            </div>

            <p className="patho-sim-summary">{getPathologySimSummary(liveSim, lang)}</p>

            <div className="patho-sim-vitals">
              {liveSim.circulatory && (
                <span className="patho-vital-pill circ">
                  <Heart size={11} />
                  <span>{physConfig.bpm} {physUi.bpmUnit}</span>
                  <small>· {physUi.heartPhases[physTelemetry.heartPhase]}</small>
                </span>
              )}
              {liveSim.respiratory && (
                <span className="patho-vital-pill resp">
                  <Wind size={11} />
                  <span>{physConfig.rpm} {physUi.rpmUnit}</span>
                  <small>· {physUi.breathPhases[physTelemetry.breathPhase]} ({physTelemetry.lungVolumePct}%)</small>
                </span>
              )}
              {liveSim.nervous && (
                <span className="patho-vital-pill nerv">
                  <Brain size={11} />
                  <span>EEG {physTelemetry.brainWaveHz} Hz</span>
                </span>
              )}
              {liveSim.digestive && (
                <span className="patho-vital-pill dig">
                  <Utensils size={11} />
                  <span>{physUi.digMotilityLabel} {physTelemetry.giMotilityCpm} cpm</span>
                </span>
              )}
              {liveSim.urinary && (
                <span className="patho-vital-pill uri">
                  <Droplets size={11} />
                  <span>{physUi.gfrLabel} {physTelemetry.gfrMlMin} mL/m</span>
                  <small>· {physUi.bladderLabel} {physTelemetry.bladderFillPct}%</small>
                </span>
              )}
              {liveSim.endocrine && (
                <span className="patho-vital-pill endo">
                  <Flame size={11} />
                  <span>{physUi.endocrineAxes[liveSim.endocrineAxis].label}</span>
                </span>
              )}
              {liveSim.lymphatic && (
                <span className="patho-vital-pill lymph">
                  <Shield size={11} />
                  <span>{physUi.lymphDrainLabel} {physTelemetry.lymphDrainPct}%</span>
                </span>
              )}
              {liveSim.locomotor && (
                <span className="patho-vital-pill loco">
                  <Bone size={11} />
                  <span>{physUi.locomotorModes[liveSim.locomotorMode].label}</span>
                  {liveSim.locomotorMode === 'thermal' ? (
                    <small>· {physTelemetry.skinTempC} °C</small>
                  ) : (
                    <small>· EMG {physTelemetry.emgLoadPct}%</small>
                  )}
                </span>
              )}
            </div>

            {liveSim.circulatory && (
              <div className="patho-mini-ecg">
                <svg viewBox="0 0 200 30" preserveAspectRatio="none" className="phys-ecg-svg">
                  <line x1="0" y1="22" x2="200" y2="22" stroke="rgba(244,63,94,0.16)" strokeWidth="1" />
                  <polyline
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={miniEcgPolyline}
                  />
                </svg>
              </div>
            )}

            {liveSim.respiratory && (
              <div className="phys-lung-bar-track" style={{ marginTop: 4 }}>
                <div
                  className={`phys-lung-bar-fill ${physTelemetry.breathPhase}`}
                  style={{ width: `${Math.max(6, physTelemetry.lungVolumePct)}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* Irreversible Point & Possible Final Outcome Card (or Physiological Note for Pregnancy) */}
        <div
          className={`terminal-outcome-card ${
            pathology.id === 'pregnancy-physiology' ? 'physiological' : stage === 3 ? 'highlighted' : ''
          }`}
        >
          <div className="terminal-block">
            <div className="terminal-title">
              {pathology.id === 'pregnancy-physiology' ? (
                <>
                  <Heart size={13} />
                  {lang === 'en' ? 'PHYSIOLOGICAL ADAPTATION' : 'ADAPTACIÓN FISIOLÓGICA'}
                </>
              ) : (
                <>
                  <AlertTriangle size={13} />
                  {ui.pointOfNoReturn}
                </>
              )}
            </div>
            <p className="terminal-text">{progression.irreversiblePoint}</p>
          </div>

          <div className="terminal-divider" />

          <div className="terminal-block">
            <div
              className={`terminal-title ${
                pathology.id === 'pregnancy-physiology' ? '' : 'terminal-title-critical'
              }`}
            >
              {pathology.id === 'pregnancy-physiology' ? (
                <>
                  <Activity size={13} />
                  {lang === 'en' ? 'PHYSIOLOGICAL RESOLUTION' : 'RESOLUCIÓN POSPARTO'}
                </>
              ) : (
                <>
                  <Skull size={13} />
                  {ui.possibleFinalOutcome}
                </>
              )}
            </div>
            <p className="terminal-text">{progression.possibleFinalOutcome}</p>
          </div>
        </div>

        {/* Compact Interactive 4-Step Evolution Timeline */}
        <div className="evolution-timeline">
          {progression.stages.map((stItem) => (
            <button
              key={stItem.stage}
              type="button"
              className={`timeline-node node-${stItem.stage} ${
                mediaTab === 'evolution' && stage === stItem.stage ? 'active' : ''
              }`}
              onClick={() => {
                setIsPlaying(false);
                setMediaTab('evolution');
                setStage(stItem.stage);
              }}
            >
              <span className="timeline-bullet" />
              <div className="timeline-body">
                <div className="timeline-head">
                  <span className="timeline-name">{stItem.title}</span>
                  <span className="timeline-time">{stItem.timeframe}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 3D Affected Structures */}
        <div>
          <div className="inspector-section-label">{ui.affectedStructuresTitle}</div>
          <div className="organ-chips">
            {pathology.affectedStructures.map((st) => {
              const node = catalog?.index.get(st.id);
              const label =
                lang === 'es'
                  ? st.label
                  : formatLocalizedLabel(st.id, lang, catalog, node?.side);
              return (
                <button
                  key={st.id}
                  type="button"
                  className="organ-chip pathology-target-chip"
                  onClick={() => onFocusStructure(st.id)}
                >
                  <Crosshair size={11} />
                  {label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="action-tile"
            style={{ width: '100%', marginTop: 8 }}
            onClick={() => onRefocusPathology(pathology)}
          >
            <Crosshair size={14} />
            {ui.recenterPathology}
          </button>
        </div>

        {/* Visual / Macroscopic changes */}
        <div className="clinical-box">
          <div>
            <div className="clinical-block-title">
              <AlertCircle size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: -1 }} />
              {ui.visibleSigns}
            </div>
            <ul className="pathology-bullets">
              {loc.visualChanges.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="clinical-block-title">
              <ScanLine size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: -1 }} />
              {ui.medicalImaging}
            </div>
            <p className="clinical-block-text">{loc.imagingAppearance}</p>
          </div>
        </div>

        {/* Key symptoms */}
        <div>
          <div className="inspector-section-label">
            <Stethoscope size={11} style={{ display: 'inline', marginRight: 5, verticalAlign: -1 }} />
            {ui.frequentSymptoms}
          </div>
          <div className="symptom-tags">
            {loc.symptoms.map((sym) => (
              <span key={sym} className="symptom-tag">
                {sym}
              </span>
            ))}
          </div>
        </div>

        <div className="inspector-id-footer">{ui.educationalDisclaimer}</div>
      </div>

      {/* Fullscreen Clinical Image Gallery Lightbox */}
      {clinicalImg && (
        <dialog
          ref={lightboxRef}
          className="clinical-lightbox"
          aria-label={`${loc.name} — ${clinicalImg.modality}`}
          onCancel={(e) => {
            e.preventDefault();
            setLightboxOpen(false);
          }}
          onClick={(e) => {
            if (e.target === lightboxRef.current) setLightboxOpen(false);
          }}
        >
          <div className="lightbox-inner">
            <div className="lightbox-head">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="real-scan-modality" style={{ position: 'static', display: 'inline-block' }}>
                    {clinicalImg.modality}
                  </span>
                  {hasMultipleImages && (
                    <span className="pathology-icd-pill">
                      {safeIdx + 1} / {gallery.length}
                    </span>
                  )}
                </div>
                <h3 className="lightbox-title">{loc.name}</h3>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setLightboxOpen(false)}
                aria-label={ui.close}
              >
                <X size={18} />
              </button>
            </div>
            <div className="lightbox-img-wrap" style={{ position: 'relative' }}>
              <img src={clinicalImg.src} alt={loc.name} className="lightbox-img" />
              {hasMultipleImages && (
                <>
                  <button
                    type="button"
                    className="gallery-nav-btn prev"
                    aria-label="Previous image"
                    onClick={() => stepGallery(-1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav-btn next"
                    aria-label="Next image"
                    onClick={() => stepGallery(1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
            <p className="real-scan-caption" style={{ fontSize: 13 }}>
              {clinicalImg.caption}
            </p>
            <div className="real-scan-credit">
              <span>
                {ui.sourceAttribution}: {clinicalImg.author} · {clinicalImg.license}
              </span>
              <a href={clinicalImg.sourceUrl} target="_blank" rel="noreferrer">
                Wikimedia Commons <ExternalLink size={11} style={{ verticalAlign: -1 }} />
              </a>
            </div>
          </div>
        </dialog>
      )}
    </aside>
  );
};

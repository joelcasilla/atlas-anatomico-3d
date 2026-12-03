import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bone,
  Brain,
  Crosshair,
  Droplets,
  Flame,
  Heart,
  Pause,
  Play,
  Shield,
  Sparkles,
  Square,
  Utensils,
  Wind,
  X,
} from 'lucide-react';
import type { AppLang } from '../i18n/translations';
import { PHYSIOLOGY_STRINGS } from '../i18n/physiologyTranslations';
import {
  NORMAL_PATHOLOGY_MODIFIERS,
  type BrainActivityMode,
  type EndocrineAxisMode,
  type LocomotorMode,
  type PhysiologyConfig,
  type PhysiologyPresetId,
  type PhysiologySystemKey,
  type PhysiologyTelemetry,
} from '../engine/physiology';

interface PhysiologyPanelProps {
  open: boolean;
  lang: AppLang;
  config: PhysiologyConfig;
  telemetry: PhysiologyTelemetry;
  linkedPathologyName?: string | null;
  onUpdate: (partial: Partial<PhysiologyConfig>) => void;
  onFocusSystem: (system: PhysiologySystemKey) => void;
  onClose: () => void;
}

const ECG_HISTORY_LEN = 56;
const BRAIN_MODES: BrainActivityMode[] = ['global', 'vision', 'language', 'motor', 'memory'];
const ENDO_AXES: EndocrineAxisMode[] = ['stress', 'metabolic', 'thyroid', 'circadian'];
const LOCO_MODES: LocomotorMode[] = ['gait', 'upper', 'core', 'marrow', 'thermal'];
const SPEEDS = [0.5, 1, 1.5] as const;

export const PhysiologyPanel: React.FC<PhysiologyPanelProps> = ({
  open,
  lang,
  config,
  telemetry,
  linkedPathologyName,
  onUpdate,
  onFocusSystem,
  onClose,
}) => {
  const t = PHYSIOLOGY_STRINGS[lang];
  const [ecgPoints, setEcgPoints] = useState<number[]>(() => Array(ECG_HISTORY_LEN).fill(0));
  const ecgRef = useRef<number[]>(Array(ECG_HISTORY_LEN).fill(0));

  useEffect(() => {
    if (!config.circulatory || !config.playing) return;
    const next = ecgRef.current.slice(1);
    next.push(telemetry.ecgSample);
    ecgRef.current = next;
    setEcgPoints(next);
  }, [telemetry, config.circulatory, config.playing]);

  if (!open) return null;

  const anyActive =
    config.circulatory ||
    config.respiratory ||
    config.nervous ||
    config.digestive ||
    config.urinary ||
    config.endocrine ||
    config.lymphatic ||
    config.locomotor;

  const applyPreset = (preset: PhysiologyPresetId) => {
    if (preset === 'rest') onUpdate({ bpm: 72, rpm: 14, playing: true });
    else if (preset === 'exercise') onUpdate({ bpm: 132, rpm: 28, playing: true });
    else onUpdate({ bpm: 56, rpm: 9, playing: true });
  };

  const toggleSystem = (sys: PhysiologySystemKey) => {
    const nextVal = !config[sys];
    onUpdate({ [sys]: nextVal, playing: nextVal ? true : config.playing });
  };

  const stopAll = () =>
    onUpdate({
      circulatory: false,
      respiratory: false,
      nervous: false,
      digestive: false,
      urinary: false,
      endocrine: false,
      lymphatic: false,
      locomotor: false,
      playing: false,
    });

  const ecgPolyline = ecgPoints
    .map((v, idx) => `${((idx / (ECG_HISTORY_LEN - 1)) * 220).toFixed(1)},${(26 - v * 20).toFixed(1)}`)
    .join(' ');

  return (
    <section className="phys-panel" aria-label={t.panelTitle}>
      <div className="phys-header">
        <div className="phys-title-wrap">
          <div className="phys-title-row">
            <span className={`phys-live-dot ${anyActive && config.playing ? 'live' : ''}`} />
            <h3 className="phys-title">{t.panelTitle}</h3>
          </div>
          <p className="phys-subtitle">{t.panelSubtitle}</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          <X size={15} />
        </button>
      </div>

      {config.pathology.pathologyId && linkedPathologyName && (
        <div className="phys-linked-banner">
          <span>{t.pathologyLinkedBadge(linkedPathologyName, config.pathology.stage)}</span>
          <button
            type="button"
            className="phys-linked-reset"
            onClick={() =>
              onUpdate({ bpm: 72, rpm: 14, pathology: { ...NORMAL_PATHOLOGY_MODIFIERS } })
            }
          >
            {t.pathologyResetManual}
          </button>
        </div>
      )}

      {/* Transport & Speed */}
      <div className="phys-transport">
        <button
          type="button"
          className={`phys-play-btn ${config.playing && anyActive ? 'active' : ''}`}
          onClick={() => {
            if (!anyActive) {
              onUpdate({ circulatory: true, respiratory: true, nervous: true, playing: true });
            } else {
              onUpdate({ playing: !config.playing });
            }
          }}
        >
          {config.playing && anyActive ? <Pause size={13} /> : <Play size={13} />}
          <span>{config.playing && anyActive ? t.pause : t.play}</span>
        </button>

        <button
          type="button"
          className="phys-mini-btn"
          onClick={() =>
            anyActive
              ? stopAll()
              : onUpdate({ circulatory: true, respiratory: true, nervous: true, playing: true })
          }
        >
          {anyActive ? <Square size={11} /> : <Sparkles size={12} />}
          <span>{anyActive ? t.stopAll : t.enableAll}</span>
        </button>

        <div className="phys-speed-group" role="group" aria-label={t.speedLabel}>
          {SPEEDS.map((sp) => (
            <button
              key={sp}
              type="button"
              className={`phys-speed-chip ${config.speed === sp ? 'active' : ''}`}
              onClick={() => onUpdate({ speed: sp })}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Presets */}
      <div className="phys-presets">
        {(['rest', 'exercise', 'meditation'] as PhysiologyPresetId[]).map((preset) => {
          const isMatch =
            (preset === 'rest' && config.bpm >= 64 && config.bpm <= 84) ||
            (preset === 'exercise' && config.bpm >= 115) ||
            (preset === 'meditation' && config.bpm < 64);
          return (
            <button
              key={preset}
              type="button"
              className={`phys-preset-chip ${isMatch && anyActive ? 'active' : ''}`}
              onClick={() => applyPreset(preset)}
            >
              {t.presets[preset]}
            </button>
          );
        })}
      </div>

      <div className="phys-cards-scroll">
        {/* 1. CIRCULATORY */}
        <div className={`phys-card ${config.circulatory ? 'active circ' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('circulatory')}>
              <span className="phys-card-icon circ"><Heart size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.circTitle}</span>
                <span className="phys-card-sub">{t.circSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('circulatory')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.circulatory} className={`phys-switch ${config.circulatory ? 'on circ' : ''}`} onClick={() => toggleSystem('circulatory')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.circulatory && (
            <div className="phys-card-body">
              <div className="phys-slider-row">
                <span className="phys-badge circ">{t.heartPhases[telemetry.heartPhase]}</span>
                <span className="phys-metric-val">{config.bpm} <small>{t.bpmUnit}</small></span>
              </div>
              <input type="range" min={45} max={160} step={1} value={config.bpm} className="phys-slider circ" aria-label="BPM" onChange={(e) => onUpdate({ bpm: Number(e.target.value) })} />
              <div className="phys-ecg-box">
                <svg viewBox="0 0 220 36" preserveAspectRatio="none" className="phys-ecg-svg">
                  <line x1="0" y1="26" x2="220" y2="26" stroke="rgba(239,68,68,0.16)" strokeWidth="1" />
                  <polyline fill="none" stroke="#f43f5e" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points={ecgPolyline} />
                </svg>
              </div>
              <div className="phys-legend">
                <span><i className="dot" style={{ background: '#ff4766' }} />{t.legendOxyBlood}</span>
                <span><i className="dot" style={{ background: '#4da6ff' }} />{t.legendDeoxyBlood}</span>
              </div>
            </div>
          )}
        </div>

        {/* 2. RESPIRATORY */}
        <div className={`phys-card ${config.respiratory ? 'active resp' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('respiratory')}>
              <span className="phys-card-icon resp"><Wind size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.respTitle}</span>
                <span className="phys-card-sub">{t.respSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('respiratory')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.respiratory} className={`phys-switch ${config.respiratory ? 'on resp' : ''}`} onClick={() => toggleSystem('respiratory')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.respiratory && (
            <div className="phys-card-body">
              <div className="phys-slider-row">
                <span className={`phys-badge resp ${telemetry.breathPhase}`}>{t.breathPhases[telemetry.breathPhase]}</span>
                <span className="phys-metric-val">{config.rpm} <small>{t.rpmUnit}</small></span>
              </div>
              <input type="range" min={8} max={32} step={1} value={config.rpm} className="phys-slider resp" aria-label="RPM" onChange={(e) => onUpdate({ rpm: Number(e.target.value) })} />
              <div className="phys-lung-meter">
                <div className="phys-lung-meter-head"><span>{t.lungVolLabel}</span><span>{telemetry.lungVolumePct}%</span></div>
                <div className="phys-lung-bar-track">
                  <div className={`phys-lung-bar-fill ${telemetry.breathPhase}`} style={{ width: `${Math.max(6, telemetry.lungVolumePct)}%` }} />
                </div>
              </div>
              <div className="phys-legend">
                <span><i className="dot" style={{ background: '#38e8ff' }} />{t.legendO2In}</span>
                <span><i className="dot" style={{ background: '#c084fc' }} />{t.legendCO2Out}</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. NERVOUS */}
        <div className={`phys-card ${config.nervous ? 'active nerv' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('nervous')}>
              <span className="phys-card-icon nerv"><Brain size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.nervTitle}</span>
                <span className="phys-card-sub">{t.nervSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('nervous')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.nervous} className={`phys-switch ${config.nervous ? 'on nerv' : ''}`} onClick={() => toggleSystem('nervous')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.nervous && (
            <div className="phys-card-body">
              <div className="phys-slider-row">
                <span className="phys-badge nerv"><Activity size={11} />EEG ~{telemetry.brainWaveHz} Hz</span>
              </div>
              <div className="phys-brain-modes" role="group">
                {BRAIN_MODES.map((m) => (
                  <button key={m} type="button" className={`phys-mode-chip ${config.brainMode === m ? 'active' : ''}`} onClick={() => onUpdate({ brainMode: m, playing: true })}>
                    {t.brainModes[m].label}
                  </button>
                ))}
              </div>
              <p className="phys-mode-desc">{t.brainModes[config.brainMode].desc}</p>
              <div className="phys-legend">
                <span><i className="dot" style={{ background: '#fde047' }} />{t.legendEfferent}</span>
                <span><i className="dot" style={{ background: '#38bdf8' }} />{t.legendAfferent}</span>
              </div>
            </div>
          )}
        </div>

        {/* 4. DIGESTIVE */}
        <div className={`phys-card ${config.digestive ? 'active dig' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('digestive')}>
              <span className="phys-card-icon dig"><Utensils size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.digTitle}</span>
                <span className="phys-card-sub">{t.digSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('digestive')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.digestive} className={`phys-switch ${config.digestive ? 'on dig' : ''}`} onClick={() => toggleSystem('digestive')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.digestive && (
            <div className="phys-card-body">
              <div className="phys-slider-row">
                <span className="phys-badge dig">{t.digMotilityLabel}</span>
                <span className="phys-metric-val">{telemetry.giMotilityCpm} <small>cpm</small></span>
              </div>
              <div className="phys-legend">
                <span><i className="dot" style={{ background: '#fbbf24' }} />{t.legendBolus}</span>
                <span><i className="dot" style={{ background: '#10b981' }} />{t.legendBile}</span>
                <span><i className="dot" style={{ background: '#a3e635' }} />{t.legendPortal}</span>
              </div>
            </div>
          )}
        </div>

        {/* 5. URINARY */}
        <div className={`phys-card ${config.urinary ? 'active uri' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('urinary')}>
              <span className="phys-card-icon uri"><Droplets size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.uriTitle}</span>
                <span className="phys-card-sub">{t.uriSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('urinary')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.urinary} className={`phys-switch ${config.urinary ? 'on uri' : ''}`} onClick={() => toggleSystem('urinary')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.urinary && (
            <div className="phys-card-body">
              <div className="phys-slider-row">
                <span className="phys-badge uri">{t.bladderPhases[telemetry.bladderPhase]}</span>
                <span className="phys-metric-val">{t.gfrLabel} {telemetry.gfrMlMin} <small>mL/m</small></span>
              </div>
              <div className="phys-lung-meter">
                <div className="phys-lung-meter-head"><span>{t.bladderLabel}</span><span>{telemetry.bladderFillPct}%</span></div>
                <div className="phys-lung-bar-track">
                  <div className="phys-lung-bar-fill uri" style={{ width: `${Math.max(8, telemetry.bladderFillPct)}%` }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 6. ENDOCRINE */}
        <div className={`phys-card ${config.endocrine ? 'active endo' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('endocrine')}>
              <span className="phys-card-icon endo"><Flame size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.endoTitle}</span>
                <span className="phys-card-sub">{t.endoSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('endocrine')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.endocrine} className={`phys-switch ${config.endocrine ? 'on endo' : ''}`} onClick={() => toggleSystem('endocrine')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.endocrine && (
            <div className="phys-card-body">
              <div className="phys-brain-modes" role="group">
                {ENDO_AXES.map((ax) => (
                  <button key={ax} type="button" className={`phys-mode-chip endo ${config.endocrineAxis === ax ? 'active' : ''}`} onClick={() => onUpdate({ endocrineAxis: ax, playing: true })}>
                    {t.endocrineAxes[ax].label}
                  </button>
                ))}
              </div>
              <p className="phys-mode-desc">{t.endocrineAxes[config.endocrineAxis].desc}</p>
            </div>
          )}
        </div>

        {/* 7. LYMPHATIC & IMMUNE */}
        <div className={`phys-card ${config.lymphatic ? 'active lymph' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('lymphatic')}>
              <span className="phys-card-icon lymph"><Shield size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.lymphTitle}</span>
                <span className="phys-card-sub">{t.lymphSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('lymphatic')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.lymphatic} className={`phys-switch ${config.lymphatic ? 'on lymph' : ''}`} onClick={() => toggleSystem('lymphatic')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.lymphatic && (
            <div className="phys-card-body">
              <div className="phys-slider-row">
                <span className="phys-badge lymph">{t.lymphDrainLabel}</span>
                <span className="phys-metric-val">{telemetry.lymphDrainPct}%</span>
              </div>
            </div>
          )}
        </div>

        {/* 8. MUSCULAR, SKELETAL, JOINTS & SKIN */}
        <div className={`phys-card ${config.locomotor ? 'active loco' : ''}`}>
          <div className="phys-card-head">
            <button type="button" className="phys-card-toggle" onClick={() => toggleSystem('locomotor')}>
              <span className="phys-card-icon loco"><Bone size={14} /></span>
              <span className="phys-card-meta">
                <span className="phys-card-title">{t.locoTitle}</span>
                <span className="phys-card-sub">{t.locoSubtitle}</span>
              </span>
            </button>
            <div className="phys-card-actions">
              <button type="button" className="phys-focus-btn" onClick={() => onFocusSystem('locomotor')}>
                <Crosshair size={12} /><span>{t.focusBtn}</span>
              </button>
              <button type="button" role="switch" aria-checked={config.locomotor} className={`phys-switch ${config.locomotor ? 'on loco' : ''}`} onClick={() => toggleSystem('locomotor')}>
                <span className="phys-switch-thumb" />
              </button>
            </div>
          </div>
          {config.locomotor && (
            <div className="phys-card-body">
              <div className="phys-brain-modes" role="group">
                {LOCO_MODES.map((lm) => (
                  <button key={lm} type="button" className={`phys-mode-chip loco ${config.locomotorMode === lm ? 'active' : ''}`} onClick={() => onUpdate({ locomotorMode: lm, playing: true })}>
                    {t.locomotorModes[lm].label}
                  </button>
                ))}
              </div>
              <p className="phys-mode-desc">{t.locomotorModes[config.locomotorMode].desc}</p>
            </div>
          )}
        </div>
      </div>

      {/* Visual Effect Layer Toggles */}
      <div className="phys-layers-footer">
        <button type="button" className={`phys-layer-chip ${config.showParticles ? 'active' : ''}`} onClick={() => onUpdate({ showParticles: !config.showParticles })}>
          {t.layerParticles}
        </button>
        <button type="button" className={`phys-layer-chip ${config.showVesselGuides ? 'active' : ''}`} onClick={() => onUpdate({ showVesselGuides: !config.showVesselGuides })}>
          {t.layerGuides}
        </button>
      </div>
    </section>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Eye, EyeOff, Power, RotateCcw, Sparkles } from 'lucide-react';
import type { AppLang } from '../i18n/translations';
import { ANATOMY_SYSTEMS, type SystemDefinition } from '../data/anatomySpanish';
import { getLocalizedSystem } from '../i18n/helpers';

export interface BodyLayerStep {
  systemId: string;
  threshold: number; // 0..100 anatomical peel order (inner core -> outer shell)
  structureIds: string[];
  color: string;
}

/**
 * Anatomical peel order from deepest skeletal core to outermost skin/regions.
 * Each step activates when the body percentage slider reaches its threshold.
 */
const LAYER_ORDER: { systemId: string; threshold: number }[] = [
  { systemId: 'skeletal', threshold: 9 },
  { systemId: 'joints', threshold: 18 },
  { systemId: 'nervous', threshold: 27 },
  { systemId: 'cardiovascular', threshold: 36 },
  { systemId: 'respiratory', threshold: 45 },
  { systemId: 'digestive', threshold: 55 },
  { systemId: 'urinary', threshold: 64 },
  { systemId: 'endocrine', threshold: 73 },
  { systemId: 'lymphoid', threshold: 82 },
  { systemId: 'muscular', threshold: 91 },
  { systemId: 'regions', threshold: 100 },
];

const SYSTEMS_MAP = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s]));

export const BODY_COVERAGE_LAYERS: BodyLayerStep[] = LAYER_ORDER.map((item) => {
  const sys = SYSTEMS_MAP.get(item.systemId);
  return {
    systemId: item.systemId,
    threshold: item.threshold,
    structureIds: sys?.structureIds ?? [item.systemId],
    color: sys?.color ?? '#38bdf8',
  };
});

const LABELS: Record<
  AppLang,
  {
    bodyWord: string;
    title: string;
    subtitle: string;
    disableAll: string;
    fullBody: string;
    layersLabel: string;
    resetFade: string;
    fadeHint: string;
  }
> = {
  es: {
    bodyWord: 'Cuerpo',
    title: 'Porcentaje y degradado por capas',
    subtitle: 'Desliza el cuerpo completo o regula el degradado independiente de cada capa',
    disableAll: 'Desactivar (0%)',
    fullBody: 'Todo (100%)',
    layersLabel: 'Capas anatómicas (opacidad)',
    resetFade: 'Opacidad 100%',
    fadeHint: 'Degradado de capa',
  },
  en: {
    bodyWord: 'Body',
    title: 'Body coverage & layer fade',
    subtitle: 'Slide full body coverage or adjust independent fade opacity per layer',
    disableAll: 'Disable all (0%)',
    fullBody: 'Full (100%)',
    layersLabel: 'Anatomical layers (opacity)',
    resetFade: '100% Solid',
    fadeHint: 'Layer fade',
  },
  pt: {
    bodyWord: 'Corpo',
    title: 'Cobertura e degradê por camadas',
    subtitle: 'Deslize o corpo completo ou ajuste o degradê independente de cada camada',
    disableAll: 'Desativar (0%)',
    fullBody: 'Tudo (100%)',
    layersLabel: 'Camadas anatômicas (opacidade)',
    resetFade: 'Opacidade 100%',
    fadeHint: 'Degradê da camada',
  },
  fr: {
    bodyWord: 'Corps',
    title: 'Couverture et fondu par couche',
    subtitle: 'Glissez le corps entier ou réglez l’opacité indépendante de chaque couche',
    disableAll: 'Désactiver (0%)',
    fullBody: 'Tout (100%)',
    layersLabel: 'Couches anatomiques (opacité)',
    resetFade: 'Opacité 100%',
    fadeHint: 'Fondu de couche',
  },
  de: {
    bodyWord: 'Körper',
    title: 'Körperanteil & Schicht-Transparenz',
    subtitle: 'Gesamtkörper steuern oder jede Schicht unabhängig ausblenden',
    disableAll: 'Ausblenden (0%)',
    fullBody: 'Alles (100%)',
    layersLabel: 'Anatomische Schichten (Deckkraft)',
    resetFade: '100% Deckkraft',
    fadeHint: 'Schicht-Deckkraft',
  },
  la: {
    bodyWord: 'Corpus',
    title: 'Portio et opacitas stratorum',
    subtitle: 'A sceleto ad cutem vel opacitas singularum stratorum',
    disableAll: 'Occultare (0%)',
    fullBody: 'Totum (100%)',
    layersLabel: 'Strata anatomica (opacitas)',
    resetFade: 'Opacitas 100%',
    fadeHint: 'Opacitas strati',
  },
};

const QUICK_PERCENTS = [0, 25, 50, 75, 100] as const;

interface BodyCoverageControlProps {
  lang: AppLang;
  disabled: boolean;
  isSystemVisible: (sys: SystemDefinition) => boolean;
  layerOpacities: Record<string, number>;
  onApplyPercentage: (pct: number) => void;
  onToggleSystem: (sys: SystemDefinition) => void;
  onSetLayerOpacity: (sys: SystemDefinition, pct: number) => void;
  onResetLayerOpacities: () => void;
}

export const BodyCoverageControl: React.FC<BodyCoverageControlProps> = ({
  lang,
  disabled,
  isSystemVisible,
  layerOpacities,
  onApplyPercentage,
  onToggleSystem,
  onSetLayerOpacity,
  onResetLayerOpacities,
}) => {
  const [open, setOpen] = useState(false);
  const [sliderPct, setSliderPct] = useState<number | null>(null);
  const rememberedOpacityRef = useRef<Record<string, number>>({});
  const wrapRef = useRef<HTMLDivElement>(null);
  const t = LABELS[lang];

  // Compute live percentage weighted by independent layer opacities
  const { livePct, hasFadedLayers } = useMemo(() => {
    let weightedSum = 0;
    let faded = false;
    for (const layer of BODY_COVERAGE_LAYERS) {
      const sys = SYSTEMS_MAP.get(layer.systemId);
      if (sys && isSystemVisible(sys)) {
        const op = layerOpacities[layer.systemId] ?? 100;
        weightedSum += op / 100;
        if (op > 0 && op < 100) faded = true;
      }
    }
    return {
      livePct: Math.round((weightedSum / BODY_COVERAGE_LAYERS.length) * 100),
      hasFadedLayers: faded,
    };
  }, [isSystemVisible, layerOpacities]);

  const displayedPct = sliderPct ?? livePct;

  // Close popover on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSliderPct(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSliderPct(null);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const commitPercent = (pct: number) => {
    setSliderPct(null);
    onApplyPercentage(pct);
  };

  return (
    <div className="body-coverage-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`btn-accent body-coverage-trigger body-coverage-btn ${displayedPct === 0 ? 'off' : ''}`}
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        title={t.title}
      >
        <Sparkles size={14} />
        <span>
          {t.bodyWord} {displayedPct}%
        </span>
        <ChevronDown
          size={13}
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 150ms ease',
          }}
        />
      </button>

      {open && (
        <div className="body-coverage-popover" role="dialog" aria-label={t.title}>
          <div className="bc-head">
            <div>
              <div className="bc-title">{t.title}</div>
              <div className="bc-sub">{t.subtitle}</div>
            </div>
            <span className={`bc-pct-badge ${displayedPct === 0 ? 'off' : ''}`}>
              {displayedPct}%
            </span>
          </div>

          <div className="bc-slider-block">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={displayedPct}
              className="bc-slider"
              aria-label={t.title}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSliderPct(v);
              }}
              onMouseUp={(e) => commitPercent(Number((e.target as HTMLInputElement).value))}
              onTouchEnd={(e) => commitPercent(Number((e.target as HTMLInputElement).value))}
              onKeyUp={(e) => commitPercent(Number((e.target as HTMLInputElement).value))}
            />
            <div className="bc-presets">
              {QUICK_PERCENTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`bc-preset-btn ${Math.abs(displayedPct - p) <= 4 && !hasFadedLayers ? 'active' : ''}`}
                  onClick={() => commitPercent(p)}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>

          <div className="bc-layers-head">
            <span className="bc-layers-label">{t.layersLabel}</span>
            {hasFadedLayers && (
              <button
                type="button"
                className="bc-reset-fade-btn"
                onClick={() => {
                  setSliderPct(null);
                  onResetLayerOpacities();
                }}
                title={t.resetFade}
              >
                <RotateCcw size={10} />
                <span>{t.resetFade}</span>
              </button>
            )}
          </div>

          <div className="bc-layers-list">
            {BODY_COVERAGE_LAYERS.map((layer) => {
              const sys = SYSTEMS_MAP.get(layer.systemId);
              if (!sys) return null;
              const visible = isSystemVisible(sys);
              const currentOp = visible ? (layerOpacities[layer.systemId] ?? 100) : 0;
              const isFaded = visible && currentOp > 0 && currentOp < 100;
              const loc = getLocalizedSystem(sys, lang);

              return (
                <div
                  key={layer.systemId}
                  className={`bc-layer-card ${visible ? 'on' : ''} ${isFaded ? 'faded' : ''}`}
                  data-layer-id={layer.systemId}
                >
                  <div className="bc-layer-top">
                    <button
                      type="button"
                      className="bc-layer-toggle"
                      onClick={() => {
                        setSliderPct(null);
                        if (visible) {
                          if (currentOp > 0) rememberedOpacityRef.current[layer.systemId] = currentOp;
                          onToggleSystem(sys);
                        } else {
                          const restoreOp = rememberedOpacityRef.current[layer.systemId] ?? 100;
                          if (restoreOp < 100) {
                            onSetLayerOpacity(sys, restoreOp);
                          } else {
                            onToggleSystem(sys);
                          }
                        }
                      }}
                    >
                      <span
                        className="system-dot"
                        style={{
                          backgroundColor: layer.color,
                          opacity: visible ? Math.max(0.28, currentOp / 100) : 0.35,
                        }}
                      />
                      <span className="bc-layer-name">{loc.short}</span>
                    </button>

                    <div className="bc-layer-right">
                      <span
                        className={`bc-layer-op-val ${isFaded ? 'faded' : visible ? 'solid' : 'off'}`}
                      >
                        {currentOp}%
                      </span>
                      <button
                        type="button"
                        className="bc-layer-eye-btn"
                        aria-label={`${loc.short} ${visible ? 'off' : 'on'}`}
                        onClick={() => {
                          setSliderPct(null);
                          if (visible) {
                            if (currentOp > 0) rememberedOpacityRef.current[layer.systemId] = currentOp;
                            onToggleSystem(sys);
                          } else {
                            const restoreOp = rememberedOpacityRef.current[layer.systemId] ?? 100;
                            if (restoreOp < 100) {
                              onSetLayerOpacity(sys, restoreOp);
                            } else {
                              onToggleSystem(sys);
                            }
                          }
                        }}
                      >
                        {visible ? (
                          <Eye size={13} color={isFaded ? '#f59e0b' : '#38bdf8'} />
                        ) : (
                          <EyeOff size={13} color="#64748b" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="bc-layer-slider-row">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={currentOp}
                      className="bc-layer-slider"
                      style={{ accentColor: layer.color }}
                      aria-label={`${t.fadeHint}: ${loc.short}`}
                      data-layer-slider={layer.systemId}
                      onChange={(e) => {
                        setSliderPct(null);
                        const nextPct = Number(e.target.value);
                        if (nextPct > 0) {
                          rememberedOpacityRef.current[layer.systemId] = nextPct;
                        }
                        onSetLayerOpacity(sys, nextPct);
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bc-footer">
            <button
              type="button"
              className="bc-foot-btn danger"
              onClick={() => commitPercent(0)}
            >
              <Power size={12} />
              <span>{t.disableAll}</span>
            </button>
            <button
              type="button"
              className="bc-foot-btn primary"
              onClick={() => commitPercent(100)}
            >
              <Sparkles size={12} />
              <span>{t.fullBody}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

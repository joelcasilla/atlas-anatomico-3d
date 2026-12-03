import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Eye, EyeOff, Power, Sparkles } from 'lucide-react';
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
  }
> = {
  es: {
    bodyWord: 'Cuerpo',
    title: 'Porcentaje del cuerpo visible',
    subtitle: 'Desliza de núcleo óseo (10%) hasta piel externa (100%) o desactiva capas',
    disableAll: 'Desactivar (0%)',
    fullBody: 'Todo (100%)',
    layersLabel: 'Capas anatómicas',
  },
  en: {
    bodyWord: 'Body',
    title: 'Visible body coverage',
    subtitle: 'Slide from skeletal core (10%) to outer skin (100%) or toggle layers',
    disableAll: 'Disable all (0%)',
    fullBody: 'Full (100%)',
    layersLabel: 'Anatomical layers',
  },
  pt: {
    bodyWord: 'Corpo',
    title: 'Porcentagem do corpo visível',
    subtitle: 'Deslize do núcleo ósseo (10%) até a pele (100%) ou desative camadas',
    disableAll: 'Desativar (0%)',
    fullBody: 'Tudo (100%)',
    layersLabel: 'Camadas anatômicas',
  },
  fr: {
    bodyWord: 'Corps',
    title: 'Pourcentage du corps visible',
    subtitle: 'Glissez du squelette (10%) jusqu’à la peau (100%) ou désactivez des couches',
    disableAll: 'Désactiver (0%)',
    fullBody: 'Tout (100%)',
    layersLabel: 'Couches anatomiques',
  },
  de: {
    bodyWord: 'Körper',
    title: 'Sichtbarer Körperanteil',
    subtitle: 'Vom Skelettkern (10%) bis zur Haut (100%) ziehen oder Schichten umschalten',
    disableAll: 'Ausblenden (0%)',
    fullBody: 'Alles (100%)',
    layersLabel: 'Anatomische Schichten',
  },
  la: {
    bodyWord: 'Corpus',
    title: 'Portio corporis visibilis',
    subtitle: 'A sceleto (10%) ad cutem (100%)',
    disableAll: 'Occultare (0%)',
    fullBody: 'Totum (100%)',
    layersLabel: 'Strata anatomica',
  },
};

const QUICK_PERCENTS = [0, 25, 50, 75, 100] as const;

interface BodyCoverageControlProps {
  lang: AppLang;
  disabled: boolean;
  isSystemVisible: (sys: SystemDefinition) => boolean;
  onApplyPercentage: (pct: number) => void;
  onToggleSystem: (sys: SystemDefinition) => void;
}

export const BodyCoverageControl: React.FC<BodyCoverageControlProps> = ({
  lang,
  disabled,
  isSystemVisible,
  onApplyPercentage,
  onToggleSystem,
}) => {
  const [open, setOpen] = useState(false);
  const [sliderPct, setSliderPct] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const t = LABELS[lang];

  // Compute live percentage from currently visible layers
  const livePct = useMemo(() => {
    let activeCount = 0;
    for (const layer of BODY_COVERAGE_LAYERS) {
      const sys = SYSTEMS_MAP.get(layer.systemId);
      if (sys && isSystemVisible(sys)) activeCount++;
    }
    return Math.round((activeCount / BODY_COVERAGE_LAYERS.length) * 100);
  }, [isSystemVisible]);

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
        className={`btn-accent body-coverage-trigger ${displayedPct === 0 ? 'off' : ''}`}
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
                  className={`bc-preset-btn ${Math.abs(displayedPct - p) <= 4 ? 'active' : ''}`}
                  onClick={() => commitPercent(p)}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>

          <div className="bc-layers-label">{t.layersLabel}</div>
          <div className="bc-layers-list">
            {BODY_COVERAGE_LAYERS.map((layer) => {
              const sys = SYSTEMS_MAP.get(layer.systemId);
              if (!sys) return null;
              const visible = isSystemVisible(sys);
              const loc = getLocalizedSystem(sys, lang);
              return (
                <button
                  key={layer.systemId}
                  type="button"
                  className={`bc-layer-row ${visible ? 'on' : ''}`}
                  onClick={() => {
                    setSliderPct(null);
                    onToggleSystem(sys);
                  }}
                >
                  <span className="bc-layer-left">
                    <span className="system-dot" style={{ backgroundColor: layer.color }} />
                    <span className="bc-layer-name">{loc.short}</span>
                  </span>
                  <span className="bc-layer-right">
                    <span className="bc-layer-thresh">{layer.threshold}%</span>
                    {visible ? <Eye size={13} color="#38bdf8" /> : <EyeOff size={13} color="#64748b" />}
                  </span>
                </button>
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

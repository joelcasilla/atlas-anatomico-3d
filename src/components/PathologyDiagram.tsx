import React from 'react';
import type { PathologyDiagramKind } from '../data/pathologies';
import type { DiseaseStageIndex } from '../data/pathologyProgression';
import type { AppLang } from '../i18n/translations';
import { trDiagram } from '../i18n/pathologyTranslations';

interface PathologyDiagramProps {
  kind: PathologyDiagramKind;
  stage: DiseaseStageIndex;
  stageBadge: string;
  lang: AppLang;
}

const STAGE_STYLES: Record<
  DiseaseStageIndex,
  { bg: string; badgeBg: string; badgeStroke: string; badgeText: string }
> = {
  0: {
    bg: '#0f1b2b',
    badgeBg: 'rgba(14, 42, 62, 0.9)',
    badgeStroke: 'rgba(56, 189, 248, 0.55)',
    badgeText: '#bae6fd',
  },
  1: {
    bg: '#231b0e',
    badgeBg: 'rgba(58, 39, 8, 0.92)',
    badgeStroke: 'rgba(245, 158, 11, 0.65)',
    badgeText: '#fde68a',
  },
  2: {
    bg: '#24101a',
    badgeBg: 'rgba(66, 15, 29, 0.92)',
    badgeStroke: 'rgba(244, 63, 94, 0.65)',
    badgeText: '#fecdd3',
  },
  3: {
    bg: '#34070d',
    badgeBg: 'rgba(92, 8, 16, 0.96)',
    badgeStroke: 'rgba(239, 68, 68, 0.9)',
    badgeText: '#fee2e2',
  },
};

export const PathologyDiagram: React.FC<PathologyDiagramProps> = ({
  kind,
  stage,
  stageBadge,
  lang,
}) => {
  const isSick = stage >= 2;
  const isEarly = stage === 1;
  const isTerminal = stage === 3;
  const st = STAGE_STYLES[stage];
  const t = (s: string) => trDiagram(s, lang);

  const renderArtwork = () => {
    switch (kind) {
      case 'coronary-infarct':
        return (
          <g>
            {/* Outer arterial wall */}
            <circle cx="90" cy="70" r="46" fill="#2a1215" stroke="#c8322f" strokeWidth="5" />
            <circle cx="90" cy="70" r="36" fill="#4c1518" stroke="#e05252" strokeWidth="2" />
            {/* Lumen */}
            <circle cx="90" cy="70" r="28" fill="#7f1d1d" />
            {isSick ? (
              <>
                {/* Yellow atheroma lipid plaque */}
                <path
                  d="M 62 72 C 62 48, 86 42, 108 48 C 112 66, 98 84, 72 88 Z"
                  fill="#eab308"
                  fillOpacity="0.92"
                  stroke="#fef08a"
                  strokeWidth="1.5"
                />
                {/* Lipid crystals */}
                <circle cx="78" cy="60" r="3" fill="#ca8a04" />
                <circle cx="92" cy="56" r="2.5" fill="#ca8a04" />
                <circle cx="84" cy="72" r="2" fill="#ca8a04" />
                {/* Acute occlusive red thrombus */}
                <path
                  d="M 94 64 C 110 56, 118 68, 114 82 C 106 94, 88 94, 82 82 Z"
                  fill="#dc2626"
                  stroke="#fca5a5"
                  strokeWidth="1.5"
                />
                {/* Callout */}
                <line x1="112" y1="54" x2="150" y2="34" stroke="#facc15" strokeWidth="1" strokeDasharray="3 2" />
                <text x="154" y="37" fill="#fef08a" fontSize="9.5">{t("Placa lipídica")}</text>
                <line x1="112" y1="80" x2="150" y2="96" stroke="#f87171" strokeWidth="1" strokeDasharray="3 2" />
                <text x="154" y="99" fill="#fca5a5" fontSize="9.5">{t("Trombo oclusivo")}</text>
                <text x="154" y="68" fill="#9aa7b8" fontSize="8.5">{t("Luz reducida >85%")}</text>
              </>
            ) : (
              <>
                {/* Smooth red blood cells flowing */}
                <ellipse cx="82" cy="64" rx="6" ry="3.5" fill="#ef4444" />
                <ellipse cx="98" cy="75" rx="6" ry="3.5" fill="#ef4444" />
                <ellipse cx="86" cy="80" rx="5" ry="3" fill="#f87171" />
                <line x1="118" y1="68" x2="152" y2="56" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 2" />
                <text x="155" y="59" fill="#bae6fd" fontSize="9.5">{t("Luz permeable")}</text>
                <text x="155" y="75" fill="#9aa7b8" fontSize="8.5">{t("Flujo coronario normal")}</text>
              </>
            )}
          </g>
        );

      case 'aortic-aneurysm':
        return (
          <g>
            {isSick ? (
              <>
                {/* Dilated fusiform abdominal aorta */}
                <path
                  d="M 88 12 L 88 36 C 60 50, 60 94, 88 108 L 88 128 M 112 12 L 112 36 C 142 50, 142 94, 112 108 L 112 128"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="6"
                />
                <path
                  d="M 90 12 L 90 36 C 65 50, 65 94, 90 108 L 90 128 L 110 128 L 110 108 C 137 94, 137 50, 110 36 L 110 12 Z"
                  fill="#7f1d1d"
                />
                {/* Mural thrombus inside bulge */}
                <path d="M 69 58 C 66 72, 68 86, 78 96 C 84 84, 84 62, 78 50 Z" fill="#b45309" opacity="0.85" />
                <path d="M 132 58 C 135 72, 132 86, 122 96 C 116 84, 116 62, 122 50 Z" fill="#b45309" opacity="0.85" />
                {/* Measurement arrows */}
                <line x1="62" y1="72" x2="138" y2="72" stroke="#facc15" strokeWidth="1.2" strokeDasharray="3 2" />
                <text x="148" y="64" fill="#fef08a" fontSize="9.5">{t("Dilatación >5 cm")}</text>
                <text x="148" y="80" fill="#fdba74" fontSize="9">{t("Trombo mural")}</text>
                <text x="148" y="96" fill="#fca5a5" fontSize="8.5">{t("Pared adelgazada")}</text>
              </>
            ) : (
              <>
                <rect x="88" y="12" width="24" height="116" rx="4" fill="#7f1d1d" stroke="#dc2626" strokeWidth="4" />
                <path d="M 100 26 L 100 112" stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="6 4" />
                <text x="132" y="64" fill="#bae6fd" fontSize="9.5">{t("Calibre ~2 cm")}</text>
                <text x="132" y="80" fill="#9aa7b8" fontSize="8.5">{t("Pared elástica paralela")}</text>
              </>
            )}
          </g>
        );

      case 'pulmonary-embolism':
        return (
          <g>
            {/* Pulmonary artery trunk & Y-bifurcation */}
            <path
              d="M 100 124 L 100 72 L 50 42 M 100 72 L 150 42"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="22"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 100 124 L 100 72 L 50 42 M 100 72 L 150 42"
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {isSick ? (
              <>
                {/* Saddle embolus lodged at bifurcation */}
                <path
                  d="M 68 53 C 88 64, 112 64, 132 53 C 122 70, 110 82, 100 84 C 90 82, 78 70, 68 53 Z"
                  fill="#b91c1c"
                  stroke="#fca5a5"
                  strokeWidth="1.5"
                />
                <text x="155" y="40" fill="#fca5a5" fontSize="9.5">{t("Émbolo en silla")}</text>
                <text x="155" y="54" fill="#fca5a5" fontSize="9.5">{t("de montar")}</text>
                <text x="155" y="74" fill="#9aa7b8" fontSize="8.5">{t("Perfusión bloqueada")}</text>
              </>
            ) : (
              <>
                <path d="M 100 114 L 100 76 L 62 50" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4 4" />
                <path d="M 100 76 L 138 50" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4 4" />
                <text x="158" y="54" fill="#bae6fd" fontSize="9.5">{t("Ramas libres")}</text>
                <text x="158" y="70" fill="#9aa7b8" fontSize="8.5">{t("Hematosis normal")}</text>
              </>
            )}
          </g>
        );

      case 'ischemic-stroke':
        return (
          <g>
            {/* Axial brain outline */}
            <path
              d="M 96 18 C 60 18, 42 48, 44 74 C 46 104, 66 124, 96 122 C 98 92, 98 48, 96 18 Z"
              fill="#262c3a"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            <path
              d="M 104 18 C 140 18, 158 48, 156 74 C 154 104, 134 124, 104 122 C 102 92, 102 48, 104 18 Z"
              fill="#262c3a"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            {/* Cerebral vessels */}
            <path d="M 96 70 Q 74 62 60 48 M 96 70 Q 70 76 58 92" fill="none" stroke="#ef4444" strokeWidth="2" />
            <path d="M 104 70 Q 126 62 140 48 M 104 70 Q 130 76 142 92" fill="none" stroke="#ef4444" strokeWidth="2" />
            {isSick ? (
              <>
                {/* Penumbra & ischemic core on right side */}
                <ellipse cx="134" cy="64" rx="22" ry="26" fill="#eab308" fillOpacity="0.24" stroke="#facc15" strokeWidth="1" strokeDasharray="3 2" />
                <ellipse cx="136" cy="62" rx="12" ry="15" fill="#dc2626" fillOpacity="0.62" />
                {/* Clot */}
                <circle cx="118" cy="65" r="4.5" fill="#991b1b" stroke="#fca5a5" strokeWidth="1.5" />
                <text x="166" y="48" fill="#fca5a5" fontSize="9.5">{t("Núcleo isquémico")}</text>
                <text x="166" y="64" fill="#fef08a" fontSize="9">{t("Zona de penumbra")}</text>
                <text x="166" y="82" fill="#9aa7b8" fontSize="8.5">{t("Oclusión ACM")}</text>
              </>
            ) : (
              <>
                <text x="166" y="62" fill="#bae6fd" fontSize="9.5">{t("Perfusión simétrica")}</text>
                <text x="166" y="78" fill="#9aa7b8" fontSize="8.5">{t("Sin edema ni infarto")}</text>
              </>
            )}
          </g>
        );

      case 'alzheimer':
        return (
          <g>
            {/* Coronal cerebral slice */}
            {isSick ? (
              <>
                {/* Atrophic shrunken hemisphere with deep sulci */}
                <path
                  d="M 98 24 C 82 22, 74 34, 68 30 C 56 36, 54 50, 50 62 C 48 76, 56 90, 66 96 C 72 110, 86 112, 98 106 Z"
                  fill="#292536"
                  stroke="#c084fc"
                  strokeWidth="2"
                />
                <path
                  d="M 102 24 C 118 22, 126 34, 132 30 C 144 36, 146 50, 150 62 C 152 76, 144 90, 134 96 C 128 110, 114 112, 102 106 Z"
                  fill="#292536"
                  stroke="#c084fc"
                  strokeWidth="2"
                />
                {/* Enlarged dark ventricles */}
                <path d="M 96 54 C 80 48, 76 74, 94 78 Z" fill="#06090f" stroke="#a855f7" strokeWidth="1.2" />
                <path d="M 104 54 C 120 48, 124 74, 106 78 Z" fill="#06090f" stroke="#a855f7" strokeWidth="1.2" />
                {/* Golden amyloid plaques */}
                <circle cx="66" cy="54" r="3" fill="#facc15" />
                <circle cx="134" cy="56" r="3" fill="#facc15" />
                <circle cx="72" cy="84" r="2.5" fill="#facc15" />
                <circle cx="128" cy="88" r="2.5" fill="#facc15" />
                <text x="162" y="44" fill="#e9d5ff" fontSize="9.5">{t("Surcos ensanchados")}</text>
                <text x="162" y="62" fill="#facc15" fontSize="9">{t("Placas β-amiloide")}</text>
                <text x="162" y="80" fill="#fca5a5" fontSize="9">{t("Ventrículos dilatados")}</text>
                <text x="162" y="96" fill="#9aa7b8" fontSize="8.5">{t("Atrofia hipocampal")}</text>
              </>
            ) : (
              <>
                <path
                  d="M 98 18 C 66 18, 46 42, 46 70 C 46 98, 66 118, 98 114 Z"
                  fill="#2a3142"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                <path
                  d="M 102 18 C 134 18, 154 42, 154 70 C 154 98, 134 118, 102 114 Z"
                  fill="#2a3142"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                {/* Compact normal ventricles */}
                <ellipse cx="92" cy="64" rx="4" ry="9" fill="#06090f" stroke="#64748b" strokeWidth="1" />
                <ellipse cx="108" cy="64" rx="4" ry="9" fill="#06090f" stroke="#64748b" strokeWidth="1" />
                <text x="162" y="60" fill="#bae6fd" fontSize="9.5">{t("Corteza plena")}</text>
                <text x="162" y="76" fill="#9aa7b8" fontSize="8.5">{t("Hipocampo conservado")}</text>
              </>
            )}
          </g>
        );

      case 'disc-hernia':
        return (
          <g>
            {/* Vertebral body & intervertebral disc (axial view) */}
            <ellipse cx="88" cy="54" rx="38" ry="26" fill="#2d3748" stroke="#e5dfd3" strokeWidth="3" />
            {/* Nucleus pulposus */}
            <ellipse cx="88" cy="54" rx="16" ry="11" fill="#38bdf8" fillOpacity="0.65" />
            {/* Spinal canal & spinal cord */}
            <circle cx="88" cy="100" r="14" fill="#1e293b" stroke="#e5dfd3" strokeWidth="2.5" />
            <circle cx="88" cy="100" r="8" fill="#facc15" />
            {/* Left & Right exiting nerve roots */}
            <path d="M 80 100 Q 56 106 38 116" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M 96 100 Q 120 106 138 116"
              fill="none"
              stroke={isSick ? '#ef4444' : '#facc15'}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {isSick ? (
              <>
                {/* Posterolateral herniation pinching right nerve root */}
                <path
                  d="M 96 58 C 110 68, 120 82, 114 96 C 106 94, 98 84, 92 66 Z"
                  fill="#38bdf8"
                  stroke="#f87171"
                  strokeWidth="2"
                />
                <circle cx="114" cy="102" r="7" fill="#ef4444" fillOpacity="0.45" />
                <text x="144" y="68" fill="#7dd3fc" fontSize="9.5">{t("Hernia discal")}</text>
                <text x="144" y="86" fill="#fca5a5" fontSize="9.5">{t("Raíz comprimida")}</text>
                <text x="144" y="102" fill="#9aa7b8" fontSize="8.5">{t("Dolor ciático")}</text>
              </>
            ) : (
              <>
                <text x="144" y="62" fill="#bae6fd" fontSize="9.5">{t("Núcleo centrado")}</text>
                <text x="144" y="80" fill="#fef08a" fontSize="9">{t("Raíces nerviosas libres")}</text>
              </>
            )}
          </g>
        );

      case 'copd-emphysema':
        return (
          <g>
            {/* Bronchiole stem */}
            <path d="M 90 14 L 90 42" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" />
            {isSick ? (
              <>
                {/* Fused giant bullae with broken septa */}
                <circle cx="90" cy="84" r="40" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
                <path d="M 68 62 L 76 70 M 114 66 L 106 74 M 84 114 L 88 102" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
                <text x="142" y="62" fill="#fca5a5" fontSize="9.5">{t("Tabiques destruidos")}</text>
                <text x="142" y="78" fill="#bae6fd" fontSize="9">{t("Bulla enfisematosa")}</text>
                <text x="142" y="94" fill="#9aa7b8" fontSize="8.5">{t("Atrapamiento aéreo")}</text>
              </>
            ) : (
              <>
                {/* Healthy dense grape-like alveolar cluster */}
                {[
                  [72, 62], [90, 56], [108, 62],
                  [64, 80], [82, 76], [100, 76], [116, 80],
                  [74, 98], [92, 96], [108, 98],
                  [84, 112], [100, 112],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="11" fill="#17253a" stroke="#38bdf8" strokeWidth="2" />
                ))}
                <text x="142" y="68" fill="#bae6fd" fontSize="9.5">{t("Alvéolos elásticos")}</text>
                <text x="142" y="84" fill="#9aa7b8" fontSize="8.5">{t("Gran superficie de O₂")}</text>
              </>
            )}
          </g>
        );

      case 'asthma':
        return (
          <g>
            {/* Outer bronchial smooth muscle */}
            <circle cx="90" cy="70" r={isSick ? 40 : 46} fill="#3b1d28" stroke="#f43f5e" strokeWidth={isSick ? 8 : 4} />
            {isSick ? (
              <>
                {/* Swollen inflamed mucosa */}
                <path
                  d="M 90 42 C 98 54, 108 46, 110 60 C 122 66, 112 78, 104 82 C 102 96, 88 86, 82 94 C 70 86, 76 74, 66 68 C 72 54, 82 54, 90 42 Z"
                  fill="#9f1239"
                  stroke="#fda4af"
                  strokeWidth="1.5"
                />
                {/* Mucus plug inside narrowed star lumen */}
                <circle cx="90" cy="70" r="10" fill="#eab308" fillOpacity="0.9" />
                <text x="144" y="50" fill="#fda4af" fontSize="9.5">{t("Broncoespasmo")}</text>
                <text x="144" y="68" fill="#fef08a" fontSize="9">{t("Tapón de moco")}</text>
                <text x="144" y="86" fill="#9aa7b8" fontSize="8.5">{t("Mucosa edematosa")}</text>
              </>
            ) : (
              <>
                <circle cx="90" cy="70" r="34" fill="#121a28" stroke="#fda4af" strokeWidth="2" />
                <text x="148" y="64" fill="#bae6fd" fontSize="9.5">{t("Vía aérea abierta")}</text>
                <text x="148" y="80" fill="#9aa7b8" fontSize="8.5">{t("Músculo liso relajado")}</text>
              </>
            )}
          </g>
        );

      case 'pneumonia':
        return (
          <g>
            {/* Right lung silhouette */}
            <path
              d="M 74 22 C 96 18, 124 44, 126 92 C 126 116, 104 122, 74 116 C 64 112, 62 42, 74 22 Z"
              fill="#1b2a3c"
              stroke="#38bdf8"
              strokeWidth="2.5"
            />
            {/* Fissure lines */}
            <path d="M 68 62 L 122 72" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
            {isSick ? (
              <>
                {/* Consolidated lower lobe filled with purulent exudate */}
                <path
                  d="M 68 64 L 122 74 C 124 106, 106 120, 74 114 C 66 110, 64 84, 68 64 Z"
                  fill="#d97706"
                  fillOpacity="0.72"
                />
                <circle cx="88" cy="86" r="4" fill="#fef08a" />
                <circle cx="104" cy="96" r="5" fill="#fef08a" />
                <circle cx="82" cy="102" r="3.5" fill="#fef08a" />
                <text x="138" y="68" fill="#fde047" fontSize="9.5">{t("Consolidación lobar")}</text>
                <text x="138" y="86" fill="#fdba74" fontSize="9">{t("Exudado alveolar")}</text>
                <text x="138" y="102" fill="#9aa7b8" fontSize="8.5">{t("Sin ventilación local")}</text>
              </>
            ) : (
              <>
                <text x="138" y="66" fill="#bae6fd" fontSize="9.5">{t("Parénquima aireado")}</text>
                <text x="138" y="82" fill="#9aa7b8" fontSize="8.5">{t("Alvéolos limpios")}</text>
              </>
            )}
          </g>
        );

      case 'cirrhosis':
        return (
          <g>
            {/* Liver silhouette */}
            <path
              d="M 46 84 C 42 42, 82 26, 136 34 C 148 38, 146 60, 120 74 C 98 86, 76 112, 54 108 C 46 106, 46 96, 46 84 Z"
              fill={isSick ? '#78350f' : '#9a3412'}
              stroke={isSick ? '#f59e0b' : '#ea580c'}
              strokeWidth="2.5"
            />
            {isSick ? (
              <>
                {/* Fibrotic nodules */}
                {[
                  [66, 56], [84, 48], [104, 48], [122, 50],
                  [62, 76], [80, 68], [98, 66], [72, 92],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="7.5" fill="#b45309" stroke="#fde68a" strokeWidth="1.2" />
                ))}
                <text x="150" y="54" fill="#fde68a" fontSize="9.5">{t("Nódulos fibrosos")}</text>
                <text x="150" y="72" fill="#fdba74" fontSize="9">{t("Bandas de colágeno")}</text>
                <text x="150" y="88" fill="#9aa7b8" fontSize="8.5">{t("Hipertensión portal")}</text>
              </>
            ) : (
              <>
                <text x="150" y="62" fill="#bae6fd" fontSize="9.5">{t("Superficie lisa")}</text>
                <text x="150" y="78" fill="#9aa7b8" fontSize="8.5">{t("Lobulillos íntegros")}</text>
              </>
            )}
          </g>
        );

      case 'peptic-ulcer':
        return (
          <g>
            {/* Stomach wall cross-section layers */}
            <rect x="34" y="84" width="124" height="24" rx="4" fill="#7f1d1d" />
            <rect x="34" y="66" width="124" height="18" fill="#b91c1c" />
            {isSick ? (
              <>
                {/* Mucosa broken by deep crater */}
                <path
                  d="M 34 48 L 76 48 C 82 48, 84 82, 96 82 C 108 82, 110 48, 116 48 L 158 48 L 158 66 L 34 66 Z"
                  fill="#e11d48"
                />
                {/* Fibrin necrotic base */}
                <path d="M 84 74 Q 96 84 108 74" fill="none" stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />
                {/* Acid drops */}
                <circle cx="96" cy="36" r="3" fill="#a3e635" />
                <circle cx="92" cy="48" r="2.5" fill="#a3e635" />
                <text x="164" y="54" fill="#fda4af" fontSize="9.5">{t("Cráter ulceroso")}</text>
                <text x="164" y="72" fill="#fef08a" fontSize="9">{t("Base fibrinosa")}</text>
                <text x="164" y="90" fill="#a3e635" fontSize="8.5">{t("Erosión ácida")}</text>
              </>
            ) : (
              <>
                <rect x="34" y="48" width="124" height="18" fill="#e11d48" />
                <rect x="34" y="42" width="124" height="6" rx="3" fill="#38bdf8" fillOpacity="0.65" />
                <text x="164" y="52" fill="#bae6fd" fontSize="9.5">{t("Barrera mucosa")}</text>
                <text x="164" y="70" fill="#9aa7b8" fontSize="8.5">{t("Epitelio continuo")}</text>
              </>
            )}
          </g>
        );

      case 'gallstones':
        return (
          <g>
            {/* Gallbladder pear shape + cystic duct */}
            <path
              d="M 118 28 L 106 48 C 122 66, 122 106, 92 114 C 66 120, 56 96, 66 72 C 74 52, 92 48, 100 44 L 112 24"
              fill="#14532d"
              stroke={isSick ? '#f87171' : '#22c55e'}
              strokeWidth={isSick ? 5 : 2.5}
            />
            {isSick ? (
              <>
                {/* Cholesterol gallstones */}
                <polygon points="84,82 94,76 100,88 90,96 78,92" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
                <polygon points="74,98 84,94 88,106 76,108" fill="#ca8a04" stroke="#fef08a" strokeWidth="1" />
                {/* Stone impacted in neck */}
                <circle cx="102" cy="48" r="6" fill="#facc15" stroke="#ef4444" strokeWidth="1.5" />
                <text x="132" y="52" fill="#fef08a" fontSize="9.5">{t("Lito impactado")}</text>
                <text x="132" y="70" fill="#fca5a5" fontSize="9">{t("Pared inflamada")}</text>
                <text x="132" y="88" fill="#9aa7b8" fontSize="8.5">{t("Estasis biliar")}</text>
              </>
            ) : (
              <>
                <text x="132" y="66" fill="#86efac" fontSize="9.5">{t("Bilis fluida")}</text>
                <text x="132" y="82" fill="#9aa7b8" fontSize="8.5">{t("Conducto cístico libre")}</text>
              </>
            )}
          </g>
        );

      case 'kidney-stones':
        return (
          <g>
            {/* Kidney outline */}
            <path
              d="M 88 20 C 52 20, 44 52, 46 74 C 48 104, 62 122, 88 120 C 102 118, 108 104, 100 88 C 94 78, 94 62, 100 52 C 108 36, 102 20, 88 20 Z"
              fill="#4c1d4b"
              stroke="#a855f7"
              strokeWidth="2.5"
            />
            {/* Renal pelvis + ureter */}
            <path
              d={
                isSick
                  ? 'M 72 52 C 88 46, 102 62, 102 74 C 102 88, 86 96, 72 90 C 86 78, 114 78, 116 126'
                  : 'M 76 60 C 86 60, 96 66, 98 74 C 98 80, 110 80, 114 126'
              }
              fill={isSick ? '#7e22ce' : 'none'}
              stroke="#c084fc"
              strokeWidth={isSick ? 6 : 4}
              strokeLinecap="round"
            />
            {isSick ? (
              <>
                {/* Jagged oxalate stone lodged in ureter */}
                <polygon points="110,96 118,92 122,100 116,108 108,104" fill="#facc15" stroke="#fef08a" strokeWidth="1.2" />
                <text x="130" y="64" fill="#e9d5ff" fontSize="9.5">{t("Hidronefrosis")}</text>
                <text x="130" y="96" fill="#fef08a" fontSize="9.5">{t("Cálculo en uréter")}</text>
                <text x="130" y="112" fill="#9aa7b8" fontSize="8.5">{t("Obstrucción urinaria")}</text>
              </>
            ) : (
              <>
                <text x="128" y="68" fill="#e9d5ff" fontSize="9.5">{t("Cálices normales")}</text>
                <text x="128" y="84" fill="#9aa7b8" fontSize="8.5">{t("Uréter permeable")}</text>
              </>
            )}
          </g>
        );

      case 'osteoporosis':
        return (
          <g>
            {/* Bone cross-section disc */}
            <circle cx="90" cy="70" r="46" fill="#1e1b16" stroke="#e5dfd3" strokeWidth={isSick ? 3 : 7} />
            {isSick ? (
              <>
                {/* Sparse thin broken trabeculae */}
                <path
                  d="M 56 54 Q 90 66 122 50 M 60 94 Q 94 78 124 92 M 74 34 L 78 56 M 106 86 L 108 110"
                  stroke="#d6cbb5"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.7"
                />
                <circle cx="90" cy="70" r="16" fill="#06090f" />
                <text x="148" y="54" fill="#fef08a" fontSize="9.5">{t("Alta porosidad")}</text>
                <text x="148" y="72" fill="#fca5a5" fontSize="9">{t("Trabéculas rotas")}</text>
                <text x="148" y="88" fill="#9aa7b8" fontSize="8.5">{t("Riesgo de fractura")}</text>
              </>
            ) : (
              <>
                {/* Dense healthy honeycomb trabeculae */}
                {[
                  [68, 52], [90, 48], [112, 52],
                  [60, 70], [80, 70], [100, 70], [120, 70],
                  [68, 88], [90, 92], [112, 88],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="7.5" fill="#0d121a" stroke="#e5dfd3" strokeWidth="3" />
                ))}
                <text x="148" y="64" fill="#e5dfd3" fontSize="9.5">{t("Malla ósea densa")}</text>
                <text x="148" y="80" fill="#9aa7b8" fontSize="8.5">{t("Corteza gruesa")}</text>
              </>
            )}
          </g>
        );

      case 'osteoarthritis':
        return (
          <g>
            {/* Upper femur condyle */}
            <path d="M 60 16 L 60 44 C 60 62, 120 62, 120 44 L 120 16 Z" fill="#d6cbb5" />
            {/* Lower tibia plateau */}
            <path d="M 56 124 L 56 84 C 56 76, 124 76, 124 84 L 124 124 Z" fill="#d6cbb5" />
            {isSick ? (
              <>
                {/* Narrowed space + eroded cartilage + osteophytes */}
                <path d="M 60 56 Q 90 66 120 56" fill="none" stroke="#f87171" strokeWidth="3" strokeDasharray="6 4" />
                {/* Marginal osteophyte bone spurs */}
                <polygon points="120,48 134,54 120,58" fill="#facc15" />
                <polygon points="124,78 136,74 124,86" fill="#facc15" />
                <text x="142" y="54" fill="#fca5a5" fontSize="9.5">{t("Cartílago desgastado")}</text>
                <text x="142" y="72" fill="#fef08a" fontSize="9">{t("Osteofitos marginales")}</text>
                <text x="142" y="90" fill="#9aa7b8" fontSize="8.5">{t("Pinzamiento articular")}</text>
              </>
            ) : (
              <>
                {/* Thick blue hyaline cartilage layers */}
                <path d="M 60 48 C 60 62, 120 62, 120 48" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
                <path d="M 58 78 L 122 78" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
                <text x="136" y="64" fill="#bae6fd" fontSize="9.5">{t("Cartílago hialino")}</text>
                <text x="136" y="80" fill="#9aa7b8" fontSize="8.5">{t("Espacio conservado")}</text>
              </>
            )}
          </g>
        );

      case 'muscle-tear':
        return (
          <g>
            {/* Muscle fascicles */}
            {[36, 52, 68, 84, 100].map((y, idx) =>
              isSick && idx >= 1 && idx <= 3 ? (
                <g key={y}>
                  <line x1="34" y1={y} x2="78" y2={y + (idx - 2) * 3} stroke="#c85a53" strokeWidth="6" strokeLinecap="round" />
                  <line x1="112" y1={y - (idx - 2) * 3} x2="154" y2={y} stroke="#c85a53" strokeWidth="6" strokeLinecap="round" />
                </g>
              ) : (
                <line key={y} x1="34" y1={y} x2="154" y2={y} stroke="#c85a53" strokeWidth="6" strokeLinecap="round" />
              ),
            )}
            {isSick ? (
              <>
                <ellipse cx="95" cy="68" rx="18" ry="20" fill="#991b1b" fillOpacity="0.82" stroke="#fca5a5" strokeWidth="1.5" />
                <text x="164" y="58" fill="#fca5a5" fontSize="9.5">{t("Rotura fibrilar")}</text>
                <text x="164" y="76" fill="#f87171" fontSize="9">{t("Hematoma local")}</text>
              </>
            ) : (
              <>
                <text x="164" y="64" fill="#bae6fd" fontSize="9.5">{t("Fibras continuas")}</text>
                <text x="164" y="80" fill="#9aa7b8" fontSize="8.5">{t("Alineación intacta")}</text>
              </>
            )}
          </g>
        );

      case 'thyroid-goiter':
        return (
          <g>
            {/* Trachea rings */}
            <rect x="82" y="16" width="16" height="108" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
            {[28, 42, 56, 70, 84, 98, 112].map((y) => (
              <line key={y} x1="82" y1={y} x2="98" y2={y} stroke="#475569" strokeWidth="1.5" />
            ))}
            {isSick ? (
              <>
                {/* Enlarged asymmetric nodular thyroid */}
                <path
                  d="M 84 68 C 72 40, 40 44, 42 74 C 44 102, 72 106, 84 82 L 96 82 C 110 112, 144 102, 142 66 C 140 34, 108 34, 96 68 Z"
                  fill="#be185d"
                  fillOpacity="0.88"
                  stroke="#f472b6"
                  strokeWidth="2"
                />
                <circle cx="122" cy="68" r="10" fill="#facc15" fillOpacity="0.7" stroke="#fef08a" strokeWidth="1.2" />
                <circle cx="62" cy="76" r="7" fill="#f472b6" fillOpacity="0.75" />
                <text x="150" y="58" fill="#fbcfe8" fontSize="9.5">{t("Lóbulos hipertrofiados")}</text>
                <text x="150" y="76" fill="#fef08a" fontSize="9">{t("Nódulo tiroideo")}</text>
              </>
            ) : (
              <>
                <path
                  d="M 84 68 C 76 50, 58 52, 60 72 C 62 88, 76 90, 84 78 L 96 78 C 104 90, 118 88, 120 72 C 122 52, 104 50, 96 68 Z"
                  fill="#db2777"
                  fillOpacity="0.85"
                  stroke="#f472b6"
                  strokeWidth="1.8"
                />
                <text x="134" y="66" fill="#fbcfe8" fontSize="9.5">{t("Tamaño simétrico")}</text>
                <text x="134" y="82" fill="#9aa7b8" fontSize="8.5">{t("Tráquea centrada")}</text>
              </>
            )}
          </g>
        );

      case 'lymphoma':
        return (
          <g>
            {isSick ? (
              <>
                {/* Enlarged effaced lymph node */}
                <ellipse cx="88" cy="70" rx="44" ry="34" fill="#14532d" stroke="#4ade80" strokeWidth="3" />
                <circle cx="70" cy="64" r="14" fill="#22c55e" fillOpacity="0.55" />
                <circle cx="102" cy="72" r="16" fill="#22c55e" fillOpacity="0.55" />
                <circle cx="88" cy="54" r="11" fill="#facc15" fillOpacity="0.45" />
                <text x="142" y="56" fill="#86efac" fontSize="9.5">{t("Adenopatía >2 cm")}</text>
                <text x="142" y="74" fill="#fef08a" fontSize="9">{t("Proliferación clonal")}</text>
                <text x="142" y="90" fill="#9aa7b8" fontSize="8.5">{t("Arquitectura borrada")}</text>
              </>
            ) : (
              <>
                <ellipse cx="88" cy="70" rx="26" ry="18" fill="#14532d" stroke="#22c55e" strokeWidth="2.5" />
                {[74, 88, 102].map((cx) => (
                  <circle key={cx} cx={cx} cy="64" r="4" fill="#4ade80" />
                ))}
                <text x="132" y="64" fill="#86efac" fontSize="9.5">{t("Ganglio <1 cm")}</text>
                <text x="132" y="80" fill="#9aa7b8" fontSize="8.5">{t("Folículos ordenados")}</text>
              </>
            )}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 264 140"
      className={`pathology-svg stage-${stage}`}
      role="img"
      aria-label={`${kind} — ${stageBadge}`}
    >
      <defs>
        <radialGradient id={`bg-${kind}-${stage}`} cx="38%" cy="50%" r="68%">
          <stop offset="0%" stopColor={st.bg} />
          <stop offset="100%" stopColor="#070a11" />
        </radialGradient>
        <radialGradient id={`necrosis-${kind}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#991b1b" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="264" height="140" rx="8" fill={`url(#bg-${kind}-${stage})`} />
      {/* Subtle clinical grid */}
      <path
        d="M 0 35 H 264 M 0 70 H 264 M 0 105 H 264 M 66 0 V 140 M 132 0 V 140 M 198 0 V 140"
        stroke="rgba(255,255,255,0.035)"
        strokeWidth="1"
      />
      {renderArtwork()}

      {/* Stage 1: Early reversible focus indicator */}
      {isEarly && (
        <g pointerEvents="none">
          <circle
            cx="92"
            cy="70"
            r="26"
            fill="rgba(245, 158, 11, 0.14)"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <circle cx="92" cy="70" r="8" fill="#f59e0b" fillOpacity="0.42" />
        </g>
      )}

      {/* Stage 3: Irreversible necrosis / structural collapse overlay */}
      {isTerminal && (
        <g pointerEvents="none">
          <circle cx="94" cy="72" r="52" fill={`url(#necrosis-${kind})`} />
          {/* Necrotic fissure / rupture lines */}
          <path
            d="M 74 52 L 88 66 L 82 78 L 96 90 M 112 56 L 98 70 L 114 84"
            fill="none"
            stroke="#fca5a5"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.82"
          />
          <circle
            cx="94"
            cy="72"
            r="38"
            fill="none"
            stroke="#ef4444"
            strokeWidth="1.5"
            strokeDasharray="5 3"
            opacity="0.85"
          />
          {/* Critical pulsing ring */}
          <rect
            x="1.5"
            y="1.5"
            width="261"
            height="137"
            rx="7"
            fill="none"
            stroke="#ef4444"
            strokeWidth="2"
            strokeOpacity="0.65"
          />
        </g>
      )}

      {/* Top-right clinical stage pill */}
      <g>
        <rect
          x="122"
          y="7"
          width="135"
          height="19"
          rx="9.5"
          fill={st.badgeBg}
          stroke={st.badgeStroke}
          strokeWidth="1"
        />
        <circle
          cx="132"
          cy="16.5"
          r="3"
          fill={stage === 0 ? '#38bdf8' : stage === 1 ? '#f59e0b' : stage === 2 ? '#f43f5e' : '#ef4444'}
        />
        <text
          x="139"
          y="19.5"
          fill={st.badgeText}
          fontSize="8"
          fontWeight="600"
        >
          {stageBadge.length > 26 ? `${stageBadge.slice(0, 25)}…` : stageBadge}
        </text>
      </g>
    </svg>
  );
};

import type { AppLang } from './translations';
import type {
  BrainActivityMode,
  EndocrineAxisMode,
  LocomotorMode,
  PhysiologyPresetId,
} from '../engine/physiology';

export interface PhysiologyStrings {
  dockBtn: string;
  dockBtnTitle: string;
  panelTitle: string;
  panelSubtitle: string;
  play: string;
  pause: string;
  enableAll: string;
  stopAll: string;
  speedLabel: string;
  presets: Record<PhysiologyPresetId, string>;
  // Circulatory
  circTitle: string;
  circSubtitle: string;
  bpmUnit: string;
  focusBtn: string;
  heartPhases: {
    atrial_systole: string;
    ventricular_systole: string;
    diastole: string;
    fibrillation: string;
  };
  pathologySimTitle: string;
  pathologySimActive: string;
  pathologySimPaused: string;
  pathologyLinkedBadge: (name: string, stage: number) => string;
  pathologyResetManual: string;
  legendOxyBlood: string;
  legendDeoxyBlood: string;
  // Respiratory
  respTitle: string;
  respSubtitle: string;
  rpmUnit: string;
  breathPhases: {
    inspiration: string;
    expiration: string;
  };
  lungVolLabel: string;
  legendO2In: string;
  legendCO2Out: string;
  // Nervous
  nervTitle: string;
  nervSubtitle: string;
  brainModes: Record<BrainActivityMode, { label: string; desc: string }>;
  legendEfferent: string;
  legendAfferent: string;
  // Digestive
  digTitle: string;
  digSubtitle: string;
  digMotilityLabel: string;
  legendBolus: string;
  legendBile: string;
  legendPortal: string;
  // Urinary
  uriTitle: string;
  uriSubtitle: string;
  bladderPhases: { filling: string; voiding: string };
  bladderLabel: string;
  gfrLabel: string;
  // Endocrine
  endoTitle: string;
  endoSubtitle: string;
  endocrineAxes: Record<EndocrineAxisMode, { label: string; desc: string }>;
  // Lymphatic
  lymphTitle: string;
  lymphSubtitle: string;
  lymphDrainLabel: string;
  // Locomotor, Skeletal & Skin
  locoTitle: string;
  locoSubtitle: string;
  locomotorModes: Record<LocomotorMode, { label: string; desc: string }>;
  // Layers
  layerParticles: string;
  layerGuides: string;
  activeBanner: (systems: string[]) => string;
}

const ES: PhysiologyStrings = {
  dockBtn: 'Fisiología 3D',
  dockBtnTitle: 'Animaciones fisiológicas 3D en tiempo real (8 sistemas completos)',
  panelTitle: 'Fisiología 3D en Vivo',
  panelSubtitle: '8 sistemas anatómicos con deformación GPU y flujos 3D',
  play: 'Reproducir',
  pause: 'Pausar',
  enableAll: 'Activar base',
  stopAll: 'Detener',
  speedLabel: 'Velocidad',
  presets: { rest: 'Reposo', exercise: 'Ejercicio', meditation: 'Calma' },
  circTitle: 'Sistema Circulatorio',
  circSubtitle: 'Latido cardíaco (aurículas → ventrículos) y flujo arterial/venoso',
  bpmUnit: 'LPM',
  focusBtn: 'Ver 3D',
  heartPhases: {
    atrial_systole: 'Sístole auricular',
    ventricular_systole: 'Sístole ventricular',
    diastole: 'Diástole',
    fibrillation: 'Fibrilación (irregular)',
  },
  pathologySimTitle: 'Fisiología 3D en vivo (Estadio 4D)',
  pathologySimActive: 'Simulación 3D activa',
  pathologySimPaused: 'Pausada',
  pathologyLinkedBadge: (name, stage) => `Patología: ${name} (Estadio ${stage})`,
  pathologyResetManual: 'Modo normal',
  legendOxyBlood: 'Sangre oxigenada (O₂)',
  legendDeoxyBlood: 'Sangre venosa (CO₂)',
  respTitle: 'Sistema Respiratorio',
  respSubtitle: 'Expansión pulmonar, diafragma, costillas y flujo aéreo',
  rpmUnit: 'RPM',
  breathPhases: { inspiration: 'Inspiración', expiration: 'Espiración' },
  lungVolLabel: 'Volumen pulmonar',
  legendO2In: 'O₂ inhalado',
  legendCO2Out: 'CO₂ exhalado',
  nervTitle: 'Actividad Cerebral y Nerviosa',
  nervSubtitle: 'Ondas corticales por lóbulo, conectoma 3D e impulsos espinales',
  brainModes: {
    global: { label: 'Global', desc: 'Red por defecto y ondas corticales sincronizadas' },
    vision: { label: 'Visión', desc: 'Vías ópticas activas → corteza occipital posterior' },
    language: { label: 'Lenguaje', desc: 'Hemisferio izquierdo: áreas de Broca y Wernicke' },
    motor: { label: 'Motor', desc: 'Corteza motora + cerebelo → impulsos medulares y extremidades' },
    memory: { label: 'Memoria', desc: 'Sistema límbico, hipocampo temporal y corteza prefrontal' },
  },
  legendEfferent: 'Foco activo / motor',
  legendAfferent: 'Señal sensorial / basal',
  digTitle: 'Sistema Digestivo',
  digSubtitle: 'Peristalsis GI, secreción biliar/pancreática y vena porta',
  digMotilityLabel: 'Peristalsis',
  legendBolus: 'Tránsito GI',
  legendBile: 'Bilis / Páncreas',
  legendPortal: 'Vena porta',
  uriTitle: 'Sistema Urinario',
  uriSubtitle: 'Filtración glomerular, peristalsis ureteral y llenado vesical',
  bladderPhases: { filling: 'Llenado vesical', voiding: 'Micción' },
  bladderLabel: 'Vejiga',
  gfrLabel: 'TFG',
  endoTitle: 'Sistema Endocrino',
  endoSubtitle: 'Secreción glandular y señalización hormonal por ejes',
  endocrineAxes: {
    stress: { label: 'Estrés (HPA)', desc: 'Hipófisis (ACTH) → Suprarrenales (cortisol / adrenalina)' },
    metabolic: { label: 'Insulina', desc: 'Páncreas → Vena porta → Hígado y metabolismo glucémico' },
    thyroid: { label: 'Tiroides', desc: 'Hipófisis (TSH) → Tiroides (T3/T4) → Distribución sistémica' },
    circadian: { label: 'Circadiano', desc: 'Glándula pineal (melatonina) → Sistema límbico y corteza' },
  },
  lymphTitle: 'Linfático e Inmune',
  lymphSubtitle: 'Drenaje unidireccional por 163 ganglios, bazo y timo',
  lymphDrainLabel: 'Drenaje linfático',
  locoTitle: 'Muscular, Óseo y Piel',
  locoSubtitle: 'EMG isométrica, hematopoyesis, cargas articulares y calor',
  locomotorModes: {
    gait: { label: 'Marcha', desc: 'Activación EMG alternante en piernas y carga en columna/rodillas' },
    upper: { label: 'Brazos', desc: 'Contracción isométrica en hombros, brazos e inserciones tendinosas' },
    core: { label: 'Core', desc: 'Estabilización abdominal, dorsal y carga axial lumbar' },
    marrow: { label: 'Médula', desc: 'Hematopoyesis en médula ósea (esternón, pelvis, vértebras, fémur)' },
    thermal: { label: 'Térmico', desc: 'Mapa infrarrojo de termorregulación cutánea y disipación de calor' },
  },
  layerParticles: 'Partículas 3D',
  layerGuides: 'Rutas y guías',
  activeBanner: (s) => `Fisiología activa: ${s.join(' · ')}`,
};

const EN: PhysiologyStrings = {
  dockBtn: '3D Physiology',
  dockBtnTitle: 'Real-time 3D physiological animations (all 8 body systems)',
  panelTitle: 'Live 3D Physiology',
  panelSubtitle: '8 body systems with GPU organ deformation & 3D flows',
  play: 'Play',
  pause: 'Pause',
  enableAll: 'Run core 3',
  stopAll: 'Stop',
  speedLabel: 'Speed',
  presets: { rest: 'Rest', exercise: 'Exercise', meditation: 'Calm' },
  circTitle: 'Circulatory System',
  circSubtitle: 'Heartbeat (atria → ventricles) & arterial/venous blood flow',
  bpmUnit: 'BPM',
  focusBtn: 'Focus 3D',
  heartPhases: {
    atrial_systole: 'Atrial systole',
    ventricular_systole: 'Ventricular systole',
    diastole: 'Diastole',
    fibrillation: 'Fibrillation (irregular)',
  },
  pathologySimTitle: 'Live 3D Physiology (4D Stage)',
  pathologySimActive: '3D Simulation active',
  pathologySimPaused: 'Paused',
  pathologyLinkedBadge: (name, stage) => `Pathology: ${name} (Stage ${stage})`,
  pathologyResetManual: 'Normal mode',
  legendOxyBlood: 'Oxygenated blood (O₂)',
  legendDeoxyBlood: 'Venous blood (CO₂)',
  respTitle: 'Respiratory System',
  respSubtitle: 'Lung inflation, diaphragm descent, ribcage & airflow',
  rpmUnit: 'RPM',
  breathPhases: { inspiration: 'Inspiration', expiration: 'Expiration' },
  lungVolLabel: 'Lung volume',
  legendO2In: 'Inhaled O₂',
  legendCO2Out: 'Exhaled CO₂',
  nervTitle: 'Brain & Neural Activity',
  nervSubtitle: 'Cortical lobe waves, 3D connectome & action potentials',
  brainModes: {
    global: { label: 'Global', desc: 'Default mode network & synchronized cortical rhythms' },
    vision: { label: 'Vision', desc: 'Optic tracts firing → occipital visual cortex' },
    language: { label: 'Language', desc: 'Left hemisphere: Broca & Wernicke language network' },
    motor: { label: 'Motor', desc: 'Motor cortex + cerebellum → spinal & limb impulses' },
    memory: { label: 'Memory', desc: 'Limbic system, temporal hippocampus & prefrontal lobe' },
  },
  legendEfferent: 'Active focus / motor',
  legendAfferent: 'Sensory / baseline',
  digTitle: 'Digestive System',
  digSubtitle: 'GI peristalsis, bile/pancreatic ducts & portal absorption',
  digMotilityLabel: 'Peristalsis',
  legendBolus: 'GI transit',
  legendBile: 'Bile / Pancreas',
  legendPortal: 'Portal vein',
  uriTitle: 'Urinary System',
  uriSubtitle: 'Glomerular filtration, ureteral peristalsis & bladder cycle',
  bladderPhases: { filling: 'Bladder filling', voiding: 'Voiding' },
  bladderLabel: 'Bladder',
  gfrLabel: 'eGFR',
  endoTitle: 'Endocrine System',
  endoSubtitle: 'Gland secretion & targeted hormonal axes',
  endocrineAxes: {
    stress: { label: 'Stress (HPA)', desc: 'Pituitary (ACTH) → Adrenals (cortisol / adrenaline)' },
    metabolic: { label: 'Insulin', desc: 'Pancreas → Portal vein → Liver glycemic regulation' },
    thyroid: { label: 'Thyroid', desc: 'Pituitary (TSH) → Thyroid (T3/T4) → Systemic distribution' },
    circadian: { label: 'Circadian', desc: 'Pineal gland (melatonin) → Limbic & cortical rhythms' },
  },
  lymphTitle: 'Lymphatic & Immune',
  lymphSubtitle: 'Unidirectional drainage across 163 lymph nodes, spleen & thymus',
  lymphDrainLabel: 'Lymph drainage',
  locoTitle: 'Muscular, Bone & Skin',
  locoSubtitle: 'Isometric EMG, hematopoiesis, joint load & thermoregulation',
  locomotorModes: {
    gait: { label: 'Gait', desc: 'Alternating leg EMG activation & spine/knee load axis' },
    upper: { label: 'Upper', desc: 'Isometric shoulder/arm contraction & tendon insertions' },
    core: { label: 'Core', desc: 'Abdominal & dorsal stabilization + axial lumbar load' },
    marrow: { label: 'Marrow', desc: 'Bone marrow hematopoiesis (sternum, pelvis, vertebrae, femur)' },
    thermal: { label: 'Thermal', desc: 'Infrared skin thermoregulation & convective heat dissipation' },
  },
  layerParticles: '3D Particles',
  layerGuides: 'Paths & guides',
  activeBanner: (s) => `Live physiology: ${s.join(' · ')}`,
};

export const PHYSIOLOGY_STRINGS: Record<AppLang, PhysiologyStrings> = {
  es: ES,
  en: EN,
  pt: { ...ES, dockBtn: 'Fisiologia 3D', panelTitle: 'Fisiologia 3D ao Vivo', focusBtn: 'Ver 3D' },
  fr: { ...EN, dockBtn: 'Physiologie 3D', panelTitle: 'Physiologie 3D en Direct', focusBtn: 'Voir 3D' },
  de: { ...EN, dockBtn: '3D-Physiologie', panelTitle: 'Live 3D-Physiologie', focusBtn: '3D-Fokus' },
  la: EN,
};

export interface SystemDefinition {
  id: string;
  /** Structure IDs in the manifest belonging to this medical system */
  structureIds: string[];
  nameEs: string;
  nameLa: string;
  shortEs: string;
  color: string;
  description: string;
  keyOrgans: { id: string; labelEs: string }[];
  defaultVisible: boolean;
  optional?: boolean;
}

export interface CuratedPlate {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  color: string;
  /** Mode of loading */
  mode: 'systems' | 'all' | 'focus-surroundings' | 'multi-focus';
  structureIds: string[];
  focusId?: string;
  transparency?: number;
  surroundingsLevel?: number;
  view?: 'anterior' | 'posterior' | 'left' | 'right' | 'superior' | 'inferior';
}

export interface ClinicalNote {
  summary: string;
  function: string;
  clinical: string;
}

export const ANATOMY_SYSTEMS: SystemDefinition[] = [
  {
    id: 'nervous',
    structureIds: ['nervous'],
    nameEs: 'Sistema Nervioso y Sentidos',
    nameLa: 'Systema nervosum et organa sensuum',
    shortEs: 'Nervioso',
    color: '#eab308',
    description:
      'Red de control electroquímico del organismo: encéfalo, médula espinal, pares craneales, plexos periféricos y órganos sensoriales.',
    keyOrgans: [
      { id: 'nervous.brain', labelEs: 'Encéfalo completo' },
      { id: 'nervous.cerebrum', labelEs: 'Cerebro (hemisferios)' },
      { id: 'nervous.cerebellum', labelEs: 'Cerebelo' },
      { id: 'nervous.brainstem', labelEs: 'Tronco encefálico' },
      { id: 'nervous.spinal_cord', labelEs: 'Médula espinal' },
      { id: 'nervous.cranial_nerves', labelEs: 'Pares craneales (I–XII)' },
      { id: 'nervous.spinal_nerves', labelEs: 'Nervios espinales y plexos' },
      { id: 'nervous.eye', labelEs: 'Globo ocular y vías ópticas' },
      { id: 'nervous.ear', labelEs: 'Oído externo, medio e interno' },
    ],
    defaultVisible: true,
  },
  {
    id: 'cardiovascular',
    structureIds: ['cardiovascular'],
    nameEs: 'Sistema Circulatorio',
    nameLa: 'Systema cardiovasculare',
    shortEs: 'Circulatorio',
    color: '#dc2626',
    description:
      'Circulación sistémica y pulmonar impulsada por el corazón a través de arterias oxigenadas, venas de retorno y red coronaria.',
    keyOrgans: [
      { id: 'cardiovascular.heart', labelEs: 'Corazón (cámaras y válvulas)' },
      { id: 'cardiovascular.arteries_of_heart', labelEs: 'Arterias coronarias' },
      { id: 'cardiovascular.systemic_arteries', labelEs: 'Arterias sistémicas (aorta y ramas)' },
      { id: 'cardiovascular.pulmonary_arteries', labelEs: 'Arterias pulmonares' },
      { id: 'cardiovascular.systemic_veins', labelEs: 'Venas sistémicas (cavas y tributarias)' },
      { id: 'cardiovascular.pulmonary_veins', labelEs: 'Venas pulmonares' },
    ],
    defaultVisible: true,
  },
  {
    id: 'respiratory',
    structureIds: ['visceral.respiratory_system', 'visceral.thoracic_cavity'],
    nameEs: 'Sistema Respiratorio',
    nameLa: 'Systema respiratorium',
    shortEs: 'Respiratorio',
    color: '#38bdf8',
    description:
      'Intercambio gaseoso hemato-alveolar mediante vías aéreas superiores, laringe, tráquea, árbol bronquial, pulmones y pleura.',
    keyOrgans: [
      { id: 'visceral.lungs', labelEs: 'Pulmones (derecho e izquierdo)' },
      { id: 'visceral.tracheobronchial_tree', labelEs: 'Tráquea y árbol bronquial' },
      { id: 'visceral.larynx', labelEs: 'Laringe' },
      { id: 'visceral.nose', labelEs: 'Cavidad nasal' },
      { id: 'visceral.pleura', labelEs: 'Pleura torácica' },
    ],
    defaultVisible: true,
  },
  {
    id: 'skeletal',
    structureIds: ['skeletal'],
    nameEs: 'Sistema Esquelético',
    nameLa: 'Systema skeletale',
    shortEs: 'Esquelético',
    color: '#e5dfd3',
    description:
      'Armazón osteocartilaginoso que sostiene el cuerpo, protege órganos vitales, almacena minerales y alberga la médula ósea.',
    keyOrgans: [
      { id: 'skeletal.cranium', labelEs: 'Cráneo' },
      { id: 'skeletal.vertebral_column', labelEs: 'Columna vertebral' },
      { id: 'skeletal.thoracic_skeleton', labelEs: 'Caja torácica (costillas y esternón)' },
      { id: 'skeletal.bones_of_upper_limb', labelEs: 'Huesos del miembro superior' },
      { id: 'skeletal.bones_of_lower_limb', labelEs: 'Huesos del miembro inferior' },
      { id: 'skeletal.teeth', labelEs: 'Arcadas dentarias' },
    ],
    defaultVisible: true,
  },
  {
    id: 'digestive',
    structureIds: ['visceral.digestive_system', 'visceral.abdominopelvic_cavity'],
    nameEs: 'Sistema Digestivo',
    nameLa: 'Systema digestorium',
    shortEs: 'Digestivo',
    color: '#d97706',
    description:
      'Tubo digestivo y glándulas anexas responsables de la ingestión, digestión enzimática, absorción de nutrientes y metabolismo.',
    keyOrgans: [
      { id: 'visceral.stomach', labelEs: 'Estómago' },
      { id: 'visceral.liver', labelEs: 'Hígado' },
      { id: 'visceral.gallbladder', labelEs: 'Vesícula biliar' },
      { id: 'visceral.pancreas', labelEs: 'Páncreas' },
      { id: 'visceral.small_intestine', labelEs: 'Intestino delgado' },
      { id: 'visceral.large_intestine', labelEs: 'Intestino grueso (colon)' },
      { id: 'visceral.oesophagus', labelEs: 'Esófago' },
    ],
    defaultVisible: true,
  },
  {
    id: 'urinary',
    structureIds: ['visceral.urinary_system'],
    nameEs: 'Sistema Urinario',
    nameLa: 'Systema urinarium',
    shortEs: 'Urinario',
    color: '#a855f7',
    description:
      'Filtración plasmática, equilibrio hidroelectrolítico, regulación de la presión arterial y excreción renal.',
    keyOrgans: [
      { id: 'visceral.kidney_l', labelEs: 'Riñón izquierdo' },
      { id: 'visceral.kidney_r', labelEs: 'Riñón derecho' },
      { id: 'visceral.ureter_l', labelEs: 'Uréter izquierdo' },
      { id: 'visceral.ureter_r', labelEs: 'Uréter derecho' },
      { id: 'visceral.urinary_bladder', labelEs: 'Vejiga urinaria' },
    ],
    defaultVisible: true,
  },
  {
    id: 'endocrine',
    structureIds: ['visceral.endocrine_glands'],
    nameEs: 'Sistema Endocrino',
    nameLa: 'Glandulae endocrinae',
    shortEs: 'Endocrino',
    color: '#ec4899',
    description:
      'Glándulas de secreción interna que regulan el metabolismo, el crecimiento, el ciclo circadiano y la respuesta al estrés.',
    keyOrgans: [
      { id: 'visceral.hypophysis', labelEs: 'Hipófisis (glándula pituitaria)' },
      { id: 'visceral.pineal_gland', labelEs: 'Glándula pineal' },
      { id: 'visceral.thyroid_gland', labelEs: 'Glándula tiroides' },
      { id: 'visceral.parathyroid_glands', labelEs: 'Glándulas paratiroides' },
      { id: 'visceral.suprarenal_gland_l', labelEs: 'Glándula suprarrenal izq.' },
      { id: 'visceral.suprarenal_gland_r', labelEs: 'Glándula suprarrenal der.' },
    ],
    defaultVisible: true,
  },
  {
    id: 'lymphoid',
    structureIds: ['lymphoid'],
    nameEs: 'Sistema Linfático e Inmune',
    nameLa: 'Organa lymphoidea',
    shortEs: 'Linfático',
    color: '#22c55e',
    description:
      'Defensa inmunológica y drenaje intersticial: timo, bazo, anillo linfático faríngeo y cadenas ganglionares.',
    keyOrgans: [
      { id: 'lymphoid.thymus', labelEs: 'Timo' },
      { id: 'lymphoid.spleen', labelEs: 'Bazo' },
      { id: 'lymphoid.lymph_nodes', labelEs: 'Ganglios linfáticos' },
    ],
    defaultVisible: false,
  },
  {
    id: 'muscular',
    structureIds: ['muscular'],
    nameEs: 'Sistema Muscular',
    nameLa: 'Systema musculare',
    shortEs: 'Muscular',
    color: '#c85a53',
    description:
      'Más de 650 músculos esqueléticos y fascias que generan locomoción, postura, respiración y expresión facial.',
    keyOrgans: [
      { id: 'muscular.cranial_part_of_muscular_system', labelEs: 'Músculos de la cabeza' },
      { id: 'muscular.cervical_part_of_muscular_system', labelEs: 'Músculos del cuello' },
      { id: 'muscular.thoracic_part_of_muscular_system', labelEs: 'Músculos del tórax' },
      { id: 'muscular.abdominal_part_of_muscular_system', labelEs: 'Músculos del abdomen' },
      { id: 'muscular.dorsal_part_of_muscular_system', labelEs: 'Músculos del dorso' },
      { id: 'muscular.muscular_system_of_upper_limb', labelEs: 'Miembro superior' },
      { id: 'muscular.muscular_system_of_lower_limb', labelEs: 'Miembro inferior' },
    ],
    defaultVisible: false,
  },
  {
    id: 'joints',
    structureIds: ['joints'],
    nameEs: 'Articulaciones y Ligamentos',
    nameLa: 'Juncturae et ligamenta',
    shortEs: 'Articulaciones',
    color: '#d4c39b',
    description:
      'Uniones fibrosas, cartilaginosas y sinoviales con sus cápsulas, discos intervertebrales, meniscos y ligamentos.',
    keyOrgans: [
      { id: 'joints.joints_of_vertebral_column', labelEs: 'Articulaciones vertebrales' },
      { id: 'joints.joints_of_upper_limb', labelEs: 'Articulaciones del miembro superior' },
      { id: 'joints.joints_of_lower_limb', labelEs: 'Articulaciones del miembro inferior' },
      { id: 'joints.thoracic_joints', labelEs: 'Articulaciones torácicas' },
    ],
    defaultVisible: false,
  },
  {
    id: 'reproductive',
    structureIds: ['visceral.genital_systems'],
    nameEs: 'Sistema Reproductor',
    nameLa: 'Systemata genitalia',
    shortEs: 'Reproductor',
    color: '#f43f5e',
    description:
      'Estructuras anatómicas de la reproducción humana y órganos pélvicos asociados.',
    keyOrgans: [
      { id: 'visceral.male_genital_system', labelEs: 'Sistema genital masculino' },
    ],
    defaultVisible: false,
  },
  {
    id: 'regions',
    structureIds: ['regions'],
    nameEs: 'Piel y Regiones Corporales',
    nameLa: 'Regiones corporis humani',
    shortEs: 'Tegumentario',
    color: '#d6a58a',
    description:
      'Envoltura superficial del cuerpo humano dividida en regiones topográficas de superficie (cabeza, cuello, tronco y extremidades).',
    keyOrgans: [
      { id: 'regions.regions_of_head', labelEs: 'Regiones de la cabeza' },
      { id: 'regions.regions_of_thorax', labelEs: 'Regiones del tórax' },
      { id: 'regions.regions_of_abdomen', labelEs: 'Regiones del abdomen' },
      { id: 'regions.regions_of_upper_limb', labelEs: 'Regiones miembro superior' },
      { id: 'regions.regions_of_lower_limb', labelEs: 'Regiones miembro inferior' },
    ],
    defaultVisible: false,
  },
  {
    id: 'insertions',
    structureIds: ['insertions'],
    nameEs: 'Inserciones Musculares',
    nameLa: 'Insertiones musculorum',
    shortEs: 'Inserciones',
    color: '#f87171',
    description:
      'Mapa de orígenes e inserciones óseas de la musculatura esquelética (capa de estudio avanzado).',
    keyOrgans: [],
    defaultVisible: false,
    optional: true,
  },
];

export const CURATED_PLATES: CuratedPlate[] = [
  {
    id: 'inner-body',
    title: 'Anatomía Interna Completa',
    subtitle: 'Esqueleto, nervioso, circulatorio, respiratorio y vísceras',
    badge: 'Recomendado',
    color: '#38bdf8',
    mode: 'systems',
    structureIds: [
      'skeletal',
      'nervous',
      'cardiovascular',
      'visceral.respiratory_system',
      'visceral.thoracic_cavity',
      'visceral.digestive_system',
      'visceral.urinary_system',
      'visceral.endocrine_glands',
    ],
    view: 'anterior',
  },
  {
    id: 'full-body',
    title: 'Cuerpo Humano Completo',
    subtitle: 'Todas las capas: piel, músculos, esqueleto y órganos (~4.484 partes)',
    badge: '100%',
    color: '#e5dfd3',
    mode: 'all',
    structureIds: [],
    view: 'anterior',
  },
  {
    id: 'nervous-system',
    title: 'Sistema Nervioso',
    subtitle: 'Encéfalo, médula espinal, pares craneales y red periférica',
    badge: 'SNC + SNP',
    color: '#eab308',
    mode: 'systems',
    structureIds: ['nervous'],
    view: 'anterior',
  },
  {
    id: 'circulatory-system',
    title: 'Sistema Circulatorio',
    subtitle: 'Corazón, aorta, arterias sistémicas y retorno venoso',
    badge: 'Vascular',
    color: '#dc2626',
    mode: 'systems',
    structureIds: ['cardiovascular'],
    view: 'anterior',
  },
  {
    id: 'respiratory-system',
    title: 'Sistema Respiratorio',
    subtitle: 'Pulmones, árbol traqueobronquial, laringe y pleura',
    badge: 'Tórax',
    color: '#38bdf8',
    mode: 'systems',
    structureIds: ['visceral.respiratory_system', 'visceral.thoracic_cavity'],
    view: 'anterior',
  },
  {
    id: 'heart-xray',
    title: 'Corazón en Rayos X',
    subtitle: 'Corazón aislado dentro de su entorno torácico translúcido',
    badge: 'Rayos X',
    color: '#f43f5e',
    mode: 'focus-surroundings',
    structureIds: ['cardiovascular.heart'],
    focusId: 'cardiovascular.heart',
    surroundingsLevel: 2,
    transparency: 0.82,
    view: 'anterior',
  },
  {
    id: 'brain-cranial',
    title: 'Encéfalo y Pares Craneales',
    subtitle: 'Cerebro, cerebelo, tronco encefálico y 12 pares craneales',
    badge: 'Neuro',
    color: '#facc15',
    mode: 'multi-focus',
    structureIds: ['nervous.brain', 'nervous.cranial_nerves', 'nervous.eye'],
    focusId: 'nervous.brain',
    view: 'anterior',
  },
  {
    id: 'cardiopulmonary',
    title: 'Complejo Cardiopulmonar',
    subtitle: 'Corazón, grandes vasos, pulmones y árbol bronquial juntos',
    badge: 'Integrado',
    color: '#fb7185',
    mode: 'multi-focus',
    structureIds: [
      'cardiovascular.heart',
      'cardiovascular.pulmonary_arteries',
      'cardiovascular.pulmonary_veins',
      'visceral.respiratory_system',
    ],
    focusId: 'cardiovascular.heart',
    view: 'anterior',
  },
  {
    id: 'musculoskeletal',
    title: 'Aparato Locomotor',
    subtitle: 'Esqueleto completo, articulaciones y musculatura',
    badge: 'Locomotor',
    color: '#c85a53',
    mode: 'systems',
    structureIds: ['skeletal', 'joints', 'muscular'],
    view: 'anterior',
  },
  {
    id: 'viscera-abdominal',
    title: 'Vísceras Abdominales',
    subtitle: 'Digestivo, urinario y glándulas endocrinas',
    badge: 'Abdomen',
    color: '#d97706',
    mode: 'systems',
    structureIds: [
      'visceral.digestive_system',
      'visceral.urinary_system',
      'visceral.endocrine_glands',
      'lymphoid.secondary_lymphoid_organs',
    ],
    view: 'anterior',
  },
];

/** Exact Spanish translations for key systems, groups, and major structures */
export const EXACT_SPANISH_NAMES: Record<string, string> = {
  // Systems
  regions: 'Piel y Regiones Corporales',
  muscular: 'Sistema Muscular',
  skeletal: 'Sistema Esquelético',
  joints: 'Articulaciones y Ligamentos',
  cardiovascular: 'Sistema Circulatorio',
  visceral: 'Sistemas Viscerales',
  nervous: 'Sistema Nervioso y Sentidos',
  lymphoid: 'Sistema Linfático e Inmune',
  insertions: 'Inserciones Musculares',

  // Nervous
  'nervous.central_nervous_system': 'Sistema nervioso central',
  'nervous.peripheral_nervous_system': 'Sistema nervioso periférico',
  'nervous.sense_organs': 'Órganos de los sentidos',
  'nervous.brain': 'Encéfalo',
  'nervous.cerebrum': 'Cerebro',
  'nervous.cerebellum': 'Cerebelo',
  'nervous.brainstem': 'Tronco encefálico',
  'nervous.meninges': 'Meninges',
  'nervous.spinal_cord': 'Médula espinal',
  'nervous.cranial_nerves': 'Nervios craneales (pares craneales)',
  'nervous.spinal_nerves': 'Nervios espinales',
  'nervous.autonomic_division_of_peripheral_nervous_system': 'Sistema nervioso autónomo',
  'nervous.ganglia': 'Ganglios nerviosos',
  'nervous.roots_of_nerves': 'Raíces nerviosas',
  'nervous.eye': 'Ojo y globo ocular',
  'nervous.ear': 'Oído',

  // Cardiovascular
  'cardiovascular.arterial_system': 'Sistema arterial',
  'cardiovascular.venous_system': 'Sistema venoso',
  'cardiovascular.heart': 'Corazón',
  'cardiovascular.left_atrium': 'Aurícula izquierda',
  'cardiovascular.right_atrium': 'Aurícula derecha',
  'cardiovascular.left_ventricle': 'Ventrículo izquierdo',
  'cardiovascular.right_ventricle': 'Ventrículo derecho',
  'cardiovascular.valvular_complex_of_heart': 'Complejo valvular cardíaco',
  'cardiovascular.arteries_of_heart': 'Arterias coronarias del corazón',
  'cardiovascular.cardiac_veins': 'Venas cardíacas',
  'cardiovascular.pulmonary_arteries': 'Arterias pulmonares',
  'cardiovascular.pulmonary_veins': 'Venas pulmonares',
  'cardiovascular.systemic_arteries': 'Arterias sistémicas',
  'cardiovascular.systemic_veins': 'Venas sistémicas',

  // Visceral: Respiratory, Digestive, Urinary, Endocrine, Genital
  'visceral.respiratory_system': 'Sistema respiratorio',
  'visceral.lungs': 'Pulmones',
  'visceral.left_lung': 'Pulmón izquierdo',
  'visceral.right_lung': 'Pulmón derecho',
  'visceral.tracheobronchial_tree': 'Árbol traqueobronquial',
  'visceral.larynx': 'Laringe',
  'visceral.nose': 'Nariz y cavidad nasal',
  'visceral.thoracic_cavity': 'Cavidad torácica',
  'visceral.pleura': 'Pleura',
  'visceral.digestive_system': 'Sistema digestivo',
  'visceral.digestive_canal': 'Tubo digestivo',
  'visceral.oesophagus': 'Esófago',
  'visceral.stomach': 'Estómago',
  'visceral.small_intestine': 'Intestino delgado',
  'visceral.large_intestine': 'Intestino grueso',
  'visceral.liver': 'Hígado',
  'visceral.gallbladder': 'Vesícula biliar',
  'visceral.extrahepatic_bile_ducts': 'Vías biliares extrahepáticas',
  'visceral.pancreas': 'Páncreas',
  'visceral.mouth': 'Cavidad bucal',
  'visceral.pharynx': 'Faringe',
  'visceral.abdominopelvic_cavity': 'Cavidad abdominopélvica',
  'visceral.peritoneal_structures': 'Estructuras peritoneales',
  'visceral.urinary_system': 'Sistema urinario',
  'visceral.kidney_l': 'Riñón izquierdo',
  'visceral.kidney_r': 'Riñón derecho',
  'visceral.renal_pelvis_l': 'Pelvis renal izquierda',
  'visceral.renal_pelvis_r': 'Pelvis renal derecha',
  'visceral.ureter_l': 'Uréter izquierdo',
  'visceral.ureter_r': 'Uréter derecho',
  'visceral.urinary_bladder': 'Vejiga urinaria',
  'visceral.urethra': 'Uretra',
  'visceral.endocrine_glands': 'Glándulas endocrinas',
  'visceral.hypophysis': 'Hipófisis (pituitaria)',
  'visceral.pineal_gland': 'Glándula pineal',
  'visceral.thyroid_gland': 'Glándula tiroides',
  'visceral.parathyroid_glands': 'Glándulas paratiroides',
  'visceral.suprarenal_gland_l': 'Glándula suprarrenal izquierda',
  'visceral.suprarenal_gland_r': 'Glándula suprarrenal derecha',
  'visceral.genital_systems': 'Sistema reproductor',
  'visceral.male_genital_system': 'Sistema reproductor masculino',

  // Skeletal
  'skeletal.cranium': 'Cráneo',
  'skeletal.vertebral_column': 'Columna vertebral',
  'skeletal.thoracic_skeleton': 'Esqueleto torácico (caja torácica)',
  'skeletal.bones_of_upper_limb': 'Huesos del miembro superior',
  'skeletal.bones_of_lower_limb': 'Huesos del miembro inferior',
  'skeletal.teeth': 'Dientes',
  'skeletal.auditory_ossicles': 'Huesecillos del oído',
  'skeletal.laryngeal_cartilages': 'Cartílagos laríngeos',
  'skeletal.nasal_cartilages': 'Cartílagos nasales',
  'skeletal.extracranial_bones_of_head': 'Huesos extracraneales de la cabeza',

  // Muscular
  'muscular.cranial_part_of_muscular_system': 'Músculos de la cabeza',
  'muscular.cervical_part_of_muscular_system': 'Músculos del cuello',
  'muscular.thoracic_part_of_muscular_system': 'Músculos del tórax',
  'muscular.abdominal_part_of_muscular_system': 'Músculos del abdomen',
  'muscular.dorsal_part_of_muscular_system': 'Músculos del dorso',
  'muscular.pelvic_part_of_muscular_system': 'Músculos de la pelvis',
  'muscular.muscular_system_of_upper_limb': 'Músculos del miembro superior',
  'muscular.muscular_system_of_lower_limb': 'Músculos del miembro inferior',
  'muscular.fasciae': 'Fascias musculares',

  // Joints
  'joints.joints_of_skull': 'Articulaciones del cráneo',
  'joints.joints_of_vertebral_column': 'Articulaciones de la columna vertebral',
  'joints.thoracic_joints': 'Articulaciones del tórax',
  'joints.joints_of_upper_limb': 'Articulaciones del miembro superior',
  'joints.joints_of_lower_limb': 'Articulaciones del miembro inferior',
  'joints.laryngeal_joints': 'Articulaciones laríngeas',

  // Lymphoid
  'lymphoid.primary_lymphoid_organs': 'Órganos linfoides primarios',
  'lymphoid.secondary_lymphoid_organs': 'Órganos linfoides secundarios',
  'lymphoid.thymus': 'Timo',
  'lymphoid.spleen': 'Bazo',
  'lymphoid.lymph_nodes': 'Ganglios linfáticos',
  'lymphoid.pharyngeal_lymphoid_ring': 'Anillo linfático faríngeo',

  // Regions
  'regions.hairs': 'Cabello y vello facial',
  'regions.regions_of_head': 'Regiones de la cabeza',
  'regions.regions_of_neck': 'Regiones del cuello',
  'regions.regions_of_thorax': 'Regiones del tórax',
  'regions.regions_of_abdomen': 'Regiones del abdomen',
  'regions.regions_of_back': 'Regiones del dorso',
  'regions.regions_of_perineum': 'Regiones del periné',
  'regions.regions_of_upper_limb': 'Regiones del miembro superior',
  'regions.regions_of_lower_limb': 'Regiones del miembro inferior',
};

/** Spanish -> English anatomical query synonyms so Spanish searches find every English/Latin mesh */
export const SPANISH_SEARCH_SYNONYMS: Record<string, string[]> = {
  corazon: ['heart', 'cardiac', 'coronary', 'atrium', 'ventricle', 'pericard'],
  pulmon: ['lung', 'pulmo'],
  pulmones: ['lungs', 'pulmo'],
  cerebro: ['cerebrum', 'brain', 'encephalon'],
  encefalo: ['brain', 'cerebrum', 'cerebellum', 'brainstem'],
  cerebelo: ['cerebellum'],
  medula: ['spinal cord', 'medulla'],
  nervio: ['nerve', 'nervus'],
  nervios: ['nerves', 'nervi'],
  ciatico: ['sciatic'],
  vago: ['vagus'],
  trigemino: ['trigeminal'],
  optico: ['optic'],
  arteria: ['artery', 'arteria'],
  arterias: ['arteries', 'arteriae'],
  vena: ['vein', 'vena'],
  venas: ['veins', 'venae'],
  aorta: ['aorta'],
  cava: ['vena cava'],
  carotida: ['carotid'],
  yugular: ['jugular'],
  femoral: ['femoral'],
  coronaria: ['coronary', 'arteries of heart'],
  traquea: ['trachea', 'tracheobronchial'],
  bronquio: ['bronchus', 'bronchi', 'tracheobronchial'],
  bronquios: ['bronchi', 'tracheobronchial'],
  laringe: ['larynx'],
  faringe: ['pharynx'],
  diafragma: ['diaphragm'],
  estomago: ['stomach', 'gaster'],
  higado: ['liver', 'hepar'],
  pancreas: ['pancreas'],
  vesicula: ['gallbladder'],
  intestino: ['intestine', 'colon', 'duodenum', 'jejunum', 'ileum'],
  colon: ['colon', 'large intestine'],
  esofago: ['oesophagus', 'esophagus'],
  rinon: ['kidney', 'renal'],
  rinones: ['kidney', 'renal'],
  vejiga: ['urinary bladder', 'bladder'],
  ureter: ['ureter'],
  bazo: ['spleen', 'splenic'],
  timo: ['thymus'],
  tiroides: ['thyroid'],
  hipofisis: ['hypophysis', 'pituitary'],
  pituitaria: ['hypophysis'],
  suprarrenal: ['suprarenal', 'adrenal'],
  craneo: ['cranium', 'skull'],
  columna: ['vertebral column', 'vertebra'],
  vertebra: ['vertebra'],
  costilla: ['rib', 'costa'],
  costillas: ['ribs', 'thoracic skeleton'],
  esternon: ['sternum'],
  clavicula: ['clavicle'],
  escapula: ['scapula'],
  omplato: ['scapula'],
  humero: ['humerus'],
  radio: ['radius'],
  cubito: ['ulna'],
  femur: ['femur'],
  tibia: ['tibia'],
  perone: ['fibula'],
  rotula: ['patella'],
  pelvis: ['pelvis', 'hip bone', 'ilium', 'sacrum'],
  sacro: ['sacrum'],
  mandibula: ['mandible'],
  maxilar: ['maxilla'],
  musculo: ['muscle', 'musculus'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  deltoides: ['deltoid'],
  pectoral: ['pectoralis'],
  cuadriceps: ['quadriceps', 'rectus femoris', 'vastus'],
  gluteo: ['gluteus'],
  trapecio: ['trapezius'],
  dorsal: ['latissimus', 'dorsal'],
  abdominal: ['rectus abdominis', 'oblique', 'abdominal'],
  gemelo: ['gastrocnemius'],
  ojo: ['eye', 'eyeball', 'ocular'],
  oido: ['ear', 'cochlea', 'tympanic'],
  diente: ['tooth', 'teeth', 'incisor', 'molar'],
  dientes: ['teeth'],
  lengua: ['tongue'],
  ganglio: ['lymph node', 'ganglion'],
  ganglios: ['lymph nodes', 'ganglia'],
  ligamento: ['ligament'],
  articulacion: ['joint', 'junctura'],
  rodilla: ['knee', 'patella', 'meniscus'],
  hombro: ['shoulder', 'glenohumeral', 'clavicle'],
  cadera: ['hip'],
  mano: ['hand', 'carpal', 'metacarpal', 'phalanx'],
  pie: ['foot', 'tarsal', 'metatarsal', 'calcaneus'],
  piel: ['skin', 'regions'],
  auricula: ['atrium'],
  ventriculo: ['ventricle'],
  valvula: ['valve', 'valvular'],
  meninges: ['meninges', 'dura mater', 'pia mater', 'arachnoid'],
  hipocampo: ['hippocampus'],
  talamo: ['thalamus'],
  amigdala: ['amygdala', 'tonsil'],
};

export function formatSpanishLabel(
  id: string,
  fallbackEn: string,
  side?: string,
): string {
  const base = EXACT_SPANISH_NAMES[id] ?? fallbackEn;
  if (
    side === 'left' &&
    !/izquierd|izq\.|\bleft\b/i.test(base)
  ) {
    return `${base} (Izq.)`;
  }
  if (
    side === 'right' &&
    !/derech|der\.|\bright\b/i.test(base)
  ) {
    return `${base} (Der.)`;
  }
  return base;
}

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function expandSpanishQuery(rawQuery: string): string[] {
  const norm = normalizeQuery(rawQuery);
  if (!norm) return [];
  const queries = new Set<string>([rawQuery.trim(), norm]);

  // Check whole query or individual tokens against synonyms
  if (SPANISH_SEARCH_SYNONYMS[norm]) {
    for (const s of SPANISH_SEARCH_SYNONYMS[norm]) queries.add(s);
  }
  for (const token of norm.split(/\s+/)) {
    if (SPANISH_SEARCH_SYNONYMS[token]) {
      for (const s of SPANISH_SEARCH_SYNONYMS[token]) queries.add(s);
    }
  }
  return Array.from(queries);
}

/** Rich clinical notes keyed by structure ID or system ID */
export const CLINICAL_NOTES: Record<string, ClinicalNote> = {
  'cardiovascular.heart': {
    summary:
      'Órgano muscular hueco de cuatro cavidades situado en el mediastino medio, envuelto por el pericardio y orientado oblicuamente hacia la izquierda.',
    function:
      'Impulsa ~5 litros de sangre por minuto en reposo a través de dos circuitos en serie: la circulación pulmonar (lado derecho) y la circulación sistémica (lado izquierdo).',
    clinical:
      'Irrigado por las arterias coronarias derecha e izquierda, que nacen de los senos aórticos. Su actividad eléctrica se origina en el nodo sinoauricular.',
  },
  'nervous.brain': {
    summary:
      'Centro integrador del sistema nervioso central alojado en la cavidad craneal, compuesto por cerebro (telencéfalo y diencéfalo), cerebelo y tronco encefálico.',
    function:
      'Procesa información sensorial, coordina la motricidad voluntaria e involuntaria, sostiene el lenguaje, la memoria, la conciencia y la homeostasis autonómica.',
    clinical:
      'Consume ~20% del oxígeno corporal total y recibe irrigación dual mediante el polígono de Willis (arterias carótidas internas y sistema vertebrobasilar).',
  },
  'nervous.spinal_cord': {
    summary:
      'Cordón nervioso cilíndrico que desciende desde el bulbo raquídeo hasta el cono medular (L1–L2) protegido por el conducto vertebral y las meninges.',
    function:
      'Conduce vías sensitivas ascendentes y motoras descendentes, además de integrar reflejos segmentarios a través de 31 pares de nervios espinales.',
    clinical:
      'Su sustancia gris central en forma de H contiene astas anteriores motoras y posteriores sensitivas, rodeadas por cordones de sustancia blanca mielinizada.',
  },
  'nervous.cranial_nerves': {
    summary:
      'Doce pares de nervios (I–XII) que emergen directamente del encéfalo y el tronco encefálico para inervar cabeza, cuello y vísceras toracoabdominales.',
    function:
      'Abarcan funciones sensoriales especiales (olfato, visión, audición, equilibrio, gusto), motoras oculares y faciales, y control parasimpático (nervio vago X).',
    clinical:
      'La exploración sistemática de los 12 pares craneales permite localizar con precisión lesiones del tronco encefálico o de la base del cráneo.',
  },
  'visceral.respiratory_system': {
    summary:
      'Conjunto de vías aéreas de conducción (nariz, faringe, laringe, tráquea, bronquios) y superficie respiratoria pulmonar.',
    function:
      'Ventila el espacio alveolar para oxigenar la sangre venosa y eliminar dióxido de carbono, manteniendo el equilibrio ácido-base sanguíneo.',
    clinical:
      'El pulmón derecho presenta tres lóbulos y el izquierdo dos lóbulos junto con la escotadura cardíaca.',
  },
  'visceral.lungs': {
    summary:
      'Órganos pares esponjosos que ocupan las cavidades pleurales a ambos lados del mediastino, rodeados por la pleura visceral y parietal.',
    function:
      'Albergan ~300 millones de alvéolos que ofrecen una superficie de intercambio gaseoso cercana a 70 m².',
    clinical:
      'Cada pulmón recibe circulación funcional (arterias y venas pulmonares) y circulación nutricia (arterias bronquiales).',
  },
  'visceral.tracheobronchial_tree': {
    summary:
      'Conducto fibrocartilaginoso que nace en la laringe (C6), se bifurca en la carina (T4–T5) y se ramifica dicotómicamente hasta los bronquiolos terminales.',
    function:
      'Mantiene permeable el paso de aire mediante anillos cartilaginosos en C, calentando, humidificando y filtrando el aire inspirado.',
    clinical:
      'El bronquio principal derecho es más ancho, corto y vertical que el izquierdo, lo que lo hace más propenso a la aspiración de cuerpos extraños.',
  },
  'visceral.liver': {
    summary:
      'Glándula anexa más voluminosa del organismo (~1.5 kg), ubicada en el hipocondrio derecho bajo el diafragma y dividida en 8 segmentos funcionales.',
    function:
      'Sintetiza bilis y proteínas plasmáticas, regula la glucemia, metaboliza lípidos y fármacos, y detoxifica la sangre procedente de la vena porta.',
    clinical:
      'Recibe doble aporte sanguíneo: ~75% a través de la vena porta hepática y ~25% oxigenado por la arteria hepática propia.',
  },
  'visceral.stomach': {
    summary:
      'Dilatación muscular en forma de J del tubo digestivo entre el esófago y el duodeno, con cardias, fondo, cuerpo y antro pilórico.',
    function:
      'Mezcla el bolo alimenticio con ácido clorhídrico y pepsina para formar el quimo y regular su vaciamiento hacia el intestino delgado.',
    clinical:
      'Su irrigación proviene de las ramas del tronco celíaco formando arcadas a lo largo de las curvaturas menor y mayor.',
  },
  'visceral.kidney_l': {
    summary:
      'Órgano retroperitoneal par con forma de haba ubicado en la fosa lumbar; el riñón izquierdo suele situarse ligeramente más alto que el derecho.',
    function:
      'Filtra ~180 litros de plasma diarios mediante ~1 millón de nefronas, regula el volumen extracelular, electrolitos, pH y secreta eritropoyetina y renina.',
    clinical:
      'El hilio renal da paso a la vena renal (anterior), arteria renal (intermedia) y pelvis renal (posterior).',
  },
  'visceral.kidney_r': {
    summary:
      'Órgano retroperitoneal par ubicado bajo el lóbulo hepático derecho, ligeramente descendido respecto al riñón izquierdo.',
    function:
      'Mantiene la homeostasis hidroelectrolítica y ácido-base, elimina metabolitos nitrogenados y regula la presión arterial mediante el eje renina-angiotensina.',
    clinical:
      'Protegido posteriormente por las costillas XI y XII y envuelto por la cápsula adiposa perirrenal.',
  },
  'skeletal.cranium': {
    summary:
      'Estructura ósea compuesta por el neurocráneo (bóveda y base) que protege el encéfalo y el viscerocráneo que conforma el esqueleto facial.',
    function:
      'Resguarda el sistema nervioso central y los órganos de los sentidos, además de proporcionar puntos de anclaje a la musculatura masticatoria y facial.',
    clinical:
      'Sus huesos se articulan mediante suturas fibrosas inmóviles, excepto la articulación temporomandibular (ATM).',
  },
  'skeletal.vertebral_column': {
    summary:
      'Eje osteoarticular flexible formado por vértebras cervicales (7), torácicas (12), lumbares (5), sacro y cóccix.',
    function:
      'Transmite el peso axial hacia la pelvis, permite movilidad tridimensional del tronco y protege la médula espinal dentro del canal vertebral.',
    clinical:
      'Presenta cuatro curvaturas fisiológicas sagitales (lordosis cervical y lumbar; cifosis torácica y sacra) que amortiguan las cargas axiales.',
  },
  // System-level fallbacks
  nervous: {
    summary:
      'Sistema de integración y control formado por el sistema nervioso central (encéfalo y médula espinal), el periférico y los órganos sensoriales.',
    function:
      'Recibe estímulos del medio interno y externo, procesa respuestas motoras, cognitivas y autonómicas en milisegundos.',
    clinical:
      'Organizado funcionalmente en división somática (voluntaria) y división autónoma (simpática y parasimpática).',
  },
  cardiovascular: {
    summary:
      'Sistema cerrado de transporte sanguíneo integrado por el corazón, arterias, arteriolas, capilares y venas.',
    function:
      'Distribuye oxígeno, nutrientes, hormonas y células inmunes a todos los tejidos mientras retira CO₂ y desechos metabólicos.',
    clinical:
      'La circulación pulmonar oxigena la sangre en los alvéolos; la circulación sistémica perfunde cada órgano desde el ventrículo izquierdo.',
  },
  skeletal: {
    summary:
      'Estructura dinámica compuesta por huesos, cartílagos y médula ósea que conforma el armazón axial y apendicular.',
    function:
      'Brinda soporte mecánico, palancas para la contracción muscular, protección visceral, hematopoyesis y reserva de calcio y fósforo.',
    clinical:
      'El tejido óseo se remodela continuamente mediante el equilibrio entre osteoblastos y osteoclastos.',
  },
  muscular: {
    summary:
      'Tejido contráctil estriado esquelético organizado en compartimentos fasciales, tendones y aponeurosis.',
    function:
      'Transforma energía química (ATP) en fuerza mecánica para la locomoción, estabilidad postural, ventilación pulmonar y termogénesis.',
    clinical:
      'Cada músculo actúa en coordinación agonista-antagonista inervado por motoneuronas alfa desde la médula espinal o el tronco encefálico.',
  },
  joints: {
    summary:
      'Complejos articulares que conectan los elementos óseos del esqueleto mediante cartílago articular, cápsulas y ligamentos.',
    function:
      'Combinan estabilidad mecánica y amplitud de movimiento, distribuyendo cargas y absorbiendo impactos.',
    clinical:
      'Las articulaciones sinoviales contienen líquido sinovial que lubrica y nutre el cartílago hialino.',
  },
  visceral: {
    summary:
      'Órganos internos de las cavidades torácica, abdominal y pélvica encargados de las funciones vitales vegetativas.',
    function:
      'Agrupa los sistemas respiratorio, digestivo, urinario, endocrino y reproductor en estrecha relación topográfica.',
    clinical:
      'Las membranas serosas (pleura, pericardio y peritoneo) permiten el deslizamiento sin fricción de las vísceras.',
  },
  lymphoid: {
    summary:
      'Red inmunológica integrada por órganos linfoides primarios (timo, médula ósea) y secundarios (bazo, ganglios linfáticos).',
    function:
      'Drena el exceso de líquido intersticial, transporta lípidos absorbidos y coordina la vigilancia inmunológica adaptativa.',
    clinical:
      'Las estaciones ganglionares regionales filtran la linfa antes de su retorno venoso por el conducto torácico.',
  },
  regions: {
    summary:
      'Anatomía de superficie y regiones topográficas externas del cuerpo humano.',
    function:
      'Constituye la barrera tegumentaria protectora y sirve como referencia clínica externa para la exploración física y la proyección visceral.',
    clinical:
      'Puedes ocultar esta capa o activar el modo Rayos X para observar las estructuras profundas a través del contorno corporal.',
  },
  insertions: {
    summary:
      'Áreas óseas de origen e inserción de tendones y vientres musculares sobre el esqueleto.',
    function:
      'Permite estudiar con precisión biomecánica las líneas de tracción y los brazos de palanca de cada grupo muscular.',
    clinical:
      'Capa especializada ideal para traumatología, kinesiología y anatomía funcional avanzada.',
  },
};

export function getClinicalNote(id: string, systemId: string, ancestorIds: string[]): ClinicalNote {
  if (CLINICAL_NOTES[id]) return CLINICAL_NOTES[id];
  for (const anc of ancestorIds) {
    if (CLINICAL_NOTES[anc]) return CLINICAL_NOTES[anc];
  }
  return (
    CLINICAL_NOTES[systemId] ?? {
      summary: 'Estructura anatómica del cuerpo humano perteneciente al atlas tridimensional interactivo.',
      function: 'Forma parte de la arquitectura funcional integrada del organismo.',
      clinical: 'Utiliza los controles de Rayos X, Aislamiento y Vistas Estándar para analizar sus relaciones topográficas.',
    }
  );
}

/** Map a raw structure (id + manifest system + optional ancestors) to our UI medical system IDs */
export function resolveUiSystemId(
  structureId: string,
  manifestSystem: string,
  ancestorIds?: string[],
): string {
  if (manifestSystem !== 'visceral') return manifestSystem;
  const allIds = ancestorIds ? [structureId, ...ancestorIds] : [structureId];
  if (allIds.some((id) => id === 'visceral.respiratory_system' || id === 'visceral.thoracic_cavity')) {
    return 'respiratory';
  }
  if (allIds.some((id) => id === 'visceral.digestive_system' || id === 'visceral.abdominopelvic_cavity')) {
    return 'digestive';
  }
  if (allIds.some((id) => id === 'visceral.urinary_system')) {
    return 'urinary';
  }
  if (allIds.some((id) => id === 'visceral.endocrine_glands')) {
    return 'endocrine';
  }
  if (allIds.some((id) => id === 'visceral.genital_systems' || id === 'visceral.male_genital_system')) {
    return 'reproductive';
  }
  return 'digestive';
}

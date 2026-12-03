import { EXTRA_PATHOLOGIES } from './extraPathologies';
import { BODY_PROFILE_PATHOLOGIES } from './bodyProfilePathologies';

export type PathologyDiagramKind =
  | 'coronary-infarct'
  | 'aortic-aneurysm'
  | 'pulmonary-embolism'
  | 'ischemic-stroke'
  | 'alzheimer'
  | 'disc-hernia'
  | 'copd-emphysema'
  | 'asthma'
  | 'pneumonia'
  | 'cirrhosis'
  | 'peptic-ulcer'
  | 'gallstones'
  | 'kidney-stones'
  | 'osteoporosis'
  | 'osteoarthritis'
  | 'muscle-tear'
  | 'thyroid-goiter'
  | 'lymphoma';

export interface PathologyEntry {
  id: string;
  systemId: string;
  /** Optional recommended body profile ('female' | 'child') auto-applied when opening this pathology */
  recommendedBodyProfile?: 'male' | 'female' | 'child';
  name: string;
  icd11: string;
  severity: 'Aguda' | 'Crónica' | 'Degenerativa' | 'Mecánica';
  diagramKind: PathologyDiagramKind;
  /** Primary 3D structure to highlight & focus */
  focusId: string;
  /** Context 3D structures loaded onto the scene so anatomical relationships are clear */
  sceneIds: string[];
  /** Optional surroundings X-Ray transparency (0..0.9) */
  xrayTransparency: number;
  view?: 'anterior' | 'posterior' | 'left' | 'right' | 'superior';
  tagline: string;
  /** How the organ visibly changes (macroscopic & microscopic signs) */
  visualChanges: string[];
  healthyVsDiseased: {
    healthyLabel: string;
    diseasedLabel: string;
    healthyCaption: string;
    diseasedCaption: string;
  };
  symptoms: string[];
  imagingAppearance: string;
  affectedStructures: { id: string; label: string }[];
}

export const PATHOLOGIES: PathologyEntry[] = [
  // === SISTEMA NERVIOSO ===
  {
    id: 'ischemic-stroke',
    systemId: 'nervous',
    name: 'ACV Isquémico (Ictus)',
    icd11: '8B11',
    severity: 'Aguda',
    diagramKind: 'ischemic-stroke',
    focusId: 'cardiovascular.cerebral_arterial_circle',
    sceneIds: ['nervous.brain', 'cardiovascular.cerebral_arterial_circle', 'skeletal.cranium'],
    xrayTransparency: 0.78,
    view: 'anterior',
    tagline: 'Oclusión súbita de una arteria cerebral con necrosis del parénquima cortical.',
    visualChanges: [
      'Trombo o émbolo bloqueando el flujo en la arteria cerebral media (segmento M1/M2).',
      'Zona de núcleo isquémico pálido y edematoso rodeada por penumbra hipoperfundida.',
      'Borramiento de surcos corticales y pérdida de diferenciación sustancia gris-blanca.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Perfusión cerebral normal',
      diseasedLabel: 'Oclusión arterial + núcleo isquémico',
      healthyCaption: 'Ramas del polígono de Willis permeables con oxigenación cortical homogénea.',
      diseasedCaption: 'El coágulo detiene el flujo; el tejido distal entra en isquemia y edema citotóxico.',
    },
    symptoms: ['Hemiparesia súbita', 'Afasia / disartria', 'Asimetría facial', 'Pérdida visual aguda'],
    imagingAppearance:
      'En TC sin contraste: hipodensidad del territorio vascular afectado y signo de la arteria cerebral media hiperdensa. En RM-DWI: restricción brillante precoz de la difusión.',
    affectedStructures: [
      { id: 'cardiovascular.cerebral_arterial_circle', label: 'Polígono de Willis' },
      { id: 'cardiovascular.middle_cerebral_artery_m1_segment_l', label: 'Arteria cerebral media izq.' },
      { id: 'nervous.cerebrum', label: 'Hemisferios cerebrales' },
    ],
  },
  {
    id: 'alzheimer',
    systemId: 'nervous',
    name: 'Enfermedad de Alzheimer',
    icd11: '8A20',
    severity: 'Degenerativa',
    diagramKind: 'alzheimer',
    focusId: 'nervous.hippocampus_l',
    sceneIds: ['nervous.brain', 'nervous.hippocampus_l', 'nervous.hippocampus_r'],
    xrayTransparency: 0.82,
    view: 'left',
    tagline: 'Atrofia progresiva del hipocampo y corteza cerebral por placas amiloides y ovillos tau.',
    visualChanges: [
      'Adelgazamiento marcado de las circunvoluciones (giros) y ensanchamiento profundo de los surcos.',
      'Atrofia severa bilateral del hipocampo y del lóbulo temporal medial.',
      'Dilatación compensatoria de los ventrículos laterales (hidrocefalia ex vacuo).',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Corteza e hipocampo sanos',
      diseasedLabel: 'Atrofia cortical y dilatación ventricular',
      healthyCaption: 'Giros plenos, surcos estrechos e hipocampo bien preservado.',
      diseasedCaption: 'Pérdida neuronal extensa, surcos ensanchados y depósitos extracelulares de β-amiloide.',
    },
    symptoms: ['Amnesia episódica', 'Desorientación espacial', 'Anomia progresiva', 'Pérdida ejecutiva'],
    imagingAppearance:
      'En RM cerebral coronal: reducción volumétrica hipocampal (escala MTA grado 3–4), ensanchamiento de las astas temporales y atrofia parietotemporal.',
    affectedStructures: [
      { id: 'nervous.hippocampus_l', label: 'Hipocampo izquierdo' },
      { id: 'nervous.hippocampus_r', label: 'Hipocampo derecho' },
      { id: 'nervous.cerebrum', label: 'Corteza cerebral' },
    ],
  },
  {
    id: 'disc-hernia',
    systemId: 'nervous',
    name: 'Hernia Discal Lumbar y Ciática',
    icd11: 'FA80',
    severity: 'Mecánica',
    diagramKind: 'disc-hernia',
    focusId: 'joints.intervertebral_disc_l4_l5',
    sceneIds: [
      'skeletal.lumbar_vertebrae',
      'joints.intervertebral_disc_l4_l5',
      'nervous.spinal_cord',
      'nervous.sciatic_nerve_l',
      'nervous.sciatic_nerve_r',
    ],
    xrayTransparency: 0.72,
    view: 'posterior',
    tagline: 'Protrusión del núcleo pulposo L4–L5 que comprime la raíz nerviosa del nervio ciático.',
    visualChanges: [
      'Fisura radial en el anillo fibroso posterior del disco intervertebral.',
      'Extrusión posterolateral del núcleo pulposo hacia el canal raquídeo o agujero de conjunción.',
      'Compresión mecánica e inflamación perineural de la raíz nerviosa emergente.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Disco intervertebral íntegro',
      diseasedLabel: 'Protrusión discal comprimiendo la raíz',
      healthyCaption: 'Núcleo pulposo centrado dentro del anillo fibroso; raíces nerviosas libres.',
      diseasedCaption: 'El material discal hernia hacia atrás y pinza la raíz nerviosa generando dolor irradiado.',
    },
    symptoms: ['Lumbalgia intensa', 'Dolor irradiado por glúteo y pierna', 'Parestesias', 'Signo de Lasègue +'],
    imagingAppearance:
      'En RM lumbar T2 sagital y axial: deshidratación discal oscura ("disco negro") con protrusión focal obliterando el receso lateral y desplazando la raíz.',
    affectedStructures: [
      { id: 'joints.intervertebral_disc_l4_l5', label: 'Disco intervertebral L4–L5' },
      { id: 'nervous.sciatic_nerve_l', label: 'Nervio ciático izquierdo' },
      { id: 'skeletal.lumbar_vertebrae', label: 'Vértebras lumbares' },
    ],
  },

  // === SISTEMA CIRCULATORIO ===
  {
    id: 'coronary-infarct',
    systemId: 'cardiovascular',
    name: 'Infarto Agudo de Miocardio',
    icd11: 'BA41',
    severity: 'Aguda',
    diagramKind: 'coronary-infarct',
    focusId: 'cardiovascular.left_coronary_artery',
    sceneIds: ['cardiovascular.heart', 'cardiovascular.arteries_of_heart', 'cardiovascular.cardiac_veins'],
    xrayTransparency: 0.74,
    view: 'anterior',
    tagline: 'Ruptura de placa ateromatosa coronaria con trombo oclusivo y necrosis miocárdica.',
    visualChanges: [
      'Placa lipídica fibrosa que estrecha >70% de la luz de la arteria coronaria izquierda.',
      'Fisura endotelial con formación aguda de trombo plaquetario rojo que obstruye por completo el vaso.',
      'Parche miocárdico distal pálido/violáceo con pérdida de contractilidad (acinesia).',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Arteria coronaria permeable',
      diseasedLabel: 'Placa ateromatosa + trombo oclusivo',
      healthyCaption: 'Endotelio liso y luz amplia que irriga el ventrículo izquierdo sin resistencia.',
      diseasedCaption: 'La ruptura de la placa desencadena un trombo que necrosa el miocardio distal.',
    },
    symptoms: ['Dolor torácico opresivo', 'Irradiación a brazo/mandíbula', 'Diaforesis fría', 'Disnea'],
    imagingAppearance:
      'En coronariografía: interrupción abrupta ("amputación") del contraste en la descendente anterior. En RM cardíaca: realce tardío transmural con gadolinio.',
    affectedStructures: [
      { id: 'cardiovascular.left_coronary_artery', label: 'Arteria coronaria izquierda' },
      { id: 'cardiovascular.left_ventricle', label: 'Ventrículo izquierdo' },
      { id: 'cardiovascular.heart', label: 'Corazón completo' },
    ],
  },
  {
    id: 'aortic-aneurysm',
    systemId: 'cardiovascular',
    name: 'Aneurisma de Aorta Abdominal',
    icd11: 'BD50',
    severity: 'Crónica',
    diagramKind: 'aortic-aneurysm',
    focusId: 'cardiovascular.abdominal_aorta',
    sceneIds: ['cardiovascular.aorta', 'cardiovascular.abdominal_aorta', 'visceral.kidney_l', 'visceral.kidney_r'],
    xrayTransparency: 0.75,
    view: 'anterior',
    tagline: 'Dilatación fusiforme debilitada (>3 cm) de la pared aórtica infrarrenal con riesgo de rotura.',
    visualChanges: [
      'Pérdida de fibras elásticas en la túnica media que adelgaza la pared arterial.',
      'Abombamiento fusiforme o sacular por debajo de las arterias renales.',
      'Trombo mural laminar adherido al interior de la dilatación.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Calibre aórtico normal (~2 cm)',
      diseasedLabel: 'Dilatación aneurismática + trombo mural',
      healthyCaption: 'Pared elástica paralela con flujo laminar continuo.',
      diseasedCaption: 'Pared distendida y frágil con flujo turbulento y riesgo hemorrágico retroperitoneal.',
    },
    symptoms: ['Asintomático hasta crecer', 'Masa abdominal pulsátil', 'Dolor lumbar/abdominal súbito si se fisura'],
    imagingAppearance:
      'En Angio-TC abdominal: dilatación aórtica >5,5 cm con calcificaciones en cáscara de huevo en la pared y trombo mural hipodenso.',
    affectedStructures: [
      { id: 'cardiovascular.abdominal_aorta', label: 'Aorta abdominal' },
      { id: 'cardiovascular.aorta', label: 'Aorta completa' },
    ],
  },
  {
    id: 'pulmonary-embolism',
    systemId: 'cardiovascular',
    name: 'Tromboembolismo Pulmonar (TEP)',
    icd11: 'BB00',
    severity: 'Aguda',
    diagramKind: 'pulmonary-embolism',
    focusId: 'cardiovascular.pulmonary_arteries',
    sceneIds: ['cardiovascular.heart', 'cardiovascular.pulmonary_arteries', 'visceral.lungs'],
    xrayTransparency: 0.78,
    view: 'anterior',
    tagline: 'Émbolo venoso enclavado en la bifurcación de las arterias pulmonares.',
    visualChanges: [
      'Trombo "en silla de montar" impactado en la bifurcación del tronco arterial pulmonar.',
      'Sobrecarga aguda de presión y dilatación del ventrículo derecho.',
      'Zonas pulmonares ventiladas pero sin perfusión (espacio muerto alveolar).',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Árbol arterial pulmonar libre',
      diseasedLabel: 'Émbolo en silla de montar obstructivo',
      healthyCaption: 'Sangre venosa fluye sin obstrucción hacia los capilares alveolares.',
      diseasedCaption: 'Bloqueo súbito de la perfusión pulmonar con hipoxemia y sobrecarga ventricular derecha.',
    },
    symptoms: ['Disnea brusca', 'Dolor torácico pleurítico', 'Taquicardia', 'Hipoxemia aguda'],
    imagingAppearance:
      'En Angio-TC torácico: defectos de repleción intraluminales oscuros dentro de las arterias pulmonares opacificadas por contraste.',
    affectedStructures: [
      { id: 'cardiovascular.pulmonary_arteries', label: 'Arterias pulmonares' },
      { id: 'cardiovascular.right_ventricle', label: 'Ventrículo derecho' },
      { id: 'visceral.lungs', label: 'Pulmones' },
    ],
  },

  // === SISTEMA RESPIRATORIO ===
  {
    id: 'copd-emphysema',
    systemId: 'respiratory',
    name: 'EPOC y Enfisema Pulmonar',
    icd11: 'CA22',
    severity: 'Crónica',
    diagramKind: 'copd-emphysema',
    focusId: 'visceral.lungs',
    sceneIds: ['visceral.respiratory_system', 'skeletal.thoracic_skeleton'],
    xrayTransparency: 0.8,
    view: 'anterior',
    tagline: 'Destrucción irreversible de tabiques alveolares con atrapamiento aéreo y bullas.',
    visualChanges: [
      'Fusión de múltiples alvéolos en grandes sacos aéreos ineficientes (bullas enfisematosas).',
      'Pérdida drástica de superficie capilar de intercambio gaseoso.',
      'Pulmones hiperinsuflados con aplanamiento del diafragma y tórax en tonel.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Racimo alveolar intacto',
      diseasedLabel: 'Destrucción septal y bullas aéreas',
      healthyCaption: 'Decenas de alvéolos elásticos rodeados de una red capilar densa.',
      diseasedCaption: 'Paredes alveolares rotas que atrapan aire residual e impiden vaciar el CO₂.',
    },
    symptoms: ['Disnea progresiva de esfuerzo', 'Tos crónica productiva', 'Espiración prolongada', 'Sibilancias'],
    imagingAppearance:
      'En TC torácico de alta resolución: áreas hipoatenuadas negras sin pared visible (enfisema centrolobulillar) e hiperinsuflación pulmonar.',
    affectedStructures: [
      { id: 'visceral.lungs', label: 'Pulmones' },
      { id: 'visceral.tracheobronchial_tree', label: 'Árbol traqueobronquial' },
    ],
  },
  {
    id: 'asthma',
    systemId: 'respiratory',
    name: 'Asma Bronquial',
    icd11: 'CA23',
    severity: 'Crónica',
    diagramKind: 'asthma',
    focusId: 'visceral.tracheobronchial_tree',
    sceneIds: ['visceral.respiratory_system'],
    xrayTransparency: 0.78,
    view: 'anterior',
    tagline: 'Inflamación crónica de los bronquios con broncoespasmo e hipersecreción mucosa.',
    visualChanges: [
      'Contracción del músculo liso bronquial que reduce drásticamente el calibre de la vía aérea.',
      'Edema e infiltrado eosinofílico engrosando la mucosa bronquial.',
      'Tapones de moco espeso obstruyendo bronquiolos pequeños.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Bronquio relajado y permeable',
      diseasedLabel: 'Broncoconstricción + edema + moco',
      healthyCaption: 'Músculo liso relajado y mucosa fina con paso de aire libre.',
      diseasedCaption: 'Luz estrechada en estrella por espasmo muscular, inflamación y tapón mucoso.',
    },
    symptoms: ['Sibilancias espiratorias', 'Opresión torácica', 'Tos nocturna', 'Falta de aire episódica'],
    imagingAppearance:
      'En TC espiratorio: engrosamiento de paredes bronquiales y áreas parcheadas de atrapamiento aéreo en mosaico.',
    affectedStructures: [
      { id: 'visceral.tracheobronchial_tree', label: 'Árbol traqueobronquial' },
      { id: 'visceral.bronchi', label: 'Bronquios' },
    ],
  },
  {
    id: 'pneumonia',
    systemId: 'respiratory',
    name: 'Neumonía Bacteriana Lobar',
    icd11: 'CA40',
    severity: 'Aguda',
    diagramKind: 'pneumonia',
    focusId: 'visceral.right_lung',
    sceneIds: ['visceral.respiratory_system', 'skeletal.thoracic_skeleton'],
    xrayTransparency: 0.8,
    view: 'anterior',
    tagline: 'Infección del parénquima pulmonar con llenado de los alvéolos por exudado purulento.',
    visualChanges: [
      'Espacios alveolares ocupados por líquido inflamatorio, neutrófilos y fibrina (consolidación).',
      'El lóbulo afectado adquiere consistencia firme y coloración rojo-grisácea ("hepatización").',
      'Bloqueo local de la difusión de oxígeno hacia los capilares pulmonares.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Alvéolos llenos de aire',
      diseasedLabel: 'Consolidación por exudado inflamatorio',
      healthyCaption: 'Cavidades aéreas limpias permitiendo hematosis instantánea.',
      diseasedCaption: 'Alvéolos inundados de exudado y neutrófilos que impiden la ventilación.',
    },
    symptoms: ['Fiebre alta y escalofríos', 'Tos con expectoración purulenta', 'Dolor pleurítico', 'Crepitantes'],
    imagingAppearance:
      'En radiografía de tórax: opacidad blanca homogénea delimitada por la cisura lobar con signo del broncograma aéreo.',
    affectedStructures: [
      { id: 'visceral.right_lung', label: 'Pulmón derecho' },
      { id: 'visceral.left_lung', label: 'Pulmón izquierdo' },
    ],
  },

  // === SISTEMA DIGESTIVO ===
  {
    id: 'cirrhosis',
    systemId: 'digestive',
    name: 'Cirrosis Hepática',
    icd11: 'DB93',
    severity: 'Crónica',
    diagramKind: 'cirrhosis',
    focusId: 'visceral.liver',
    sceneIds: ['visceral.digestive_system'],
    xrayTransparency: 0.76,
    view: 'anterior',
    tagline: 'Sustitución del parénquima hepático por bandas de fibrosis y nódulos de regeneración.',
    visualChanges: [
      'Superficie hepática normalmente lisa pasa a ser irregular, dura y multinodular.',
      'Puentes fibrosos de colágeno distorsionan los lobulillos y comprimen sinusoides.',
      'Aumento de la resistencia vascular portal (hipertensión portal) y esplenomegalia secundaria.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Parénquima hepático liso y homogéneo',
      diseasedLabel: 'Superficie nodular y bandas fibrosas',
      healthyCaption: 'Tejido pardo-rojizo suave con arquitectura lobulillar ordenada.',
      diseasedCaption: 'Cicatrización difusa micronodular/macronodular que reduce la función metabólica.',
    },
    symptoms: ['Ictericia', 'Ascitis abdominal', 'Arañas vasculares', 'Fatiga y coagulopatía'],
    imagingAppearance:
      'En ecografía y TC: bordes hepáticos festoneados/nodulares, hipertrofia del lóbulo caudado, esplenomegalia y líquido ascítico perihepático.',
    affectedStructures: [
      { id: 'visceral.liver', label: 'Hígado' },
      { id: 'visceral.gallbladder', label: 'Vesícula biliar' },
    ],
  },
  {
    id: 'peptic-ulcer',
    systemId: 'digestive',
    name: 'Úlcera Péptica Gástrica',
    icd11: 'DA60',
    severity: 'Crónica',
    diagramKind: 'peptic-ulcer',
    focusId: 'visceral.stomach',
    sceneIds: ['visceral.digestive_system'],
    xrayTransparency: 0.76,
    view: 'anterior',
    tagline: 'Defecto excavado de la mucosa gástrica que penetra la submucosa por acción ácido-péptica.',
    visualChanges: [
      'Pérdida de la barrera mucosa protectora (frecuentemente por H. pylori o AINEs).',
      'Cráter redondeado en sacabocados con base cubierta de fibrina blanquecina y bordes eritematosos.',
      'Riesgo de erosión de vasos submucosos (hemorragia) o perforación parietal.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Mucosa gástrica íntegra',
      diseasedLabel: 'Cráter ulceroso penetrante en pared',
      healthyCaption: 'Pliegues gástricos protegidos por capa continua de moco y bicarbonato.',
      diseasedCaption: 'Excavación profunda que atraviesa la muscular de la mucosa con inflamación.',
    },
    symptoms: ['Dolor epigástrico urente', 'Dispepsia postprandial', 'Náuseas', 'Melena si sangra'],
    imagingAppearance:
      'En endoscopia digestiva alta: lesión excavada bien definida en curvatura menor o antro con fondo fibrinoso.',
    affectedStructures: [
      { id: 'visceral.stomach', label: 'Estómago' },
      { id: 'visceral.oesophagus', label: 'Esófago' },
    ],
  },
  {
    id: 'gallstones',
    systemId: 'digestive',
    name: 'Colelitiasis (Cálculos Biliares)',
    icd11: 'DC11',
    severity: 'Mecánica',
    diagramKind: 'gallstones',
    focusId: 'visceral.gallbladder',
    sceneIds: ['visceral.liver', 'visceral.gallbladder', 'visceral.extrahepatic_bile_ducts', 'visceral.pancreas'],
    xrayTransparency: 0.75,
    view: 'anterior',
    tagline: 'Concreciones cristalinas de colesterol o bilirrubinato que obstruyen el conducto cístico.',
    visualChanges: [
      'Cálculos facetados amarillo-verdosos alojados en el fondo o cuello vesicular.',
      'Impactación en el conducto cístico provocando distensión y edema de la pared vesicular.',
      'Estasis biliar que puede desencadenar colecistitis aguda.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Vesícula biliar libre de litos',
      diseasedLabel: 'Cálculos impactados + pared engrosada',
      healthyCaption: 'Bilis fluida drenando libremente hacia el colédoco y duodeno.',
      diseasedCaption: 'Litos bloquean el vaciamiento generando contracción dolorosa e inflamación.',
    },
    symptoms: ['Cólico biliar en hipocondrio derecho', 'Dolor tras comidas grasas', 'Signo de Murphy', 'Náuseas'],
    imagingAppearance:
      'En ecografía abdominal: focos hiperecogénicos móviles dentro de la vesícula que proyectan sombra acústica posterior nítida.',
    affectedStructures: [
      { id: 'visceral.gallbladder', label: 'Vesícula biliar' },
      { id: 'visceral.extrahepatic_bile_ducts', label: 'Vías biliares' },
    ],
  },

  // === SISTEMA URINARIO ===
  {
    id: 'kidney-stones',
    systemId: 'urinary',
    name: 'Litiasis Renal (Cálculos Renales)',
    icd11: 'GB70',
    severity: 'Mecánica',
    diagramKind: 'kidney-stones',
    focusId: 'visceral.kidney_l',
    sceneIds: ['visceral.urinary_system'],
    xrayTransparency: 0.7,
    view: 'anterior',
    tagline: 'Cristalización mineral (oxalato de calcio) en cálices renales con obstrucción ureteral.',
    visualChanges: [
      'Cálculos espiculados duros formados en los cálices y la pelvis renal.',
      'Enclavamiento en las estrecheces fisiológicas del uréter (unión pieloureteral o vesicoureteral).',
      'Dilatación retrógrada del sistema colector renal (hidronefrosis).',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Pelvis renal y uréter permeables',
      diseasedLabel: 'Cálculo ureteral + hidronefrosis',
      healthyCaption: 'Flujo urinario continuo desde los cálices hasta la vejiga sin dilatación.',
      diseasedCaption: 'El cálculo obstruye el uréter provocando dilatación dolorosa de la pelvis renal.',
    },
    symptoms: ['Cólico nefrítico severo', 'Dolor lumbar hacia ingle', 'Hematuria', 'Disuria y náuseas'],
    imagingAppearance:
      'En Uro-TC sin contraste: imagen puntiforme muy hiperdensa (blanca brillante) en el trayecto ureteral con dilatación pielocalicial proximal.',
    affectedStructures: [
      { id: 'visceral.kidney_l', label: 'Riñón izquierdo' },
      { id: 'visceral.ureter_l', label: 'Uréter izquierdo' },
      { id: 'visceral.urinary_bladder', label: 'Vejiga urinaria' },
    ],
  },

  // === SISTEMA ESQUELÉTICO Y ARTICULAR ===
  {
    id: 'osteoporosis',
    systemId: 'skeletal',
    name: 'Osteoporosis',
    icd11: 'FB83',
    severity: 'Degenerativa',
    diagramKind: 'osteoporosis',
    focusId: 'skeletal.lumbar_vertebrae',
    sceneIds: ['skeletal.vertebral_column', 'skeletal.femur_l', 'skeletal.femur_r'],
    xrayTransparency: 0.72,
    view: 'anterior',
    tagline: 'Pérdida de densidad mineral y microarquitectura trabecular con fragilidad ósea.',
    visualChanges: [
      'Adelgazamiento de la corteza ósea y desconexión de las trabéculas del hueso esponjoso.',
      'Aumento marcado de los espacios porosos internos en cuerpos vertebrales y cuello femoral.',
      'Aplastamiento en cuña de vértebras toracolumbares ante traumatismos mínimos.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Malla trabecular densa y conectada',
      diseasedLabel: 'Trabéculas delgadas, porosidad extrema',
      healthyCaption: 'Estructura en panal resistente que distribuye cargas axiales.',
      diseasedCaption: 'Pérdida de puentes óseos que predispone a fracturas de cadera y vértebras.',
    },
    symptoms: ['Silenciosa hasta fractura', 'Pérdida de estatura', 'Cifosis dorsal', 'Dolor dorsal agudo'],
    imagingAppearance:
      'En densitometría DEXA: T-score ≤ -2,5 DE. En radiografía lateral: hipertransparencia vertebral y deformidad en cuña anterior.',
    affectedStructures: [
      { id: 'skeletal.lumbar_vertebrae', label: 'Vértebras lumbares' },
      { id: 'skeletal.femur_l', label: 'Fémur izquierdo' },
    ],
  },
  {
    id: 'osteoarthritis',
    systemId: 'joints',
    name: 'Artrosis de Rodilla (Osteoartritis)',
    icd11: 'FA01',
    severity: 'Degenerativa',
    diagramKind: 'osteoarthritis',
    focusId: 'joints.knee_joint',
    sceneIds: ['joints.knee_joint', 'skeletal.bones_of_lower_limb'],
    xrayTransparency: 0.78,
    view: 'anterior',
    tagline: 'Desgaste progresivo del cartílago articular con esclerosis subcondral y osteofitos.',
    visualChanges: [
      'Fibrilación, fisuras y pérdida focal del cartílago hialino que recubre los cóndilos.',
      'Estrechamiento asimétrico del espacio articular con fricción hueso contra hueso.',
      'Crecimiento de espolones óseos marginales (osteofitos) y quistes subcondrales.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Cartílago liso y espacio conservado',
      diseasedLabel: 'Cartílago erosionado + osteofitos',
      healthyCaption: 'Superficie articular brillante amortiguada por cartílago grueso y líquido sinovial.',
      diseasedCaption: 'Pérdida cartilaginosa, contacto óseo directo y remodelación marginal dolorosa.',
    },
    symptoms: ['Dolor mecánico al caminar', 'Rigidez matutina breve', 'Crepitación articular', 'Deformidad'],
    imagingAppearance:
      'En radiografía de rodilla en carga: pinzamiento del compartimento medial, esclerosis subcondral blanca y osteofitos marginales.',
    affectedStructures: [
      { id: 'joints.knee_joint', label: 'Articulación de la rodilla' },
      { id: 'skeletal.femur_l', label: 'Fémur izquierdo' },
    ],
  },

  // === SISTEMA MUSCULAR ===
  {
    id: 'rotator-cuff',
    systemId: 'muscular',
    name: 'Desgarro del Manguito Rotador',
    icd11: 'FB53',
    severity: 'Mecánica',
    diagramKind: 'muscle-tear',
    focusId: 'muscular.supraspinatus_muscle_r',
    sceneIds: ['muscular.supraspinatus_muscle_r', 'skeletal.bones_of_upper_limb', 'joints.joints_of_upper_limb'],
    xrayTransparency: 0.76,
    view: 'posterior',
    tagline: 'Rotura parcial o completa de fibras del tendón y vientre del supraespinoso.',
    visualChanges: [
      'Disrupción de fascículos musculotendinosos cerca de su inserción en el troquíter humeral.',
      'Retracción proximal del cabo tendinoso con hematoma e inflamación bursal subacromial.',
      'Atrofia grasa progresiva si la rotura completa se cronifica.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Fibras musculotendinosas alineadas',
      diseasedLabel: 'Solución de continuidad + hematoma',
      healthyCaption: 'Fascículos paralelos transmitiendo fuerza continua hacia la cabeza humeral.',
      diseasedCaption: 'Rotura de fibras con brecha rellena de líquido/sangre e impotencia funcional.',
    },
    symptoms: ['Dolor al elevar el brazo', 'Dolor nocturno lateral', 'Debilidad en abducción', 'Chasquido'],
    imagingAppearance:
      'En RM de hombro T2: hiperintensidad líquida brillante atravesando todo el espesor del tendón supraespinoso con retracción medial.',
    affectedStructures: [
      { id: 'muscular.supraspinatus_muscle_r', label: 'Músculo supraespinoso derecho' },
      { id: 'joints.joints_of_upper_limb', label: 'Articulación del hombro' },
    ],
  },

  // === SISTEMA ENDOCRINO ===
  {
    id: 'thyroid-goiter',
    systemId: 'endocrine',
    name: 'Bocio y Nódulo Tiroideo',
    icd11: '5A01',
    severity: 'Crónica',
    diagramKind: 'thyroid-goiter',
    focusId: 'visceral.thyroid_gland',
    sceneIds: ['visceral.thyroid_gland', 'visceral.larynx', 'visceral.trachea', 'skeletal.vertebral_column'],
    xrayTransparency: 0.8,
    view: 'anterior',
    tagline: 'Hiperplasia difusa o multinodular de la glándula tiroides anterior a la tráquea.',
    visualChanges: [
      'Aumento visible de volumen de uno o ambos lóbulos tiroideos en la región cervical anterior.',
      'Folículos dilatados cargados de coloide o nódulos bien delimitados en el parénquima.',
      'En bocios grandes, desplazamiento lateral o compresión leve de la tráquea.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Tiroides simétrica normal',
      diseasedLabel: 'Hipertrofia lobular y nódulos',
      healthyCaption: 'Forma de mariposa delicada abrazando los anillos traqueales superiores.',
      diseasedCaption: 'Aumento asimétrico del volumen glandular con nódulos hiperplásicos visibles.',
    },
    symptoms: ['Aumento de volumen cervical', 'Sensación de presión al tragar', 'Disfonía leve', 'Alteración hormonal'],
    imagingAppearance:
      'En ecografía tiroidea: aumento volumétrico glandular con ecoestructura heterogénea y nódulos evaluados por clasificación TI-RADS.',
    affectedStructures: [
      { id: 'visceral.thyroid_gland', label: 'Glándula tiroides' },
      { id: 'visceral.trachea', label: 'Tráquea' },
    ],
  },

  // === SISTEMA LINFÁTICO ===
  {
    id: 'lymphoma',
    systemId: 'lymphoid',
    name: 'Linfoma y Linfadenopatía',
    icd11: '2A80',
    severity: 'Crónica',
    diagramKind: 'lymphoma',
    focusId: 'lymphoid.lymph_nodes',
    sceneIds: ['lymphoid'],
    xrayTransparency: 0.65,
    view: 'anterior',
    tagline: 'Proliferación clonal de linfocitos que produce agrandamiento de ganglios y bazo.',
    visualChanges: [
      'Ganglios linfáticos cervicales, mediastínicos o axilares aumentados >2 cm, firmes e indoloros.',
      'Pérdida de la arquitectura normal corteza-médula del ganglio por infiltración celular densa.',
      'Esplenomegalia frecuente cuando se compromete el parénquima esplénico.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Ganglio linfático normal (<1 cm)',
      diseasedLabel: 'Agrandamiento ganglionar y borramiento',
      healthyCaption: 'Folículos linfoides ordenados y seno subcapsular limpio.',
      diseasedCaption: 'Expansión tumoral o reactiva que borra la arquitectura normal y forma conglomerados.',
    },
    symptoms: ['Adenopatías indoloras', 'Fiebre persistente', 'Sudoración nocturna', 'Pérdida de peso'],
    imagingAppearance:
      'En PET-TC con 18F-FDG: múltiples conglomerados ganglionares hipermetabólicos intensamente captantes en cadenas mediastínicas y cervicales.',
    affectedStructures: [
      { id: 'lymphoid.lymph_nodes', label: 'Ganglios linfáticos' },
      { id: 'lymphoid.spleen', label: 'Bazo' },
      { id: 'lymphoid.thymus', label: 'Timo' },
    ],
  },
  ...EXTRA_PATHOLOGIES,
  ...BODY_PROFILE_PATHOLOGIES,
];

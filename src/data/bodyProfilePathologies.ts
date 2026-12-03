import type { PathologyEntry } from './pathologies';
import type { PathologyProgression } from './pathologyProgression';

/**
 * 6 specialized Female & Pediatric 4D clinical conditions:
 * - Female (4): breast-cancer, endometriosis-fibroids, pcos, pregnancy-physiology
 * - Pediatric (2): pediatric-bronchiolitis, pediatric-vsd
 */
export const BODY_PROFILE_PATHOLOGIES: PathologyEntry[] = [
  // === FEMENINAS (4) ===
  {
    id: 'breast-cancer',
    systemId: 'reproductive',
    recommendedBodyProfile: 'female',
    name: 'Cáncer de Mama (Carcinoma Ductal)',
    icd11: '2C60',
    severity: 'Crónica',
    diagramKind: 'lymphoma',
    focusId: 'lymphoid.lymph_nodes_of_upper_limb',
    sceneIds: [
      'skeletal.thoracic_skeleton',
      'lymphoid.lymph_nodes_of_upper_limb',
      'lymphoid.thoracic_lymph_nodes',
      'cardiovascular.heart',
    ],
    xrayTransparency: 0.62,
    view: 'anterior',
    tagline: 'Proliferación neoplásica en el epitelio ductal mamario con drenaje hacia ganglios axilares.',
    visualChanges: [
      'Nódulo estrellado irregular en el cuadrante superoexterno de la glándula mamaria izquierda.',
      'Retracción de ligamentos suspensorios y aumento de la vascularización peritumoral.',
      'Afectación secuencial del ganglio centinela axilar y cadena linfática torácica.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Parénquima mamario sano',
      diseasedLabel: 'Carcinoma ductal infiltrante',
      healthyCaption: 'Lobulillos y conductos galactóforos uniformes con ganglios axilares normales.',
      diseasedCaption: 'Lesión focal hipervascularizada con adenopatía axilar ipsilateral.',
    },
    symptoms: [
      'Nódulo mamario indoloro de bordes firmes o irregulares',
      'Retracción cutánea o del pezón',
      'Adenopatía axilar palpable',
    ],
    imagingAppearance: 'Mamografía: masa espiculada con microcalcificaciones pleomórficas; RM: realce rápido con lavado.',
    affectedStructures: [
      { id: 'lymphoid.lymph_nodes_of_upper_limb', label: 'Ganglios linfáticos axilares' },
      { id: 'skeletal.thoracic_skeleton', label: 'Pared torácica anterior' },
    ],
  },
  {
    id: 'endometriosis-fibroids',
    systemId: 'reproductive',
    recommendedBodyProfile: 'female',
    name: 'Endometriosis y Miomas Uterinos',
    icd11: 'GA10',
    severity: 'Crónica',
    diagramKind: 'peptic-ulcer',
    focusId: 'visceral.urinary_bladder',
    sceneIds: [
      'skeletal.bones_of_pelvic_girdle',
      'visceral.urinary_bladder',
      'cardiovascular.abdominal_aorta',
    ],
    xrayTransparency: 0.68,
    view: 'anterior',
    tagline: 'Nódulos benignos del miometrio (leiomiomas) e implantes endometriales inflamatorios en pelvis.',
    visualChanges: [
      'Nódulos bien delimitados de músculo liso que deforman el contorno del fondo uterino.',
      'Implantes endometriósicos hiperémicos sobre ovarios y peritoneo pélvico.',
      'Compresión extrínseca progresiva sobre la vejiga urinaria en miomas voluminosos.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Útero y anexos sanos',
      diseasedLabel: 'Miomatosis + implantes pélvicos',
      healthyCaption: 'Miometrio homogéneo y trompas/ovarios libres de adherencias.',
      diseasedCaption: 'Nódulos miomatosos en fondo uterino e inflamación cíclica anexial.',
    },
    symptoms: [
      'Dismenorrea intensa y dolor pélvico crónico',
      'Sangrado menstrual abundante (menorragia)',
      'Presión pélvica o polaquiuria por compresión vesical',
    ],
    imagingAppearance: 'Ecografía transvaginal y RM pélvica: masas hipointensas en T2 bien definidas y endometriomas hiperintensos en T1.',
    affectedStructures: [
      { id: 'skeletal.bones_of_pelvic_girdle', label: 'Cavidad pélvica femenina' },
      { id: 'visceral.urinary_bladder', label: 'Vejiga urinaria (relación anterior)' },
    ],
  },
  {
    id: 'pcos',
    systemId: 'endocrine',
    recommendedBodyProfile: 'female',
    name: 'Síndrome de Ovario Poliquístico (SOP)',
    icd11: '5A80',
    severity: 'Crónica',
    diagramKind: 'thyroid-goiter',
    focusId: 'visceral.hypophysis',
    sceneIds: [
      'visceral.endocrine_glands',
      'visceral.pancreas',
      'skeletal.bones_of_pelvic_girdle',
      'visceral.urinary_bladder',
    ],
    xrayTransparency: 0.65,
    view: 'anterior',
    tagline: 'Disfunción del eje hipotálamo–hipófisis–ovario con resistencia a la insulina y folículos periféricos.',
    visualChanges: [
      'Aumento bilateral del volumen ovárico con corona periférica de múltiples folículos antrales.',
      'Desequilibrio pulsátil LH/FSH desde la hipófisis e hiperinsulinemia pancreática.',
      'Anovulación crónica con engrosamiento endometrial irregular.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Ciclo ovulatorio equilibrado',
      diseasedLabel: 'Ovarios poliquísticos + resistencia insulínica',
      healthyCaption: 'Selección de folículo dominante mensual y eje metabólico estable.',
      diseasedCaption: 'Múltiples folículos detenidos en periferia ovárica y disfunción endocrina.',
    },
    symptoms: [
      'Ciclos menstruales irregulares u oligomenorrea',
      'Signos de hiperandrogenismo (acné, hirsutismo)',
      'Resistencia a la insulina y alteración metabólica',
    ],
    imagingAppearance: 'Ecografía pélvica: ≥20 folículos periféricos de 2–9 mm ("collar de perlas") y estroma ovárico ecogénico.',
    affectedStructures: [
      { id: 'visceral.hypophysis', label: 'Hipófisis (eje gonadotropo)' },
      { id: 'visceral.pancreas', label: 'Páncreas (eje insulínico)' },
    ],
  },
  {
    id: 'pregnancy-physiology',
    systemId: 'reproductive',
    recommendedBodyProfile: 'female',
    name: 'Embarazo — Fisiología Materno-Fetal',
    icd11: 'JA00',
    severity: 'Mecánica',
    diagramKind: 'aortic-aneurysm',
    focusId: 'skeletal.bones_of_pelvic_girdle',
    sceneIds: [
      'skeletal.bones_of_pelvic_girdle',
      'visceral.urinary_bladder',
      'cardiovascular.heart',
      'cardiovascular.aorta',
      'visceral.lungs',
    ],
    xrayTransparency: 0.64,
    view: 'anterior',
    tagline: 'Adaptación hemodinámica y anatómica del embarazo: crecimiento uterino, gasto cardíaco y latido fetal.',
    visualChanges: [
      'Expansión uterina progresiva desde la pelvis verdadera hasta el abdomen superior (1.er → 3.er trimestre).',
      'Incremento fisiológico del gasto cardíaco materno (+35 %) y taquicardia leve compensatoria.',
      'Actividad cardíaca fetal rápida (~145 LPM) y aumento de perfusión uteroplacentaria.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Estado no gestante',
      diseasedLabel: 'Gestación avanzada (3.er trimestre)',
      healthyCaption: 'Útero intrapélvico basal y gasto cardíaco estándar.',
      diseasedCaption: 'Útero grávido abdominal, latido fetal activo y mayor volumen sanguíneo materno.',
    },
    symptoms: [
      'Crecimiento abdominal progresivo y desplazamiento diafragmático',
      'Aumento de la frecuencia cardíaca materna y volumen plasmático',
      'Frecuencia respiratoria ligeramente elevada',
    ],
    imagingAppearance: 'Ecografía obstétrica: saco gestacional, biometría fetal y Doppler de arterias uterinas y umbilicales.',
    affectedStructures: [
      { id: 'skeletal.bones_of_pelvic_girdle', label: 'Pelvis femenina y útero grávido' },
      { id: 'cardiovascular.heart', label: 'Corazón materno (gasto +35 %)' },
    ],
  },

  // === PEDIÁTRICAS (2) ===
  {
    id: 'pediatric-bronchiolitis',
    systemId: 'respiratory',
    recommendedBodyProfile: 'child',
    name: 'Bronquiolitis Pediátrica (VRS)',
    icd11: 'CA41',
    severity: 'Aguda',
    diagramKind: 'asthma',
    focusId: 'visceral.tracheobronchial_tree',
    sceneIds: [
      'visceral.respiratory_system',
      'muscular.diaphragm',
      'skeletal.thoracic_skeleton',
      'lymphoid.thymus',
    ],
    xrayTransparency: 0.62,
    view: 'anterior',
    tagline: 'Inflamación aguda y edema de los bronquiolos pequeños en la infancia con taquipnea y sibilancias.',
    visualChanges: [
      'Estrechamiento difuso de bronquiolos distales por edema mucoso y tapones de moco.',
      'Atrapamiento aéreo bilateral con espiración prolongada y taquipnea pediátrica (34–48 RPM).',
      'Timo pediátrico prominente en el mediastino superior junto a hiperinsuflación torácica.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Vía aérea infantil sana',
      diseasedLabel: 'Bronquiolitis obstructiva aguda',
      healthyCaption: 'Bronquiolos permeables y frecuencia respiratoria pediátrica basal (~24 RPM).',
      diseasedCaption: 'Edema bronquiolar, atrapamiento de CO₂ y esfuerzo ventilatorio acelerado.',
    },
    symptoms: [
      'Taquipnea marcada y tiraje intercostal / subcostal',
      'Sibilancias espiratorias y crepitantes finos',
      'Aleteo nasal y tos persistente',
    ],
    imagingAppearance: 'Radiografía torácica pediátrica: hiperinsuflación bilateral, aplanamiento diafragmático y engrosamiento peribronquial.',
    affectedStructures: [
      { id: 'visceral.tracheobronchial_tree', label: 'Árbol traqueobronquial pediátrico' },
      { id: 'visceral.lungs', label: 'Pulmones infantiles' },
      { id: 'lymphoid.thymus', label: 'Timo infantil' },
    ],
  },
  {
    id: 'pediatric-vsd',
    systemId: 'cardiovascular',
    recommendedBodyProfile: 'child',
    name: 'Comunicación Interventricular (CIV Pediátrica)',
    icd11: 'LA88',
    severity: 'Mecánica',
    diagramKind: 'coronary-infarct',
    focusId: 'cardiovascular.heart',
    sceneIds: [
      'cardiovascular.heart',
      'cardiovascular.pulmonary_arteries',
      'cardiovascular.aorta',
      'visceral.lungs',
      'lymphoid.thymus',
    ],
    xrayTransparency: 0.68,
    view: 'anterior',
    tagline: 'Defecto congénito del tabique interventricular con cortocircuito izquierda–derecha e hiperaflujo pulmonar.',
    visualChanges: [
      'Chorro hemodinámico anómalo (shunt) del ventrículo izquierdo hacia el ventrículo derecho en sístole.',
      'Sobrecarga de volumen en arterias pulmonares y taquicardia pediátrica compensatoria (115–140 LPM).',
      'Taquipnea asociada por congestión vascular pulmonar en defectos medianos o grandes.',
    ],
    healthyVsDiseased: {
      healthyLabel: 'Tabique interventricular íntegro',
      diseasedLabel: 'Shunt izquierda–derecha (CIV)',
      healthyCaption: 'Circulación sistémica y pulmonar completamente separadas.',
      diseasedCaption: 'Paso turbulento de sangre oxigenada hacia el ventrículo derecho y pulmones.',
    },
    symptoms: [
      'Soplo holosistólico intenso en borde esternal izquierdo',
      'Taquipnea y fatiga durante la alimentación o el juego',
      'Escasa ganancia ponderal en defectos hemodinámicamente significativos',
    ],
    imagingAppearance: 'Ecocardiografía Doppler color: jet turbulento de alta velocidad cruzando el septo interventricular.',
    affectedStructures: [
      { id: 'cardiovascular.heart', label: 'Corazón pediátrico (tabique ventricular)' },
      { id: 'cardiovascular.pulmonary_arteries', label: 'Arterias pulmonares (hiperaflujo)' },
    ],
  },
];

export const BODY_PROFILE_PROGRESSION_ES: Record<string, PathologyProgression> = {
  'breast-cancer': {
    stages: [
      { stage: 0, title: 'Tejido mamario sano', timeframe: 'Basal', reversibility: 'normal', mechanism: 'Epitelio ductal normal y drenaje linfático axilar libre.', diagramBadge: 'Normal' },
      { stage: 1, title: 'Carcinoma in situ / Estadio I', timeframe: 'Meses', reversibility: 'reversible', mechanism: 'Lesión localizada (<2 cm) sin invasión ganglionar; muy alta tasa de curación.', diagramBadge: 'Localizado' },
      { stage: 2, title: 'Compromiso ganglionar axilar', timeframe: 'Meses – años', reversibility: 'partial', mechanism: 'Invasión del estroma y diseminación al ganglio centinela axilar.', diagramBadge: 'Ganglio axilar' },
      { stage: 3, title: 'Enfermedad localmente avanzada', timeframe: 'Sin tratamiento', reversibility: 'irreversible', mechanism: 'Masa voluminosa con compromiso linfático extenso y riesgo metastásico sistémico.', diagramBadge: 'Avanzado' },
    ],
    irreversiblePoint: 'La diseminación metastásica a distancia (hueso, pulmón, hígado) impide la curación quirúrgica aislada.',
    possibleFinalOutcome: 'En ausencia de tratamiento oncológico, progresión metastásica multiorgánica potencialmente letal.',
  },
  'endometriosis-fibroids': {
    stages: [
      { stage: 0, title: 'Pelvis femenina normal', timeframe: 'Basal', reversibility: 'normal', mechanism: 'Miometrio uniforme y serosa pélvica sin focos ectópicos.', diagramBadge: 'Normal' },
      { stage: 1, title: 'Miomas pequeños / implantes leves', timeframe: 'Meses – años', reversibility: 'reversible', mechanism: 'Nódulos intramurales pequeños e inflamación cíclica superficial.', diagramBadge: 'Estadio I–II' },
      { stage: 2, title: 'Miomatosis sintomática', timeframe: 'Años', reversibility: 'partial', mechanism: 'Crecimiento uterino con menorragia, anemia y adherencias anexiales.', diagramBadge: 'Sintomático' },
      { stage: 3, title: 'Endometriosis profunda / compresión', timeframe: 'Crónico severo', reversibility: 'irreversible', mechanism: 'Distorsión anatómica pélvica severa, compresión vesical/ureteral y subfertilidad.', diagramBadge: 'Severo' },
    ],
    irreversiblePoint: 'La fibrosis pélvica densa y la distorsión tubárica requieren intervención quirúrgica reconstructiva.',
    possibleFinalOutcome: 'Dolor pélvico incapacitante, anemia ferropénica crónica o infertilidad por factor tuboperitoneal.',
  },
  pcos: {
    stages: [
      { stage: 0, title: 'Eje ovárico normal', timeframe: 'Basal', reversibility: 'normal', mechanism: 'Ovulación mensual coordinada por pulsos fisiológicos de GnRH/LH/FSH.', diagramBadge: 'Ovulatorio' },
      { stage: 1, title: 'Disfunción folicular inicial', timeframe: 'Meses', reversibility: 'reversible', mechanism: 'Elevación leve de LH e insulina con ciclos ocasionalmente prolongados.', diagramBadge: 'Leve' },
      { stage: 2, title: 'Fenotipo poliquístico clásico', timeframe: 'Años', reversibility: 'partial', mechanism: 'Anovulación crónica, ovarios aumentados con corona folicular y resistencia insulínica.', diagramBadge: 'Anovulación' },
      { stage: 3, title: 'Síndrome metabólico asociado', timeframe: 'Largo plazo', reversibility: 'irreversible', mechanism: 'Riesgo elevado de diabetes tipo 2, dislipidemia e hiperplasia endometrial.', diagramBadge: 'Riesgo metabólico' },
    ],
    irreversiblePoint: 'Sin control metabólico, la resistencia insulínica crónica evoluciona a diabetes tipo 2 y riesgo cardiovascular.',
    possibleFinalOutcome: 'Infertilidad anovulatoria, diabetes mellitus tipo 2 e hiperplasia endometrial.',
  },
  'pregnancy-physiology': {
    stages: [
      { stage: 0, title: 'Estado basal no gestante', timeframe: 'Pre-concepción', reversibility: 'normal', mechanism: 'Útero intrapélvico (~7 cm) y gasto cardíaco materno basal (~5 L/min).', diagramBadge: 'Basal' },
      { stage: 1, title: '1.er Trimestre (Semanas 1–12)', timeframe: '1–3 meses', reversibility: 'normal', mechanism: 'Organogénesis fetal, inicio del latido fetal (~145 LPM) y vasodilatación materna.', diagramBadge: '1.er Trimestre' },
      { stage: 2, title: '2.º Trimestre (Semanas 13–26)', timeframe: '4–6 meses', reversibility: 'normal', mechanism: 'El útero asciende al abdomen, aumenta el volumen sanguíneo +30 % y el flujo uteroplacentario.', diagramBadge: '2.º Trimestre' },
      { stage: 3, title: '3.er Trimestre (Semanas 27–40)', timeframe: '7–9 meses', reversibility: 'normal', mechanism: 'Máximo volumen uterino con elevación diafragmática y gasto cardíaco +35–40 %.', diagramBadge: '3.er Trimestre' },
    ],
    irreversiblePoint: 'Proceso fisiológico normal que culmina con el parto y la involución uterina posparto.',
    possibleFinalOutcome: 'Nacimiento a término y retorno progresivo de la fisiología materna en el puerperio (6 semanas).',
  },
  'pediatric-bronchiolitis': {
    stages: [
      { stage: 0, title: 'Ventilación pediátrica normal', timeframe: 'Basal', reversibility: 'normal', mechanism: 'Bronquiolos abiertos con frecuencia respiratoria infantil normal (~24 RPM).', diagramBadge: 'Normal' },
      { stage: 1, title: 'Fase catarral inicial', timeframe: 'Días 1–2', reversibility: 'reversible', mechanism: 'Rinorrea, inflamación de vía aérea superior y leve elevación de RPM.', diagramBadge: 'Catarral' },
      { stage: 2, title: 'Obstrucción bronquiolar aguda', timeframe: 'Días 3–5', reversibility: 'reversible', mechanism: 'Edema bronquiolar, sibilancias, espiración prolongada y taquipnea (~38 RPM).', diagramBadge: 'Sibilancias' },
      { stage: 3, title: 'Dificultad respiratoria grave', timeframe: 'Pico agudo', reversibility: 'partial', mechanism: 'Fatiga muscular respiratoria, hipoxemia y atrapamiento aéreo severo (requiere O₂ hospitalario).', diagramBadge: 'Hipoxemia' },
    ],
    irreversiblePoint: 'La fatiga ventilatoria con retención de CO₂ exige soporte respiratorio inmediato (oxigenoterapia / CPAP).',
    possibleFinalOutcome: 'Con soporte adecuado la mayoría se recupera por completo en 1–2 semanas; sin soporte riesgo de apnea/insuficiencia respiratoria.',
  },
  'pediatric-vsd': {
    stages: [
      { stage: 0, title: 'Circulación pediátrica normal', timeframe: 'Basal', reversibility: 'normal', mechanism: 'Septo ventricular cerrado sin mezcla de sangre arterial y venosa.', diagramBadge: 'Normal' },
      { stage: 1, title: 'CIV pequeña restrictiva', timeframe: 'Infancia', reversibility: 'reversible', mechanism: 'Pequeño shunt izquierda–derecha bien tolerado con alta probabilidad de cierre espontáneo.', diagramBadge: 'Restrictiva' },
      { stage: 2, title: 'CIV moderada con hiperaflujo', timeframe: 'Meses – años', reversibility: 'partial', mechanism: 'Sobrecarga volumétrica pulmonar, taquicardia y taquipnea pediátrica.', diagramBadge: 'Hiperaflujo' },
      { stage: 3, title: 'Hipertensión pulmonar / Eisenmenger', timeframe: 'Sin reparación', reversibility: 'irreversible', mechanism: 'Remodelado vascular pulmonar irreversible con inversión del cortocircuito y cianosis.', diagramBadge: 'Eisenmenger' },
    ],
    irreversiblePoint: 'La enfermedad vascular pulmonar fija (síndrome de Eisenmenger) contraindica el cierre quirúrgico tardío.',
    possibleFinalOutcome: 'Insuficiencia cardíaca pediátrica o hipertensión pulmonar irreversible si no se repara a tiempo.',
  },
};

export const BODY_PROFILE_PROGRESSION_EN: Record<string, PathologyProgression> = {
  'breast-cancer': {
    stages: [
      { stage: 0, title: 'Healthy breast tissue', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Uniform ductal epithelium and unobstructed axillary lymphatic drainage.', diagramBadge: 'Normal' },
      { stage: 1, title: 'Localized Stage I carcinoma', timeframe: 'Months', reversibility: 'reversible', mechanism: 'Focal lesion (<2 cm) without nodal spread; very high cure rate.', diagramBadge: 'Localized' },
      { stage: 2, title: 'Axillary lymph node spread', timeframe: 'Months – years', reversibility: 'partial', mechanism: 'Stromal invasion with sentinel axillary lymph node involvement.', diagramBadge: 'Axillary node' },
      { stage: 3, title: 'Locally advanced disease', timeframe: 'Untreated', reversibility: 'irreversible', mechanism: 'Large invasive mass with extensive lymphatic spread and systemic risk.', diagramBadge: 'Advanced' },
    ],
    irreversiblePoint: 'Distant metastasis prevents cure through local surgery alone.',
    possibleFinalOutcome: 'Without oncologic therapy, progressive systemic metastatic disease.',
  },
  'endometriosis-fibroids': {
    stages: [
      { stage: 0, title: 'Healthy female pelvis', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Uniform myometrium and uninflamed pelvic peritoneum.', diagramBadge: 'Normal' },
      { stage: 1, title: 'Mild fibroids / superficial implants', timeframe: 'Months – years', reversibility: 'reversible', mechanism: 'Small myometrial nodules and mild cyclical pelvic inflammation.', diagramBadge: 'Stage I–II' },
      { stage: 2, title: 'Symptomatic myomatosis', timeframe: 'Years', reversibility: 'partial', mechanism: 'Uterine enlargement with heavy bleeding and adnexal adhesions.', diagramBadge: 'Symptomatic' },
      { stage: 3, title: 'Deep pelvic endometriosis / compression', timeframe: 'Severe chronic', reversibility: 'irreversible', mechanism: 'Marked pelvic distortion, bladder compression and tubal subfertility.', diagramBadge: 'Severe' },
    ],
    irreversiblePoint: 'Dense pelvic fibrosis and tubal distortion require surgical reconstruction.',
    possibleFinalOutcome: 'Chronic pelvic pain, iron-deficiency anemia, or tubal-factor infertility.',
  },
  pcos: {
    stages: [
      { stage: 0, title: 'Balanced ovulatory axis', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Monthly dominant follicle ovulation driven by normal LH/FSH pulses.', diagramBadge: 'Ovulatory' },
      { stage: 1, title: 'Early follicular arrest', timeframe: 'Months', reversibility: 'reversible', mechanism: 'Mild LH and insulin elevation with occasional prolonged cycles.', diagramBadge: 'Mild' },
      { stage: 2, title: 'Classic polycystic phenotype', timeframe: 'Years', reversibility: 'partial', mechanism: 'Chronic anovulation, enlarged ovaries with peripheral cysts and insulin resistance.', diagramBadge: 'Anovulation' },
      { stage: 3, title: 'Metabolic syndrome progression', timeframe: 'Long-term', reversibility: 'irreversible', mechanism: 'Elevated risk of type 2 diabetes, dyslipidemia and endometrial hyperplasia.', diagramBadge: 'Metabolic risk' },
    ],
    irreversiblePoint: 'Untreated insulin resistance progresses to type 2 diabetes and cardiovascular risk.',
    possibleFinalOutcome: 'Anovulatory subfertility, type 2 diabetes, and endometrial hyperplasia.',
  },
  'pregnancy-physiology': {
    stages: [
      { stage: 0, title: 'Non-pregnant baseline', timeframe: 'Pre-conception', reversibility: 'normal', mechanism: 'Intrapelvic uterus (~7 cm) and baseline maternal cardiac output (~5 L/min).', diagramBadge: 'Baseline' },
      { stage: 1, title: '1st Trimester (Weeks 1–12)', timeframe: 'Months 1–3', reversibility: 'normal', mechanism: 'Fetal organogenesis, rapid fetal heartbeat (~145 BPM) and maternal vasodilation.', diagramBadge: '1st Trimester' },
      { stage: 2, title: '2nd Trimester (Weeks 13–26)', timeframe: 'Months 4–6', reversibility: 'normal', mechanism: 'Uterus rises into abdomen, maternal blood volume +30% and robust placental perfusion.', diagramBadge: '2nd Trimester' },
      { stage: 3, title: '3rd Trimester (Weeks 27–40)', timeframe: 'Months 7–9', reversibility: 'normal', mechanism: 'Peak uterine expansion, diaphragmatic elevation and +35–40% maternal cardiac output.', diagramBadge: '3rd Trimester' },
    ],
    irreversiblePoint: 'Normal physiological progression culminating in childbirth and postpartum involution.',
    possibleFinalOutcome: 'Term delivery and gradual return to non-pregnant maternal baseline over 6 weeks.',
  },
  'pediatric-bronchiolitis': {
    stages: [
      { stage: 0, title: 'Normal pediatric ventilation', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Patent infant bronchioles with normal baseline respiratory rate (~24 RPM).', diagramBadge: 'Normal' },
      { stage: 1, title: 'Upper viral prodrome', timeframe: 'Days 1–2', reversibility: 'reversible', mechanism: 'Rhinorrhea, mild airway edema and slight tachypnea.', diagramBadge: 'Prodrome' },
      { stage: 2, title: 'Acute bronchiolar obstruction', timeframe: 'Days 3–5', reversibility: 'reversible', mechanism: 'Mucus plugging, wheezing, prolonged expiration and tachypnea (~38 RPM).', diagramBadge: 'Wheezing' },
      { stage: 3, title: 'Severe respiratory distress', timeframe: 'Acute peak', reversibility: 'partial', mechanism: 'Respiratory muscle fatigue, hypoxemia and marked air trapping (needs hospital O₂).', diagramBadge: 'Hypoxemia' },
    ],
    irreversiblePoint: 'Ventilatory fatigue with CO₂ retention requires immediate oxygen/CPAP support.',
    possibleFinalOutcome: 'Full recovery in 1–2 weeks with supportive care; risk of respiratory failure if untreated.',
  },
  'pediatric-vsd': {
    stages: [
      { stage: 0, title: 'Normal pediatric circulation', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Intact ventricular septum with separated systemic and pulmonary loops.', diagramBadge: 'Normal' },
      { stage: 1, title: 'Small restrictive VSD', timeframe: 'Childhood', reversibility: 'reversible', mechanism: 'Small left-to-right shunt well tolerated with high rate of spontaneous closure.', diagramBadge: 'Restrictive' },
      { stage: 2, title: 'Moderate VSD with overcirculation', timeframe: 'Months – years', reversibility: 'partial', mechanism: 'Pulmonary volume overload, compensatory tachycardia and tachypnea.', diagramBadge: 'Overcirculation' },
      { stage: 3, title: 'Pulmonary hypertension / Eisenmenger', timeframe: 'Unrepaired', reversibility: 'irreversible', mechanism: 'Fixed pulmonary vascular remodeling with shunt reversal and cyanosis.', diagramBadge: 'Eisenmenger' },
    ],
    irreversiblePoint: 'Fixed pulmonary vascular disease (Eisenmenger syndrome) precludes late surgical closure.',
    possibleFinalOutcome: 'Pediatric heart failure or irreversible pulmonary hypertension without timely repair.',
  },
};

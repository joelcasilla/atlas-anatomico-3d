import type { PathologyProgression } from './pathologyProgression';

export const EXTRA_PROGRESSION_ES: Record<string, PathologyProgression> = {
  'lung-cancer': {
    stages: [
      { stage: 0, title: 'Epitelio bronquial sano', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Epitelio cilíndrico ciliado intacto sin displasia ni mutaciones oncogénicas.', diagramBadge: 'Tejido sano' },
      { stage: 1, title: 'Estadio I (Nódulo pulmonar localizado)', timeframe: 'Meses – Años', reversibility: 'reversible', mechanism: 'Tumor <3 cm confinado al parénquima sin ganglios; resección quirúrgica alcanza >75–85% de curación.', diagramBadge: 'Nódulo resecable' },
      { stage: 2, title: 'Estadio III (Invasión mediastínica y ganglionar)', timeframe: 'Meses sin detección', reversibility: 'partial', mechanism: 'Masa hiliar invadiendo bronquios principales, pleura o cadenas ganglionares mediastínicas con hemoptisis y atelectasia.', diagramBadge: 'Invasión regional' },
      { stage: 3, title: 'Estadio IV (Metástasis a distancia y fallo respiratorio)', timeframe: 'Fase terminal', reversibility: 'irreversible', mechanism: 'Diseminación hematógena a cerebro, huesos, hígado y suprarrenales; derrame pleural maligno, obstrucción bronquial y caquexia.', diagramBadge: 'Metástasis · Crítico' },
    ],
    irreversiblePoint: 'La metástasis visceral múltiple (Estadio IV) y la destrucción parenquimatosa extensa impiden la resección curativa.',
    possibleFinalOutcome: 'Insuficiencia respiratoria refractaria, hemoptisis masiva, síndrome de vena cava superior, metástasis cerebrales hipertensivas o fallo multiorgánico.',
  },
  pneumothorax: {
    stages: [
      { stage: 0, title: 'Espacio pleural hermético', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Presión negativa intrapleural (-5 cmH₂O) mantiene el pulmón totalmente expandido.', diagramBadge: 'Pulmón expandido' },
      { stage: 1, title: 'Neumotórax laminar pequeño (<15%)', timeframe: 'Minutos – Horas', reversibility: 'reversible', mechanism: 'Rotura de pequeña bulla subpleural; frecuentemente reabsorbible con oxígeno suplementario o reposo.', diagramBadge: 'Fuga aérea leve' },
      { stage: 2, title: 'Neumotórax completo (Colapso pulmonar)', timeframe: 'Horas', reversibility: 'reversible', mechanism: 'El pulmón se retrae hacia el hilio provocando disnea e hipoxemia; reversible mediante drenaje con tubo de tórax.', diagramBadge: 'Colapso pulmonar' },
      { stage: 3, title: 'Neumotórax a tensión (Colapso hemodinámico)', timeframe: 'Minutos (Urgencia vital)', reversibility: 'irreversible', mechanism: 'Mecanismo valvular unidireccional acumula aire a alta presión, desviando tráquea y corazón y colapsando las venas cavas.', diagramBadge: 'Tensión · Shock' },
    ],
    irreversiblePoint: 'En el neumotórax a tensión, la compresión de las venas cavas anula el retorno venoso al corazón en cuestión de minutos.',
    possibleFinalOutcome: 'Shock obstructivo fulminante, hipoxia severa y paro cardiorrespiratorio si no se realiza descompresión torácica inmediata.',
  },
  'pleural-effusion': {
    stages: [
      { stage: 0, title: 'Cavidad pleural normal', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Equilibrio entre filtración y drenaje linfático mantiene ~10 mL de líquido lubricante.', diagramBadge: 'Pleura libre' },
      { stage: 1, title: 'Derrame basal leve', timeframe: 'Días', reversibility: 'reversible', mechanism: 'Borramiento del seno costofrénico por insuficiencia cardíaca o inflamación inicial; resuelve tratando la causa.', diagramBadge: 'Líquido basal' },
      { stage: 2, title: 'Derrame moderado-masivo / Empiema', timeframe: 'Días – Semanas', reversibility: 'partial', mechanism: 'Litros de líquido o pus colapsan pasivamente el lóbulo inferior y generan tabiques de fibrina.', diagramBadge: 'Compresión pulmonar' },
      { stage: 3, title: 'Pulmón atrapado y sepsis pleural', timeframe: 'Semanas sin drenaje', reversibility: 'irreversible', mechanism: 'Paquipleuritis fibrosa encapsula el pulmón impidiendo su reexpansión, o empiema no drenado evoluciona a shock séptico.', diagramBadge: 'Fibrosis · Sepsis' },
    ],
    irreversiblePoint: 'La organización fibrosa pleural crea una corteza rígida ("pulmón atrapado") que requiere decorticación quirúrgica; el empiema avanzado genera sepsis.',
    possibleFinalOutcome: 'Insuficiencia respiratoria restrictiva severa, shock séptico por empiema pleural o compromiso hemodinámico en derrame masivo a tensión.',
  },
  'heart-failure': {
    stages: [
      { stage: 0, title: 'Función ventricular sana', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Fracción de eyección >55% mantiene perfusión orgánica y presiones pulmonares bajas.', diagramBadge: 'Bomba eficiente' },
      { stage: 1, title: 'Disfunción compensada (NYHA I–II)', timeframe: 'Años', reversibility: 'partial', mechanism: 'Remodelación inicial compensada por sistema neurohormonal; el tratamiento médico puede revertir la dilatación.', diagramBadge: 'Fase compensada' },
      { stage: 2, title: 'Insuficiencia congestiva (NYHA III)', timeframe: 'Años', reversibility: 'irreversible', mechanism: 'Cardiomegalia, congestión pulmonar crónica, ortopnea, edemas periféricos y hospitalizaciones repetidas.', diagramBadge: 'Congestión severa' },
      { stage: 3, title: 'Edema agudo de pulmón y shock cardiogénico (NYHA IV)', timeframe: 'Fase terminal', reversibility: 'irreversible', mechanism: 'Fallo biventricular refractario con inundación alveolar, hipoperfusión renal/hepática y arritmias ventriculares.', diagramBadge: 'Fallo refractario' },
    ],
    irreversiblePoint: 'La fibrosis miocárdica extensa y dilatación biventricular avanzada se vuelven refractarias a fármacos (solo rescatables por asistencia ventricular o trasplante).',
    possibleFinalOutcome: 'Edema agudo de pulmón asfixiante, shock cardiogénico terminal, síndrome cardiorrenal o muerte súbita arrítmica.',
  },
  'atrial-fibrillation': {
    stages: [
      { stage: 0, title: 'Ritmo sinusal normal', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'El nodo sinoauricular coordina cada contracción auricular y ventricular a 60–90 lpm.', diagramBadge: 'Ritmo sinusal' },
      { stage: 1, title: 'FA paroxística', timeframe: 'Horas – Días', reversibility: 'reversible', mechanism: 'Episodios autolimitados por focos ectópicos en venas pulmonares; alta tasa de control con ablación o antiarrítmicos.', diagramBadge: 'Paroxística' },
      { stage: 2, title: 'FA persistente y dilatación auricular', timeframe: 'Meses – Años', reversibility: 'partial', mechanism: 'Remodelación eléctrica y fibrosis de la aurícula izquierda con estasis sanguínea en la orejuela.', diagramBadge: 'Estasis auricular' },
      { stage: 3, title: 'Tromboembolia cerebral (ACV) o taquimiocardiopatía', timeframe: 'Sin anticoagulación', reversibility: 'irreversible', mechanism: 'Desprendimiento de trombo desde la orejuela izquierda hacia arterias cerebrales o fallo ventricular por taquicardia crónica.', diagramBadge: 'Embolia · ACV' },
    ],
    irreversiblePoint: 'La fibrosis auricular avanzada vuelve la arritmia permanente y el desprendimiento de un trombo auricular causa infarto cerebral o mesentérico irreversible.',
    possibleFinalOutcome: 'ACV cardioembólico extenso mortal o incapacitante, isquemia mesentérica aguda o insuficiencia cardíaca terminal.',
  },
  'multiple-sclerosis': {
    stages: [
      { stage: 0, title: 'Mielina del SNC intacta', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Oligodendrocitos mantienen vainas de mielina íntegras garantizando conducción veloz.', diagramBadge: 'Mielina sana' },
      { stage: 1, title: 'Síndrome clínico aislado / Brotes iniciales', timeframe: 'Años 1 – 3', reversibility: 'reversible', mechanism: 'Placas inflamatorias agudas con remielinización parcial y recuperación casi completa tras el brote.', diagramBadge: 'Brote reversible' },
      { stage: 2, title: 'EM remitente-recurrente activa', timeframe: 'Años 3 – 10', reversibility: 'partial', mechanism: 'Acumulación de placas en sustancia blanca y médula espinal con secuelas motoras, visuales y fatiga.', diagramBadge: 'Desmielinización' },
      { stage: 3, title: 'EM secundaria progresiva con pérdida axonal', timeframe: 'Años 10 – 25+', reversibility: 'irreversible', mechanism: 'Degeneración axonal difusa, atrofia cerebral/medular severa, paraplejia espástica y disfunción bulbar.', diagramBadge: 'Atrofia axonal' },
    ],
    irreversiblePoint: 'Cuando los axones desnudos se seccionan y la gliosis astrocitaria reemplaza a los oligodendrocitos, el déficit motor se vuelve irreversible.',
    possibleFinalOutcome: 'Parálisis severa, infecciones urinarias recurrentes con urosepsis o insuficiencia respiratoria y neumonía por aspiración en fases muy avanzadas.',
  },
  'brain-tumor-epilepsy': {
    stages: [
      { stage: 0, title: 'Parénquima cerebral normal', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Glía de soporte en equilibrio sin proliferación anormal ni efecto de masa.', diagramBadge: 'Encéfalo sano' },
      { stage: 1, title: 'Infiltración glial inicial y crisis focales', timeframe: 'Semanas – Meses', reversibility: 'partial', mechanism: 'Crecimiento tumoral focal irritando la corteza motora o temporal causando las primeras convulsiones.', diagramBadge: 'Foco tumoral' },
      { stage: 2, title: 'Masa expansiva con edema vasogénico', timeframe: 'Meses', reversibility: 'irreversible', mechanism: 'Necrosis tumoral central, ruptura de barrera hematoencefálica y compresión de ventrículos con hipertensión intracraneal.', diagramBadge: 'Efecto de masa' },
      { stage: 3, title: 'Herniación cerebral y estado epiléptico refractario', timeframe: 'Fase terminal', reversibility: 'irreversible', mechanism: 'Invasión difusa hemisférica bilateral con desplazamiento de línea media, coma profundo y compresión del tronco encefálico.', diagramBadge: 'Herniación · Coma' },
    ],
    irreversiblePoint: 'La infiltración microscópica difusa de células gliales malignas a través de tractos de sustancia blanca impide su erradicación quirúrgica total.',
    possibleFinalOutcome: 'Hipertensión intracraneal refractaria, herniación transtentorial o amigdalar y paro cardiorrespiratorio central.',
  },
  appendicitis: {
    stages: [
      { stage: 0, title: 'Apéndice permeable normal', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Luz abierta drenando moco hacia el ciego sin inflamación.', diagramBadge: 'Apéndice sano' },
      { stage: 1, title: 'Apendicitis congestiva / catarral', timeframe: '0 – 12 horas', reversibility: 'reversible', mechanism: 'Obstrucción por fecalito eleva presión intraluminal y provoca edema mucoso y dolor visceral periumbilical.', diagramBadge: 'Obstrucción inicial' },
      { stage: 2, title: 'Apendicitis flemonosa / supurada', timeframe: '12 – 24 horas', reversibility: 'partial', mechanism: 'Invasión bacteriana transmural con exudado purulento e irritación del peritoneo parietal (dolor en FID).', diagramBadge: 'Infección transmural' },
      { stage: 3, title: 'Apendicitis gangrenosa, perforación y peritonitis', timeframe: '24 – 72 horas sin cirugía', reversibility: 'irreversible', mechanism: 'Trombosis vascular necrosa la pared apendicular vertiendo materia fecal y bacterias al peritoneo.', diagramBadge: 'Perforación · Sepsis' },
    ],
    irreversiblePoint: 'La isquemia y necrosis gangrenosa desencadenan la perforación libre de la pared apendicular hacia la cavidad abdominal.',
    possibleFinalOutcome: 'Peritonitis fecaloidea generalizada, abscesos intraabdominales múltiples y shock séptico mortal si no se opera y drena de urgencia.',
  },
  'crohns-disease': {
    stages: [
      { stage: 0, title: 'Pared intestinal íntegra', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Epitelio y microbiota intestinal en homeostasis inmunológica.', diagramBadge: 'Mucosa sana' },
      { stage: 1, title: 'Inflamación mucosa aftoide', timeframe: 'Meses', reversibility: 'reversible', mechanism: 'Úlceras aftosas superficiales con brotes diarreicos; altamente responsiva a terapias biológicas.', diagramBadge: 'Brote inflamatorio' },
      { stage: 2, title: 'Enfermedad transmural estenosante', timeframe: 'Años', reversibility: 'partial', mechanism: 'Fibrosis de toda la pared intestinal estrecha la luz formando suboclusiones y fístulas perianales o enteroentéricas.', diagramBadge: 'Estenosis + fístulas' },
      { stage: 3, title: 'Obstrucción completa, perforación o intestino corto', timeframe: 'Complicación grave', reversibility: 'irreversible', mechanism: 'Oclusión intestinal mecánica, abscesos profundos, perforación o síndrome de intestino corto tras resecciones repetidas.', diagramBadge: 'Oclusión · Sepsis' },
    ],
    irreversiblePoint: 'La fibrosis cicatricial transmural consolidada no responde a antiinflamatorios y exige resección quirúrgica del segmento estenosado.',
    possibleFinalOutcome: 'Perforación intestinal con peritonitis séptica, megacolon tóxico, desnutrición severa o riesgo elevado de adenocarcinoma colorrectal.',
  },
  pancreatitis: {
    stages: [
      { stage: 0, title: 'Páncreas exocrino sano', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Proenzimas inactivas secretadas hacia el conducto de Wirsung sin autodigestión.', diagramBadge: 'Páncreas sano' },
      { stage: 1, title: 'Pancreatitis edematosa intersticial leve', timeframe: 'Primeras 24–48 h', reversibility: 'reversible', mechanism: 'Edema glandular sin necrosis; se resuelve en días con reposo digestivo e hidratación intravenosa.', diagramBadge: 'Edema reversible' },
      { stage: 2, title: 'Pancreatitis necrotizante aguda', timeframe: 'Días 3 – 14', reversibility: 'partial', mechanism: 'Autodigestión destruye parénquima pancreático y grasa peripancreática liberando citoquinas masivas.', diagramBadge: 'Necrosis glandular' },
      { stage: 3, title: 'Necrosis infectada y fallo multiorgánico', timeframe: 'Semanas críticas', reversibility: 'irreversible', mechanism: 'Infección de tejido necrótico retroperitoneal desencadenando SDRA, fallo renal agudo, coagulación intravascular y shock.', diagramBadge: 'Fallo multiorgánico' },
    ],
    irreversiblePoint: 'La necrosis pancreática extensa (>30–50%) sobreinfectada dispara una tormenta inflamatoria sistémica con alta letalidad.',
    possibleFinalOutcome: 'Shock distributivo/séptico refractario, hemorragia retroperitoneal por pseudoaneurisma y fallo multiorgánico (mortalidad 20–40% en necrosis infectada).',
  },
  'chronic-kidney-disease': {
    stages: [
      { stage: 0, title: 'Filtración glomerular normal (TFG >90)', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Dos millones de nefronas depuran toxinas y regulan electrolitos con reserva funcional amplia.', diagramBadge: 'TFG normal' },
      { stage: 1, title: 'Estadio G1–G2 (Daño inicial / Albuminuria)', timeframe: 'Años 1 – 5', reversibility: 'partial', mechanism: 'Hiperfiltración compensatoria con pérdida de proteínas; el control de presión arterial y glucosa detiene la progresión.', diagramBadge: 'Albuminuria inicial' },
      { stage: 2, title: 'Estadio G3–G4 (Insuficiencia moderada-grave)', timeframe: 'Años 5 – 15', reversibility: 'irreversible', mechanism: 'Caída de TFG a 15–45 mL/min con anemia, hipertensión resistente, acidosis metabólica y osteodistrofia renal.', diagramBadge: 'Fibrosis renal' },
      { stage: 3, title: 'Estadio G5 (Fallo renal terminal · TFG <15)', timeframe: 'Fase terminal', reversibility: 'irreversible', mechanism: 'Riñones atróficos incapaces de depurar potasio, agua ni urea; síndrome urémico florido incompatible con la vida sin diálisis o trasplante.', diagramBadge: 'Uremia · Diálisis' },
    ],
    irreversiblePoint: 'Las nefronas sustituidas por tejido fibroso (glomeruloesclerosis) nunca se regeneran; por debajo de TFG 15 mL/min se requiere terapia sustitutiva.',
    possibleFinalOutcome: 'Arritmia letal por hiperpotasemia severa, edema agudo de pulmón refractario, pericarditis/encefalopatía urémica o evento cardiovascular fatal sin diálisis/trasplante.',
  },
  'diabetes-mellitus': {
    stages: [
      { stage: 0, title: 'Homeostasis glucémica normal', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Células beta pancreáticas mantienen glucemia basal 70–99 mg/dL preservando el endotelio.', diagramBadge: 'Glucemia normal' },
      { stage: 1, title: 'Resistencia insulínica y prediabetes', timeframe: 'Años 1 – 5', reversibility: 'reversible', mechanism: 'Hiperinsulinemia compensatoria; cambios de estilo de vida y pérdida ponderal revierten completamente el proceso.', diagramBadge: 'Fase reversible' },
      { stage: 2, title: 'Diabetes clínica con microangiopatía', timeframe: 'Años 5 – 15', reversibility: 'partial', mechanism: 'Hiperglucemia sostenida provoca retinopatía, nefropatía incipiente y neuropatía periférica en calcetín.', diagramBadge: 'Daño microvascular' },
      { stage: 3, title: 'Complicaciones terminales y cetoacidosis/coma', timeframe: 'Años sin control / Crisis', reversibility: 'irreversible', mechanism: 'Ceguera por retinopatía proliferativa, insuficiencia renal terminal, pie diabético gangrenoso o eventos cardiovasculares masivos.', diagramBadge: 'Daño multiorgánico' },
    ],
    irreversiblePoint: 'La destrucción microvascular avanzada (esclerosis glomerular, neovascularización retiniana hemorrágica y oclusión arterial distal) produce secuelas permanentes.',
    possibleFinalOutcome: 'Infarto de miocardio o ACV fatal, cetoacidosis diabética / estado hiperosmolar con coma, sepsis por pie diabético gangrenoso o fallo renal terminal.',
  },
  'rheumatoid-arthritis': {
    stages: [
      { stage: 0, title: 'Sinovial articular sana', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Membrana sinovial fina de 1–2 capas sin infiltrado inflamatorio ni erosión.', diagramBadge: 'Articulación sana' },
      { stage: 1, title: 'Sinovitis temprana (Ventana de oportunidad)', timeframe: 'Primeros 3 – 6 meses', reversibility: 'reversible', mechanism: 'Edema sinovial inflamatorio sin erosión ósea todavía; los FAME precoces inducen remisión clínica.', diagramBadge: 'Sinovitis temprana' },
      { stage: 2, title: 'Formación de pannus y erosiones óseas', timeframe: 'Años 1 – 5 sin control', reversibility: 'irreversible', mechanism: 'El pannus invasivo secreta colagenasas que excavan el hueso marginal y destruyen el cartílago.', diagramBadge: 'Erosión por pannus' },
      { stage: 3, title: 'Deformidad anquilosante y afectación sistémica', timeframe: 'Fase avanzada', reversibility: 'irreversible', mechanism: 'Subluxaciones fijas (cuello de cisne, ráfaga cubital), anquilosis ósea, vasculitis reumatoide, enfermedad pulmonar intersticial o subluxación atloaxoidea.', diagramBadge: 'Destrucción + sistémica' },
    ],
    irreversiblePoint: 'Las erosiones óseas y la destrucción ligamentosa consolidada producen deformidad articular permanente.',
    possibleFinalOutcome: 'Discapacidad funcional grave; en formas sistémicas severas, enfermedad pulmonar intersticial fibrosante, vasculitis sistémica, riesgo cardiovascular elevado o compresión medular cervical.',
  },
  melanoma: {
    stages: [
      { stage: 0, title: 'Melanocitos basales normales', timeframe: 'Estado basal', reversibility: 'normal', mechanism: 'Melanocitos ordenados en la capa basal epidérmica sintetizando melanina protectora.', diagramBadge: 'Piel sana' },
      { stage: 1, title: 'Melanoma in situ (Estadio 0–IA)', timeframe: 'Meses', reversibility: 'reversible', mechanism: 'Crecimiento radial confinado a epidermis (<0,8 mm); extirpación quirúrgica logra >98% de curación.', diagramBadge: 'In situ · Curable' },
      { stage: 2, title: 'Melanoma invasivo vertical (Estadio II–III)', timeframe: 'Meses – Años', reversibility: 'partial', mechanism: 'Invasión profunda dérmica (Breslow >2 mm), ulceración y diseminación al ganglio linfático centinela.', diagramBadge: 'Invasión dérmica' },
      { stage: 3, title: 'Melanoma metastásico visceral (Estadio IV)', timeframe: 'Fase avanzada', reversibility: 'irreversible', mechanism: 'Metástasis hematógenas múltiples en cerebro (hemorrágicas), pulmones, hígado y huesos con alta agresividad.', diagramBadge: 'Metástasis visceral' },
    ],
    irreversiblePoint: 'Una vez que el melanoma atraviesa la dermis profunda y coloniza ganglios y órganos distantes (cerebro, pulmón, hígado), deja de ser erradicable solo por cirugía.',
    possibleFinalOutcome: 'Hemorragia cerebral por metástasis intracraneales, insuficiencia hepática o respiratoria metastásica sin respuesta a inmunoterapia/terapia dirigida.',
  },
};

export const EXTRA_PROGRESSION_EN: Record<string, PathologyProgression> = {
  'lung-cancer': {
    stages: [
      { stage: 0, title: 'Healthy bronchial epithelium', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Intact ciliated airway lining without dysplasia or oncogenic mutations.', diagramBadge: 'Healthy tissue' },
      { stage: 1, title: 'Stage I (Localized pulmonary nodule)', timeframe: 'Months – Years', reversibility: 'reversible', mechanism: 'Tumor <3 cm without nodal spread; surgical resection achieves >75–85% cure.', diagramBadge: 'Resectable nodule' },
      { stage: 2, title: 'Stage III (Mediastinal & nodal invasion)', timeframe: 'Months undetected', reversibility: 'partial', mechanism: 'Hilar mass invading main bronchi, pleura, or mediastinal lymph nodes with atelectasis.', diagramBadge: 'Regional invasion' },
      { stage: 3, title: 'Stage IV (Distant metastases & respiratory failure)', timeframe: 'End-stage', reversibility: 'irreversible', mechanism: 'Hematogenous spread to brain, bone, liver, and adrenals with malignant effusion and cachexia.', diagramBadge: 'Metastatic · Critical' },
    ],
    irreversiblePoint: 'Multiple distant visceral metastases (Stage IV) and extensive parenchymal destruction preclude curative surgery.',
    possibleFinalOutcome: 'Refractory respiratory failure, massive hemoptysis, superior vena cava syndrome, brain metastases, or multi-organ failure.',
  },
  pneumothorax: {
    stages: [
      { stage: 0, title: 'Sealed pleural space', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Negative intrapleural pressure (-5 cmH₂O) keeps the lung fully expanded.', diagramBadge: 'Expanded lung' },
      { stage: 1, title: 'Small apical pneumothorax (<15%)', timeframe: 'Minutes – Hours', reversibility: 'reversible', mechanism: 'Small subpleural bleb rupture; often resolves with supplemental oxygen and observation.', diagramBadge: 'Small air leak' },
      { stage: 2, title: 'Complete lung collapse', timeframe: 'Hours', reversibility: 'reversible', mechanism: 'Lung retracts toward the hilum causing dyspnea and hypoxemia; fully reversible via chest tube.', diagramBadge: 'Lung collapse' },
      { stage: 3, title: 'Tension pneumothorax (Hemodynamic collapse)', timeframe: 'Minutes (Emergency)', reversibility: 'irreversible', mechanism: 'One-way air valve builds high pressure, shifting the mediastinum and kinking the venae cavae.', diagramBadge: 'Tension · Shock' },
    ],
    irreversiblePoint: 'In tension pneumothorax, vena caval compression halts venous return to the heart within minutes.',
    possibleFinalOutcome: 'Fulminant obstructive shock, severe hypoxia, and cardiac arrest without immediate needle/tube decompression.',
  },
  'pleural-effusion': {
    stages: [
      { stage: 0, title: 'Normal pleural cavity', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Balanced filtration and lymphatic drainage maintain ~10 mL of lubricating fluid.', diagramBadge: 'Clear pleura' },
      { stage: 1, title: 'Mild basal effusion', timeframe: 'Days', reversibility: 'reversible', mechanism: 'Costophrenic blunting from heart failure or early inflammation; clears with primary therapy.', diagramBadge: 'Basal fluid' },
      { stage: 2, title: 'Moderate–massive effusion / Empyema', timeframe: 'Days – Weeks', reversibility: 'partial', mechanism: 'Liters of fluid or pus passively collapse the lower lobe with fibrin loculations.', diagramBadge: 'Lung compression' },
      { stage: 3, title: 'Trapped lung & pleural sepsis', timeframe: 'Weeks undrained', reversibility: 'irreversible', mechanism: 'Fibrous peel encases the lung preventing re-expansion, or undrained empyema triggers septic shock.', diagramBadge: 'Fibrosis · Sepsis' },
    ],
    irreversiblePoint: 'Pleural fibrosis forms a rigid peel ("trapped lung") requiring surgical decortication; advanced empyema triggers systemic sepsis.',
    possibleFinalOutcome: 'Severe restrictive respiratory failure, septic shock from empyema, or cardiovascular compromise in massive effusion.',
  },
  'heart-failure': {
    stages: [
      { stage: 0, title: 'Healthy ventricular pump', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Ejection fraction >55% maintains organ perfusion and dry lungs.', diagramBadge: 'Strong pump' },
      { stage: 1, title: 'Compensated dysfunction (NYHA I–II)', timeframe: 'Years', reversibility: 'partial', mechanism: 'Early remodeling compensated neurohormonally; guideline therapy can reverse ventricular dilation.', diagramBadge: 'Compensated' },
      { stage: 2, title: 'Congestive heart failure (NYHA III)', timeframe: 'Years', reversibility: 'irreversible', mechanism: 'Cardiomegaly, pulmonary congestion, orthopnea, peripheral edema, and recurrent admissions.', diagramBadge: 'Severe congestion' },
      { stage: 3, title: 'Acute pulmonary edema & cardiogenic shock (NYHA IV)', timeframe: 'End-stage', reversibility: 'irreversible', mechanism: 'Refractory biventricular failure flooding alveoli with cardiorenal hypoperfusion and lethal arrhythmias.', diagramBadge: 'Refractory failure' },
    ],
    irreversiblePoint: 'Extensive myocardial fibrosis and severe biventricular dilation become drug-refractory (requiring LVAD or transplant).',
    possibleFinalOutcome: 'Asphyxiating acute pulmonary edema, terminal cardiogenic shock, cardiorenal failure, or sudden arrhythmic death.',
  },
  'atrial-fibrillation': {
    stages: [
      { stage: 0, title: 'Normal sinus rhythm', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Sinoatrial node coordinates regular atrial and ventricular contraction at 60–90 bpm.', diagramBadge: 'Sinus rhythm' },
      { stage: 1, title: 'Paroxysmal AF', timeframe: 'Hours – Days', reversibility: 'reversible', mechanism: 'Self-terminating bursts from pulmonary vein triggers; responsive to ablation or rhythm control.', diagramBadge: 'Paroxysmal' },
      { stage: 2, title: 'Persistent AF & atrial dilation', timeframe: 'Months – Years', reversibility: 'partial', mechanism: 'Electrical and fibrotic remodeling of the left atrium with blood stasis in the appendage.', diagramBadge: 'Atrial stasis' },
      { stage: 3, title: 'Cardioembolic stroke or tachycardia cardiomyopathy', timeframe: 'Without anticoagulation', reversibility: 'irreversible', mechanism: 'Left atrial appendage thrombus embolizes to cerebral arteries or chronic rapid rate causes heart failure.', diagramBadge: 'Embolism · Stroke' },
    ],
    irreversiblePoint: 'Advanced atrial fibrosis makes AF permanent, and embolization of an atrial clot causes permanent cerebral or mesenteric infarction.',
    possibleFinalOutcome: 'Massive fatal or disabling cardioembolic stroke, acute mesenteric ischemia, or end-stage heart failure.',
  },
  'multiple-sclerosis': {
    stages: [
      { stage: 0, title: 'Intact CNS myelin', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Oligodendrocytes sustain intact myelin sheaths for high-speed saltatory conduction.', diagramBadge: 'Healthy myelin' },
      { stage: 1, title: 'Clinically isolated / Early relapses', timeframe: 'Years 1 – 3', reversibility: 'reversible', mechanism: 'Acute inflammatory plaques with remyelination and near-complete recovery after flares.', diagramBadge: 'Reversible flare' },
      { stage: 2, title: 'Active relapsing-remitting MS', timeframe: 'Years 3 – 10', reversibility: 'partial', mechanism: 'Accumulating white-matter and spinal plaques leaving visual, sensory, and motor deficits.', diagramBadge: 'Demyelination' },
      { stage: 3, title: 'Secondary progressive MS & axonal loss', timeframe: 'Years 10 – 25+', reversibility: 'irreversible', mechanism: 'Diffuse axonal transection, brain/cord atrophy, spastic paraplegia, and bulbar dysfunction.', diagramBadge: 'Axonal atrophy' },
    ],
    irreversiblePoint: 'Once naked axons transect and astrocytic gliosis replaces oligodendrocytes, motor disability becomes permanent.',
    possibleFinalOutcome: 'Severe paralysis, recurrent urinary infections/urosepsis, or aspiration pneumonia and respiratory insufficiency in late stages.',
  },
  'brain-tumor-epilepsy': {
    stages: [
      { stage: 0, title: 'Normal brain parenchyma', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Balanced glial support without abnormal proliferation or mass effect.', diagramBadge: 'Healthy brain' },
      { stage: 1, title: 'Early glial infiltration & focal seizures', timeframe: 'Weeks – Months', reversibility: 'partial', mechanism: 'Focal cortical irritation triggering new-onset seizures and localized symptoms.', diagramBadge: 'Tumor focus' },
      { stage: 2, title: 'Expanding necrotic mass & vasogenic edema', timeframe: 'Months', reversibility: 'irreversible', mechanism: 'Central necrosis, blood–brain barrier breakdown, and ventricular compression raising ICP.', diagramBadge: 'Mass effect' },
      { stage: 3, title: 'Cerebral herniation & refractory status epilepticus', timeframe: 'Terminal stage', reversibility: 'irreversible', mechanism: 'Diffuse hemispheric invasion shifting midline structures into deep coma and brainstem compression.', diagramBadge: 'Herniation · Coma' },
    ],
    irreversiblePoint: 'Microscopic infiltration of malignant glial cells along white-matter tracts prevents complete surgical cure.',
    possibleFinalOutcome: 'Refractory intracranial hypertension, transtentorial/tonsillar herniation, and central cardiorespiratory arrest.',
  },
  appendicitis: {
    stages: [
      { stage: 0, title: 'Patent normal appendix', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Open lumen draining mucus cleanly into the cecum.', diagramBadge: 'Healthy appendix' },
      { stage: 1, title: 'Early obstructive appendicitis', timeframe: '0 – 12 hours', reversibility: 'reversible', mechanism: 'Fecalith obstruction raises luminal pressure causing mucosal edema and periumbilical pain.', diagramBadge: 'Early obstruction' },
      { stage: 2, title: 'Suppurative transmural appendicitis', timeframe: '12 – 24 hours', reversibility: 'partial', mechanism: 'Transmural bacterial invasion and pus irritating the parietal peritoneum (RLQ pain).', diagramBadge: 'Transmural pus' },
      { stage: 3, title: 'Gangrenous perforation & peritonitis', timeframe: '24 – 72 h without surgery', reversibility: 'irreversible', mechanism: 'Vascular thrombosis causes wall necrosis and free spillage of fecal bacteria into the peritoneum.', diagramBadge: 'Perforation · Sepsis' },
    ],
    irreversiblePoint: 'Arterial ischemia and gangrenous necrosis culminate in free wall perforation into the abdominal cavity.',
    possibleFinalOutcome: 'Diffuse fecal peritonitis, multiple intra-abdominal abscesses, and fatal septic shock without urgent surgery.',
  },
  'crohns-disease': {
    stages: [
      { stage: 0, title: 'Intact intestinal wall', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Balanced mucosal barrier and microbiome immune tolerance.', diagramBadge: 'Healthy mucosa' },
      { stage: 1, title: 'Aphthous mucosal inflammation', timeframe: 'Months', reversibility: 'reversible', mechanism: 'Superficial ulcers with diarrheal flares highly responsive to modern biologic therapy.', diagramBadge: 'Inflammatory flare' },
      { stage: 2, title: 'Transmural stricturing & fistulas', timeframe: 'Years', reversibility: 'partial', mechanism: 'Full-thickness fibrosis narrows the lumen creating sub-occlusions and fistulous tracts.', diagramBadge: 'Stricture + fistulas' },
      { stage: 3, title: 'Complete obstruction, perforation or short bowel', timeframe: 'Severe complication', reversibility: 'irreversible', mechanism: 'Mechanical bowel obstruction, deep abscesses, perforation, or short bowel syndrome after repeated surgeries.', diagramBadge: 'Obstruction · Sepsis' },
    ],
    irreversiblePoint: 'Consolidated transmural fibrotic strictures do not respond to anti-inflammatory drugs and require surgical resection.',
    possibleFinalOutcome: 'Bowel perforation with septic peritonitis, toxic megacolon, severe malnutrition, or elevated colorectal cancer risk.',
  },
  pancreatitis: {
    stages: [
      { stage: 0, title: 'Healthy exocrine pancreas', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Inactive proenzymes safely enter the duodenum before activation.', diagramBadge: 'Healthy pancreas' },
      { stage: 1, title: 'Mild interstitial edematous pancreatitis', timeframe: 'First 24–48 h', reversibility: 'reversible', mechanism: 'Glandular swelling without necrosis; resolves with IV fluids and bowel rest.', diagramBadge: 'Reversible edema' },
      { stage: 2, title: 'Acute necrotizing pancreatitis', timeframe: 'Days 3 – 14', reversibility: 'partial', mechanism: 'Autodigestion destroys pancreatic parenchyma and peripancreatic fat releasing cytokine storm.', diagramBadge: 'Gland necrosis' },
      { stage: 3, title: 'Infected necrosis & multi-organ failure', timeframe: 'Critical weeks', reversibility: 'irreversible', mechanism: 'Superinfected retroperitoneal necrosis triggers ARDS, acute kidney failure, DIC, and shock.', diagramBadge: 'Multi-organ failure' },
    ],
    irreversiblePoint: 'Extensive (>30–50%) superinfected pancreatic necrosis provokes overwhelming systemic inflammation.',
    possibleFinalOutcome: 'Refractory distributive/septic shock, pseudoaneurysm retroperitoneal bleed, and fatal multi-organ failure (20–40% mortality).',
  },
  'chronic-kidney-disease': {
    stages: [
      { stage: 0, title: 'Normal GFR (>90 mL/min)', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Two million nephrons clear toxins and regulate electrolytes with abundant reserve.', diagramBadge: 'Normal GFR' },
      { stage: 1, title: 'Stage G1–G2 (Early albuminuria)', timeframe: 'Years 1 – 5', reversibility: 'partial', mechanism: 'Compensatory hyperfiltration with protein leak; BP and glucose control halt progression.', diagramBadge: 'Early albuminuria' },
      { stage: 2, title: 'Stage G3–G4 (Moderate–severe CKD)', timeframe: 'Years 5 – 15', reversibility: 'irreversible', mechanism: 'GFR falls to 15–45 mL/min with anemia, resistant hypertension, acidosis, and bone disease.', diagramBadge: 'Renal fibrosis' },
      { stage: 3, title: 'Stage G5 (End-stage kidney disease · GFR <15)', timeframe: 'End-stage', reversibility: 'irreversible', mechanism: 'Shrunken fibrotic kidneys fail to excrete potassium, fluid, or urea; fatal uremia without dialysis/transplant.', diagramBadge: 'Uremia · Dialysis' },
    ],
    irreversiblePoint: 'Nephrons replaced by glomerulosclerosis never regenerate; below GFR 15 mL/min renal replacement therapy is mandatory.',
    possibleFinalOutcome: 'Lethal hyperkalemic arrhythmia, refractory pulmonary edema, uremic pericarditis/coma, or fatal cardiovascular event without dialysis/transplant.',
  },
  'diabetes-mellitus': {
    stages: [
      { stage: 0, title: 'Normal glycemic homeostasis', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Beta cells hold fasting glucose 70–99 mg/dL protecting vascular endothelium.', diagramBadge: 'Normal glucose' },
      { stage: 1, title: 'Insulin resistance & prediabetes', timeframe: 'Years 1 – 5', reversibility: 'reversible', mechanism: 'Compensatory hyperinsulinemia; lifestyle and weight interventions can fully reverse it.', diagramBadge: 'Reversible stage' },
      { stage: 2, title: 'Clinical diabetes & microangiopathy', timeframe: 'Years 5 – 15', reversibility: 'partial', mechanism: 'Chronic hyperglycemia drives retinopathy, early nephropathy, and stocking-glove neuropathy.', diagramBadge: 'Microvascular injury' },
      { stage: 3, title: 'End-organ failure & DKA / hyperosmolar coma', timeframe: 'Years uncontrolled / Crisis', reversibility: 'irreversible', mechanism: 'Blindness from proliferative retinopathy, ESRD, gangrenous diabetic foot, or major MI/stroke.', diagramBadge: 'Multi-organ damage' },
    ],
    irreversiblePoint: 'Advanced microvascular injury (glomerulosclerosis, hemorrhagic retinal neovascularization, distal arterial occlusion) leaves permanent damage.',
    possibleFinalOutcome: 'Fatal myocardial infarction or stroke, diabetic ketoacidosis/hyperosmolar coma, gangrenous foot sepsis, or end-stage kidney failure.',
  },
  'rheumatoid-arthritis': {
    stages: [
      { stage: 0, title: 'Healthy synovium', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Thin 1–2 cell synovial lining without inflammatory infiltrate or bone erosion.', diagramBadge: 'Healthy joint' },
      { stage: 1, title: 'Early synovitis (Window of opportunity)', timeframe: 'First 3 – 6 months', reversibility: 'reversible', mechanism: 'Inflammatory joint swelling before bone erosion; early DMARDs achieve clinical remission.', diagramBadge: 'Early synovitis' },
      { stage: 2, title: 'Invasive pannus & marginal bone erosions', timeframe: 'Years 1 – 5 uncontrolled', reversibility: 'irreversible', mechanism: 'Invasive synovial pannus secretes collagenases eroding bone and destroying cartilage.', diagramBadge: 'Pannus erosion' },
      { stage: 3, title: 'Ankylosing deformity & systemic disease', timeframe: 'Advanced stage', reversibility: 'irreversible', mechanism: 'Fixed subluxations (swan-neck, ulnar drift), ankylosis, rheumatoid vasculitis, interstitial lung disease, or atlantoaxial subluxation.', diagramBadge: 'Destruction + systemic' },
    ],
    irreversiblePoint: 'Established bone erosions and ligamentous disruption cause permanent joint deformity.',
    possibleFinalOutcome: 'Severe physical disability; in severe systemic disease, fibrosing interstitial lung disease, vasculitis, high CV mortality, or cervical cord compression.',
  },
  melanoma: {
    stages: [
      { stage: 0, title: 'Normal basal melanocytes', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Orderly epidermal basal melanocytes producing protective melanin.', diagramBadge: 'Healthy skin' },
      { stage: 1, title: 'Melanoma in situ (Stage 0–IA)', timeframe: 'Months', reversibility: 'reversible', mechanism: 'Radial growth confined to epidermis (<0.8 mm); surgical excision achieves >98% cure.', diagramBadge: 'In situ · Curable' },
      { stage: 2, title: 'Vertical invasive melanoma (Stage II–III)', timeframe: 'Months – Years', reversibility: 'partial', mechanism: 'Deep dermal invasion (Breslow >2 mm), ulceration, and sentinel lymph node spread.', diagramBadge: 'Dermal invasion' },
      { stage: 3, title: 'Visceral metastatic melanoma (Stage IV)', timeframe: 'Advanced stage', reversibility: 'irreversible', mechanism: 'Aggressive hematogenous metastases to brain (hemorrhagic), lungs, liver, and bone.', diagramBadge: 'Visceral metastases' },
    ],
    irreversiblePoint: 'Once melanoma breaches deep dermis and seeds lymph nodes and distant organs, surgery alone can no longer eradicate it.',
    possibleFinalOutcome: 'Hemorrhagic brain metastases, hepatic or respiratory failure if refractory to immunotherapy/targeted therapy.',
  },
};

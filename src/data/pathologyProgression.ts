import type { AppLang } from '../i18n/translations';
import { EXTRA_PROGRESSION_EN, EXTRA_PROGRESSION_ES } from './extraProgression';
import { BODY_PROFILE_PROGRESSION_EN, BODY_PROFILE_PROGRESSION_ES } from './bodyProfilePathologies';

export type DiseaseStageIndex = 0 | 1 | 2 | 3;

export interface ProgressionStage {
  stage: DiseaseStageIndex;
  title: string;
  timeframe: string;
  reversibility: 'normal' | 'reversible' | 'partial' | 'irreversible';
  mechanism: string;
  /** Short callout badge rendered inside the SVG diagram for this stage */
  diagramBadge: string;
}

export interface PathologyProgression {
  stages: [ProgressionStage, ProgressionStage, ProgressionStage, ProgressionStage];
  /** Clear medical explanation of the point of no return & possible fatal/final outcome */
  irreversiblePoint: string;
  possibleFinalOutcome: string;
}

const PROGRESSION_ES: Record<string, PathologyProgression> = {
  'ischemic-stroke': {
    stages: [
      {
        stage: 0,
        title: 'Perfusión cerebral sana',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Flujo arterial continuo (~50 mL/100g/min) mantiene el metabolismo aeróbico neuronal.',
        diagramBadge: 'Fisiología normal',
      },
      {
        stage: 1,
        title: 'Isquemia hiperaguda (Penumbra)',
        timeframe: '0 – 4,5 horas',
        reversibility: 'reversible',
        mechanism: 'La oclusión arterial reduce el flujo <20 mL/100g/min; las neuronas silencian su actividad pero siguen viables si se recanaliza.',
        diagramBadge: 'Ventana trombolítica',
      },
      {
        stage: 2,
        title: 'Infarto cortical establecido',
        timeframe: '6 – 48 horas',
        reversibility: 'partial',
        mechanism: 'Fallo de bombas iónicas, edema citotóxico masivo y necrosis neuronal irreversible del territorio de la arteria cerebral media.',
        diagramBadge: 'Necrosis + edema',
      },
      {
        stage: 3,
        title: 'Edema maligno y herniación cerebral',
        timeframe: '2 – 5 días sin control',
        reversibility: 'irreversible',
        mechanism: 'Aumento extremo de la presión intracraneal con desviación de línea media, compresión del tronco encefálico y transformación hemorrágica.',
        diagramBadge: 'Herniación · Crítico',
      },
    ],
    irreversiblePoint: 'Tras 4,5–6 horas sin reperfusión, el núcleo isquémico sufre muerte neuronal definitiva (cada minuto se pierden ~1,9 millones de neuronas).',
    possibleFinalOutcome: 'Herniación transtentorial o amigdalina con compresión bulbar, paro cardiorrespiratorio central o discapacidad neurológica severa permanente.',
  },
  alzheimer: {
    stages: [
      {
        stage: 0,
        title: 'Arquitectura cortical preservada',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Redes sinápticas hipocampales y corticales íntegras con depuración normal de proteínas.',
        diagramBadge: 'Corteza íntegra',
      },
      {
        stage: 1,
        title: 'Deterioro cognitivo leve (Fase prodrómica)',
        timeframe: 'Años 1 – 3',
        reversibility: 'partial',
        mechanism: 'Acumulación inicial de oligómeros de β-amiloide y ovillos tau en corteza entorrinal e hipocampo; fallos leves de memoria reciente.',
        diagramBadge: 'Depósito amiloide inicial',
      },
      {
        stage: 2,
        title: 'Demencia moderada (Atrofia temporoparietal)',
        timeframe: 'Años 3 – 7',
        reversibility: 'irreversible',
        mechanism: 'Pérdida masiva de neuronas colinérgicas, surcos profundos y dilatación ventricular progresiva con desorientación y afasia.',
        diagramBadge: 'Atrofia cortical activa',
      },
      {
        stage: 3,
        title: 'Atrofia cerebral terminal',
        timeframe: 'Años 8 – 12+',
        reversibility: 'irreversible',
        mechanism: 'Pérdida de hasta 30% de la masa encefálica; abolición del lenguaje, deglución y control motor con dependencia total.',
        diagramBadge: 'Atrofia irreversible',
      },
    ],
    irreversiblePoint: 'Una vez que los ovillos neurofibrilares de tau destruyen las neuronas piramidales del hipocampo y neocórtex, el tejido nervioso no se regenera.',
    possibleFinalOutcome: 'Disfagia grave con neumonía por aspiración recurrente, sepsis, desnutrición severa o complicaciones de inmovilidad como desenlace final.',
  },
  'disc-hernia': {
    stages: [
      {
        stage: 0,
        title: 'Disco intervertebral hidratado',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Núcleo pulposo rico en agua amortigua cargas axiales dentro de un anillo fibroso intacto.',
        diagramBadge: 'Disco íntegro',
      },
      {
        stage: 1,
        title: 'Abombamiento y protrusión contenida',
        timeframe: 'Semanas – Meses',
        reversibility: 'reversible',
        mechanism: 'Fisuras internas del anillo permiten abombamiento posterior leve con irritación inflamatoria reversible de la raíz nerviosa.',
        diagramBadge: 'Protrusión reversible',
      },
      {
        stage: 2,
        title: 'Extrusión discal con radiculopatía',
        timeframe: 'Aguda / Subaguda',
        reversibility: 'partial',
        mechanism: 'El núcleo pulposo rompe el anillo fibroso y comprime directamente la raíz L5/S1 causando ciática severa y pérdida de reflejos.',
        diagramBadge: 'Compresión radicular',
      },
      {
        stage: 3,
        title: 'Síndrome de cauda equina y daño axonal',
        timeframe: 'Urgencia >48 h',
        reversibility: 'irreversible',
        mechanism: 'Secuestro discal masivo ocupando el canal raquídeo con isquemia axonal permanente de las raíces sacras y denervación muscular.',
        diagramBadge: 'Daño axonal permanente',
      },
    ],
    irreversiblePoint: 'La compresión severa sostenida (>48 horas en cauda equina) provoca degeneración walleriana irreversible de los axones motores y autonómicos.',
    possibleFinalOutcome: 'Parálisis permanente del pie caído, anestesia en silla de montar e incontinencia urinaria/fecal definitiva (sin mortalidad directa salvo complicaciones infecciosas).',
  },
  'coronary-infarct': {
    stages: [
      {
        stage: 0,
        title: 'Arteria coronaria sana',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Endotelio intacto vasodilatador que asegura oxigenación miocárdica incluso en esfuerzo máximo.',
        diagramBadge: 'Flujo normal',
      },
      {
        stage: 1,
        title: 'Placa ateromatosa estable (Angina)',
        timeframe: 'Años',
        reversibility: 'reversible',
        mechanism: 'Acumulación subintimal de colesterol LDL y macrófagos que estrecha 40–60% la luz; isquemia reversible solo ante esfuerzo.',
        diagramBadge: 'Estenosis progresiva',
      },
      {
        stage: 2,
        title: 'Ruptura de placa y trombosis aguda',
        timeframe: '0 – 6 horas',
        reversibility: 'partial',
        mechanism: 'La cápsula fibrosa se fisura, forma un trombo oclusivo total y comienza la onda de necrosis desde el subendocardio hacia el epicardio.',
        diagramBadge: 'Oclusión total · IAM',
      },
      {
        stage: 3,
        title: 'Necrosis transmural y shock cardiogénico',
        timeframe: '>12 horas – Días',
        reversibility: 'irreversible',
        mechanism: 'Pérdida >40% de masa contráctil del ventrículo izquierdo, cicatrización fibrosa no contráctil, riesgo de rotura de pared libre o fibrilación ventricular.',
        diagramBadge: 'Necrosis · Fallo de bomba',
      },
    ],
    irreversiblePoint: 'Los cardiomiocitos comienzan a morir a los 20–30 minutos de isquemia total; tras 6–12 horas sin reperfusión, el infarto transmural se sustituye por cicatriz fibrosa permanente.',
    possibleFinalOutcome: 'Fibrilación ventricular (muerte súbita cardíaca), shock cardiogénico refractario, rotura miocárdica con taponamiento cardíaco o insuficiencia cardíaca terminal.',
  },
  'aortic-aneurysm': {
    stages: [
      {
        stage: 0,
        title: 'Aorta abdominal íntegra (~2 cm)',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Láminas elásticas de elastina y colágeno soportan la presión sistólica sin dilatación.',
        diagramBadge: 'Pared íntegra',
      },
      {
        stage: 1,
        title: 'Ectasia y aneurisma pequeño (3–4 cm)',
        timeframe: 'Años 1 – 4',
        reversibility: 'partial',
        mechanism: 'Degradación enzimática (metaloproteinasas) debilita la túnica media; crecimiento lento controlable con control tensional.',
        diagramBadge: 'Dilatación temprana',
      },
      {
        stage: 2,
        title: 'Aneurisma grande con trombo (>5,5 cm)',
        timeframe: 'Años 5+',
        reversibility: 'irreversible',
        mechanism: 'Según la ley de Laplace, la tensión parietal se multiplica; la pared adelgazada presenta trombo mural y riesgo inminente de fisuración.',
        diagramBadge: 'Alto riesgo de rotura',
      },
      {
        stage: 3,
        title: 'Rotura aórtica y hemorragia masiva',
        timeframe: 'Minutos',
        reversibility: 'irreversible',
        mechanism: 'Desgarro catastrófico de la pared aórtica hacia el retroperitoneo o cavidad peritoneal con exanguinación fulminante.',
        diagramBadge: 'Rotura · Shock hemorrágico',
      },
    ],
    irreversiblePoint: 'La destrucción de elastina en la capa media no es regenerable; una vez que la pared se fisura bajo presión arterial sistémica, la rotura es inminente.',
    possibleFinalOutcome: 'Shock hipovolémico fulminante por hemorragia retroperitoneal o intraperitoneal masiva (mortalidad superior al 80% si ocurre rotura extrahospitalaria).',
  },
  'pulmonary-embolism': {
    stages: [
      {
        stage: 0,
        title: 'Lecho vascular pulmonar libre',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Circulación pulmonar de baja presión oxigena toda la sangre venosa sin resistencia.',
        diagramBadge: 'Perfusión normal',
      },
      {
        stage: 1,
        title: 'Trombosis venosa y microémbolos',
        timeframe: 'Horas – Días',
        reversibility: 'reversible',
        mechanism: 'Émbolos pequeños obstruyen ramas segmentarias distales con disnea leve; totalmente lisables con anticoagulación oportuna.',
        diagramBadge: 'Obstrucción parcial',
      },
      {
        stage: 2,
        title: 'TEP submasivo con sobrecarga derecha',
        timeframe: 'Minutos – Horas',
        reversibility: 'partial',
        mechanism: 'Oclusión >30–50% del lecho pulmonar dispara hipertensión pulmonar aguda, dilatación del ventrículo derecho e infarto pulmonar.',
        diagramBadge: 'Sobrecarga VD',
      },
      {
        stage: 3,
        title: 'TEP masivo en silla de montar y colapso',
        timeframe: 'Minutos',
        reversibility: 'irreversible',
        mechanism: 'Bloqueo completo de la salida pulmonar; el ventrículo derecho claudica, el izquierdo queda vacío y sobreviene shock obstructivo.',
        diagramBadge: 'Shock obstructivo',
      },
    ],
    irreversiblePoint: 'Cuando la obstrucción supera el 60–75% del árbol arterial pulmonar, el ventrículo derecho fracasa súbitamente e impide el retorno sanguíneo al corazón izquierdo.',
    possibleFinalOutcome: 'Shock obstructivo irreversible, hipoxemia severa y paro cardiorrespiratorio en actividad eléctrica sin pulso (AESP) si no se tromboliza de inmediato.',
  },
  'copd-emphysema': {
    stages: [
      {
        stage: 0,
        title: 'Alvéolos elásticos sanos',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Retracción elástica intacta vacía completamente los alvéolos en cada espiración.',
        diagramBadge: 'Hematosis normal',
      },
      {
        stage: 1,
        title: 'Bronquiolitis inflamatoria (EPOC leve)',
        timeframe: 'Años 1 – 5',
        reversibility: 'reversible',
        mechanism: 'Inflamación por humo/tóxicos con hipersecreción mucosa; dejar la exposición frena el deterioro y recupera función parcial.',
        diagramBadge: 'Inflamación temprana',
      },
      {
        stage: 2,
        title: 'Enfisema moderado-grave (Bullas)',
        timeframe: 'Años 5 – 15',
        reversibility: 'irreversible',
        mechanism: 'Las proteasas destruyen tabiques alveolares formando bullas permanentes, atrapamiento aéreo e hipoxemia de esfuerzo.',
        diagramBadge: 'Destrucción septal',
      },
      {
        stage: 3,
        title: 'Insuficiencia respiratoria crónica y Cor Pulmonale',
        timeframe: 'Fase terminal',
        reversibility: 'irreversible',
        mechanism: 'Hipoxemia e hipercapnia permanentes, hipertensión pulmonar y fallo cardíaco derecho (cor pulmonale) con dependencia de oxígeno.',
        diagramBadge: 'Fallo respiratorio global',
      },
    ],
    irreversiblePoint: 'Las paredes alveolares y su red capilar destruidas por elastasas no se regeneran jamás, reduciendo de forma permanente la difusión de O₂ y CO₂.',
    possibleFinalOutcome: 'Insuficiencia respiratoria hipercápnica grave (narcosis por CO₂), neumotórax por rotura de bulla o insuficiencia cardíaca derecha (cor pulmonale) letal.',
  },
  asthma: {
    stages: [
      {
        stage: 0,
        title: 'Bronquio sano permeable',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Músculo liso relajado y epitelio respiratorio limpio permiten ventilación sin resistencia.',
        diagramBadge: 'Vía aérea libre',
      },
      {
        stage: 1,
        title: 'Broncoespasmo leve intermitente',
        timeframe: 'Minutos',
        reversibility: 'reversible',
        mechanism: 'Contracción reversible del músculo liso bronquial frente a alérgenos; cede rápidamente con broncodilatadores.',
        diagramBadge: 'Espasmo reversible',
      },
      {
        stage: 2,
        title: 'Crisis asmática y remodelación crónica',
        timeframe: 'Horas / Años sin control',
        reversibility: 'partial',
        mechanism: 'Edema mucoso intenso, tapones de moco espeso y engrosamiento fibroso subepitelial que limita el flujo espiratorio.',
        diagramBadge: 'Obstrucción severa',
      },
      {
        stage: 3,
        title: 'Estado asmático refractario (Tórax silente)',
        timeframe: 'Minutos – Horas',
        reversibility: 'irreversible',
        mechanism: 'Oclusión casi total de bronquiolos por tapones mucosos, fatiga de músculos respiratorios, acidosis respiratoria e hipoxia severa.',
        diagramBadge: 'Asfixia · Tórax silente',
      },
    ],
    irreversiblePoint: 'En el estado asmático grave, el agotamiento ventilatorio y los tapones mucosos generalizados impiden la entrada de aire ("tórax silente").',
    possibleFinalOutcome: 'Paro respiratorio hipóxico, acidosis respiratoria severa y paro cardíaco secundario si no se realiza ventilación mecánica urgente.',
  },
  pneumonia: {
    stages: [
      {
        stage: 0,
        title: 'Alvéolos aireados sanos',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Espacios alveolares limpios protegidos por macrófagos y aclaramiento mucociliar.',
        diagramBadge: 'Ventilación limpia',
      },
      {
        stage: 1,
        title: 'Congestión alveolar inicial',
        timeframe: 'Primeras 24 horas',
        reversibility: 'reversible',
        mechanism: 'Proliferación bacteriana y edema rico en proteínas en el lóbulo afectado; respuesta excelente a antibióticos precoces.',
        diagramBadge: 'Edema infeccioso',
      },
      {
        stage: 2,
        title: 'Consolidación lobar (Hepatización)',
        timeframe: 'Días 2 – 5',
        reversibility: 'partial',
        mechanism: 'Exudado denso de neutrófilos y fibrina solidifica el lóbulo, generando cortocircuito intrapulmonar e hipoxemia.',
        diagramBadge: 'Consolidación densa',
      },
      {
        stage: 3,
        title: 'SDRA, sepsis y necrosis abscedada',
        timeframe: 'Días sin respuesta',
        reversibility: 'irreversible',
        mechanism: 'Diseminación hematógena (bacteriemia), daño alveolar difuso bilateral (SDRA), empiema pleural y fallo multiorgánico.',
        diagramBadge: 'SDRA · Shock séptico',
      },
    ],
    irreversiblePoint: 'La progresión hacia daño alveolar difuso (SDRA) y shock séptico desencadena hipoxemia refractaria e hipoperfusión orgánica generalizada.',
    possibleFinalOutcome: 'Shock séptico refractario, síndrome de dificultad respiratoria aguda (SDRA) y fallo multiorgánico fatal.',
  },
  cirrhosis: {
    stages: [
      {
        stage: 0,
        title: 'Hígado sano homogéneo',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Lobulillos hepáticos intactos ejecutan síntesis proteica, coagulación y detoxificación.',
        diagramBadge: 'Parénquima sano',
      },
      {
        stage: 1,
        title: 'Esteatosis y fibrosis inicial (F1–F2)',
        timeframe: 'Años 1 – 5',
        reversibility: 'reversible',
        mechanism: 'Inflamación crónica activa células estrelladas hepáticas; eliminar la causa (alcohol/virus/grasa) revierte el daño.',
        diagramBadge: 'Fibrosis reversible',
      },
      {
        stage: 2,
        title: 'Cirrosis compensada (F4)',
        timeframe: 'Años 5 – 15',
        reversibility: 'irreversible',
        mechanism: 'Puentes fibrosos y nódulos regenerativos endurecen el hígado elevando la presión portal, aunque aún conserva función sintética.',
        diagramBadge: 'Cirrosis establecida',
      },
      {
        stage: 3,
        title: 'Cirrosis descompensada y fallo hepático',
        timeframe: 'Fase terminal',
        reversibility: 'irreversible',
        mechanism: 'Hipertensión portal extrema con várices esofágicas sangrantes, ascitis refractaria, encefalopatía hepática, síndrome hepatorrenal o hepatocarcinoma.',
        diagramBadge: 'Fallo hepático terminal',
      },
    ],
    irreversiblePoint: 'La distorsión vascular y cicatrización nodular avanzada (cirrosis descompensada) impide la regeneración funcional sin trasplante hepático.',
    possibleFinalOutcome: 'Hemorragia digestiva masiva por rotura de várices esofágicas, coma hepático, síndrome hepatorrenal, peritonitis bacteriana espontánea o carcinoma hepatocelular.',
  },
  'peptic-ulcer': {
    stages: [
      {
        stage: 0,
        title: 'Mucosa gástrica protegida',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Capa continua de moco alcalino y recambio epitelial neutralizan el ácido clorhídrico.',
        diagramBadge: 'Barrera intacta',
      },
      {
        stage: 1,
        title: 'Gastritis erosiva superficial',
        timeframe: 'Semanas',
        reversibility: 'reversible',
        mechanism: 'Daño superficial del epitelio sin atravesar la muscular de la mucosa; cicatriza completamente en semanas con tratamiento.',
        diagramBadge: 'Erosión superficial',
      },
      {
        stage: 2,
        title: 'Úlcera profunda en submucosa',
        timeframe: 'Meses',
        reversibility: 'partial',
        mechanism: 'Cráter excavado que expone terminaciones nerviosas y vasos submucosos con riesgo de sangrado digestivo.',
        diagramBadge: 'Cráter penetrante',
      },
      {
        stage: 3,
        title: 'Perforación libre o hemorragia arterial',
        timeframe: 'Horas (Urgencia)',
        reversibility: 'irreversible',
        mechanism: 'El cráter perfora toda la pared gástrica vertiendo contenido ácido a la cavidad peritoneal o erosiona una arteria mayor.',
        diagramBadge: 'Perforación · Peritonitis',
      },
    ],
    irreversiblePoint: 'La perforación transmural hacia el peritoneo o la erosión de la arteria gastroduodenal constituyen emergencias quirúrgicas críticas.',
    possibleFinalOutcome: 'Peritonitis química y bacteriana difusa con shock séptico, o hemorragia digestiva alta exanguinante si no se interviene de urgencia.',
  },
  gallstones: {
    stages: [
      {
        stage: 0,
        title: 'Vesícula biliar libre',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Bilis equilibrada en sales biliares y colesterol fluye libremente tras las comidas.',
        diagramBadge: 'Drenaje libre',
      },
      {
        stage: 1,
        title: 'Barro biliar y litiasis asintomática',
        timeframe: 'Años',
        reversibility: 'reversible',
        mechanism: 'Sobresaturación de colesterol forma microcristales y litos móviles que aún no obstruyen el conducto cístico.',
        diagramBadge: 'Litos móviles',
      },
      {
        stage: 2,
        title: 'Colecistitis aguda calculosa',
        timeframe: 'Horas – Días',
        reversibility: 'partial',
        mechanism: 'Cálculo impactado en el cuello vesicular provoca distensión, isquemia parietal e infección bacteriana.',
        diagramBadge: 'Obstrucción + edema',
      },
      {
        stage: 3,
        title: 'Gangrena vesicular, colangitis o pancreatitis',
        timeframe: 'Días sin cirugía',
        reversibility: 'irreversible',
        mechanism: 'Necrosis y perforación de la pared vesicular, o migración del cálculo al colédoco causando sepsis biliar o pancreatitis necrotizante.',
        diagramBadge: 'Gangrena · Sepsis biliar',
      },
    ],
    irreversiblePoint: 'La isquemia parietal progresiva culmina en necrosis gangrenosa vesicular y perforación biliar, o colangitis aguda supurativa.',
    possibleFinalOutcome: 'Peritonitis biliar generalizada, shock séptico por colangitis ascendente o pancreatitis aguda grave necrotizante potencialmente letal.',
  },
  'kidney-stones': {
    stages: [
      {
        stage: 0,
        title: 'Vía urinaria permeable',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Filtración glomerular y peristaltismo ureteral evacuan orina sin resistencia.',
        diagramBadge: 'Flujo renal normal',
      },
      {
        stage: 1,
        title: 'Microlitiasis calicial (<4 mm)',
        timeframe: 'Meses',
        reversibility: 'reversible',
        mechanism: 'Cristales de oxalato o ácido úrico nucleados en cálices; habitualmente expulsables espontáneamente con hidratación.',
        diagramBadge: 'Microcálculo calicial',
      },
      {
        stage: 2,
        title: 'Obstrucción ureteral e hidronefrosis',
        timeframe: 'Horas – Días',
        reversibility: 'partial',
        mechanism: 'Cálculo >6 mm enclavado en el uréter eleva la presión intrarrenal y dilata cálices y pelvis provocando cólico intenso.',
        diagramBadge: 'Hidronefrosis activa',
      },
      {
        stage: 3,
        title: 'Atrofia cortical renal o urosepsis',
        timeframe: 'Semanas / Horas si infectado',
        reversibility: 'irreversible',
        mechanism: 'Obstrucción crónica destruye nefronas provocando insuficiencia renal; si la orina retenida se infecta, genera pionefrosis y urosepsis fulminante.',
        diagramBadge: 'Pionefrosis · Atrofia',
      },
    ],
    irreversiblePoint: 'Tras 4–6 semanas de obstrucción completa, la destrucción de nefronas y fibrosis intersticial anula irreversiblemente la función de ese riñón; con infección, la sepsis es inmediata.',
    possibleFinalOutcome: 'Urosepsis con shock séptico letal en obstrucción infectada no drenada, o pérdida permanente de la función renal (enfermedad renal crónica terminal si es bilateral).',
  },
  osteoporosis: {
    stages: [
      {
        stage: 0,
        title: 'Densidad mineral ósea óptima',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Equilibrio entre formación osteoblástica y resorción mantiene trabéculas gruesas y conectadas.',
        diagramBadge: 'Hueso denso',
      },
      {
        stage: 1,
        title: 'Osteopenia (T-score -1,0 a -2,4)',
        timeframe: 'Años',
        reversibility: 'reversible',
        mechanism: 'Inicio del adelgazamiento trabecular; ejercicio de carga, calcio, vitamina D y manejo hormonal frenan o revierten la pérdida.',
        diagramBadge: 'Pérdida inicial',
      },
      {
        stage: 2,
        title: 'Osteoporosis establecida (T-score ≤ -2,5)',
        timeframe: 'Años sin manejo',
        reversibility: 'partial',
        mechanism: 'Desconexión de puentes trabeculares y corteza fina con microfracturas silentes bajo cargas cotidianas.',
        diagramBadge: 'Fragilidad estructural',
      },
      {
        stage: 3,
        title: 'Fractura de cadera y colapso vertebral',
        timeframe: 'Evento agudo tardío',
        reversibility: 'irreversible',
        mechanism: 'Aplastamientos vertebrales múltiples con cifosis severa o fractura proximal del fémur que condiciona inmovilidad prolongada.',
        diagramBadge: 'Colapso · Fractura grave',
      },
    ],
    irreversiblePoint: 'La pérdida arquitectónica de trabéculas completas y las fracturas vertebrales por aplastamiento producen deformidad esquelética permanente.',
    possibleFinalOutcome: 'La fractura de cadera en adultos mayores conlleva una mortalidad al año del 20–30% por tromboembolismo pulmonar, neumonía nosocomial o sepsis asociada a inmovilidad.',
  },
  osteoarthritis: {
    stages: [
      {
        stage: 0,
        title: 'Cartílago hialino intacto',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Matriz de colágeno tipo II y proteoglicanos absorbe impactos sin fricción ósea.',
        diagramBadge: 'Articulación sana',
      },
      {
        stage: 1,
        title: 'Fibrilación cartilaginosa leve (Grado I–II)',
        timeframe: 'Años 1 – 3',
        reversibility: 'partial',
        mechanism: 'Reblandecimiento superficial del cartílago; control de peso y fortalecimiento muscular estabilizan la articulación.',
        diagramBadge: 'Desgaste inicial',
      },
      {
        stage: 2,
        title: 'Pinzamiento articular y osteofitos (Grado III)',
        timeframe: 'Años 4 – 8',
        reversibility: 'irreversible',
        mechanism: 'Pérdida focal profunda del cartílago, sinovitis reactiva y formación de espolones óseos marginales.',
        diagramBadge: 'Erosión + osteofitos',
      },
      {
        stage: 3,
        title: 'Anquilosis dolorosa hueso contra hueso (Grado IV)',
        timeframe: 'Fase avanzada',
        reversibility: 'irreversible',
        mechanism: 'Desaparición total del cartílago articular, eburnación ósea subcondral, deformidad severa en varo/valgo e incapacidad de deambulación.',
        diagramBadge: 'Pérdida total · Prótesis',
      },
    ],
    irreversiblePoint: 'El cartílago hialino es avascular y no se regenera espontáneamente; en grado IV la única recuperación funcional es el reemplazo protésico total.',
    possibleFinalOutcome: 'Incapacidad motora severa, dolor crónico refractario y deterioro cardiovascular/metabólico secundario al sedentarismo forzado (no es directamente letal).',
  },
  'rotator-cuff': {
    stages: [
      {
        stage: 0,
        title: 'Tendón supraespinoso íntegro',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Fibras colágenas alineadas estabilizan la cabeza humeral durante toda la elevación del brazo.',
        diagramBadge: 'Tendón intacto',
      },
      {
        stage: 1,
        title: 'Tendinopatía y pinzamiento subacromial',
        timeframe: 'Semanas – Meses',
        reversibility: 'reversible',
        mechanism: 'Inflamación bursal y microdesgarros por sobrecarga repetitiva; totalmente reversible con fisioterapia.',
        diagramBadge: 'Tendinitis reversible',
      },
      {
        stage: 2,
        title: 'Rotura parcial o completa aguda',
        timeframe: 'Aguda / Subaguda',
        reversibility: 'partial',
        mechanism: 'Desgarro de espesor completo con brecha tendinosa, hematoma y pérdida activa de abducción del hombro.',
        diagramBadge: 'Desgarro tendinoso',
      },
      {
        stage: 3,
        title: 'Retracción masiva y artropatía por desgarro',
        timeframe: 'Meses – Años sin reparar',
        reversibility: 'irreversible',
        mechanism: 'El tendón se retrae hasta la glenoides, el vientre muscular sufre infiltración grasa irreversible (Goutallier 4) y la cabeza humeral asciende destruyendo la articulación.',
        diagramBadge: 'Atrofia grasa irreparable',
      },
    ],
    irreversiblePoint: 'Cuando el músculo supraespinoso sufre degeneración grasa avanzada (>50%) y retracción fija, la sutura tendinosa directa deja de ser viable.',
    possibleFinalOutcome: 'Hombro pseudoparalítico crónico y artropatía degenerativa glenohumeral que requiere prótesis reversa de hombro (no letal).',
  },
  'thyroid-goiter': {
    stages: [
      {
        stage: 0,
        title: 'Glándula tiroides eutiroidea',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Folículos tiroideos regulan con precisión la liberación de T3 y T4 bajo control hipofisario.',
        diagramBadge: 'Función normal',
      },
      {
        stage: 1,
        title: 'Hiperplasia difusa leve',
        timeframe: 'Meses – Años',
        reversibility: 'reversible',
        mechanism: 'Estimulación sostenida por TSH (déficit de yodo o tiroiditis precoz) agranda suavemente la glándula; reversible al corregir la causa.',
        diagramBadge: 'Hiperplasia temprana',
      },
      {
        stage: 2,
        title: 'Bocio multinodular / Hipotiroidismo clínico',
        timeframe: 'Años',
        reversibility: 'partial',
        mechanism: 'Formación de nódulos fibrosos/quísticos y caída progresiva de hormonas tiroideas con fatiga, bradicardia y compresión cervical.',
        diagramBadge: 'Nódulos + compresión',
      },
      {
        stage: 3,
        title: 'Compresión traqueal crítica o coma mixedematoso',
        timeframe: 'Descompensación severa',
        reversibility: 'irreversible',
        mechanism: 'Bocio intratorácico gigante colapsando la tráquea (estridor) o hipotiroidismo extremo no tratado con hipotermia, bradicardia extrema e hipoventilación.',
        diagramBadge: 'Emergencia endocrina',
      },
    ],
    irreversiblePoint: 'La fibrosis tiroidea extensa impide recuperar la producción hormonal propia (requiriendo levotiroxina de por vida); el coma mixedematoso es una urgencia vital.',
    possibleFinalOutcome: 'Coma mixedematoso con shock, insuficiencia respiratoria hipercápnica y arritmias fatales, o asfixia por compresión traqueal severa (o invasión en nódulos anaplásicos).',
  },
  lymphoma: {
    stages: [
      {
        stage: 0,
        title: 'Ganglio linfático normal',
        timeframe: 'Estado basal',
        reversibility: 'normal',
        mechanism: 'Linfocitos B y T en folículos ordenados vigilan antígenos sin proliferación descontrolada.',
        diagramBadge: 'Ganglio sano',
      },
      {
        stage: 1,
        title: 'Estadio I–II (Afectación ganglionar localizada)',
        timeframe: 'Meses',
        reversibility: 'reversible',
        mechanism: 'Proliferación clonal confinada a una o dos regiones ganglionares del mismo lado del diafragma; altas tasas de remisión completa con terapia.',
        diagramBadge: 'Estadio localizado',
      },
      {
        stage: 2,
        title: 'Estadio III (Diseminación bilateral y esplénica)',
        timeframe: 'Meses – Años',
        reversibility: 'partial',
        mechanism: 'Conglomerados ganglionares por encima y debajo del diafragma con compromiso del bazo y síntomas B sistémicos.',
        diagramBadge: 'Diseminación nodal',
      },
      {
        stage: 3,
        title: 'Estadio IV (Infiltración medular y fallo orgánico)',
        timeframe: 'Fase avanzada sin control',
        reversibility: 'irreversible',
        mechanism: 'Invasión difusa de médula ósea (pancitopenia), hígado o SNC, compresión de vena cava superior e inmunosupresión profunda.',
        diagramBadge: 'Infiltración sistémica',
      },
    ],
    irreversiblePoint: 'La infiltración masiva de médula ósea y órganos extraganglionares refractaria a quimioinmunoterapia provoca fallo hematopoyético e inmunológico severo.',
    possibleFinalOutcome: 'Sepsis fulminante por neutropenia severa, hemorragias por trombocitopenia, síndrome de compresión mediastínica o insuficiencia orgánica múltiple.',
  },
};

const PROGRESSION_EN: Record<string, PathologyProgression> = {
  'ischemic-stroke': {
    stages: [
      { stage: 0, title: 'Healthy cerebral perfusion', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Continuous arterial flow (~50 mL/100g/min) sustains aerobic neuronal metabolism.', diagramBadge: 'Normal physiology' },
      { stage: 1, title: 'Hyperacute ischemia (Penumbra)', timeframe: '0 – 4.5 hours', reversibility: 'reversible', mechanism: 'Arterial occlusion drops flow <20 mL/100g/min; neurons fall silent yet remain salvageable with reperfusion.', diagramBadge: 'Thrombolytic window' },
      { stage: 2, title: 'Established cortical infarction', timeframe: '6 – 48 hours', reversibility: 'partial', mechanism: 'Ion-pump failure, severe cytotoxic edema, and irreversible necrosis across the MCA territory.', diagramBadge: 'Necrosis + edema' },
      { stage: 3, title: 'Malignant edema & brain herniation', timeframe: '2 – 5 days untreated', reversibility: 'irreversible', mechanism: 'Extreme intracranial pressure shifts midline structures, compressing the brainstem with hemorrhagic transformation.', diagramBadge: 'Herniation · Critical' },
    ],
    irreversiblePoint: 'Beyond 4.5–6 hours without recanalization, the ischemic core suffers permanent neuronal death (~1.9 million neurons lost per minute).',
    possibleFinalOutcome: 'Transtentorial or tonsillar brain herniation compressing medullary centers, central cardiorespiratory arrest, or permanent severe disability.',
  },
  alzheimer: {
    stages: [
      { stage: 0, title: 'Preserved cortical architecture', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Intact hippocampal and cortical synaptic networks with normal protein clearance.', diagramBadge: 'Intact cortex' },
      { stage: 1, title: 'Mild cognitive impairment', timeframe: 'Years 1 – 3', reversibility: 'partial', mechanism: 'Early β-amyloid and tau accumulation in entorhinal cortex and hippocampus causing mild episodic memory lapses.', diagramBadge: 'Early amyloid load' },
      { stage: 2, title: 'Moderate dementia (Temporoparietal atrophy)', timeframe: 'Years 3 – 7', reversibility: 'irreversible', mechanism: 'Widespread cholinergic neuron loss, deep sulcal widening, and progressive ventricular enlargement.', diagramBadge: 'Active atrophy' },
      { stage: 3, title: 'End-stage global brain atrophy', timeframe: 'Years 8 – 12+', reversibility: 'irreversible', mechanism: 'Up to 30% brain mass loss; loss of speech, swallowing, and motor control with complete dependency.', diagramBadge: 'Irreversible atrophy' },
    ],
    irreversiblePoint: 'Once tau neurofibrillary tangles destroy hippocampal and neocortical pyramidal neurons, lost neural tissue cannot regenerate.',
    possibleFinalOutcome: 'Severe dysphagia leading to recurrent aspiration pneumonia, sepsis, malnutrition, or immobility complications as the terminal outcome.',
  },
  'disc-hernia': {
    stages: [
      { stage: 0, title: 'Hydrated intervertebral disc', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Water-rich nucleus pulposus absorbs axial loads cleanly inside an intact annulus fibrosus.', diagramBadge: 'Intact disc' },
      { stage: 1, title: 'Contained disc bulge', timeframe: 'Weeks – Months', reversibility: 'reversible', mechanism: 'Inner annular fissures allow mild posterior bulging with reversible perineural irritation.', diagramBadge: 'Reversible bulge' },
      { stage: 2, title: 'Disc extrusion with radiculopathy', timeframe: 'Acute / Subacute', reversibility: 'partial', mechanism: 'Nucleus pulposus breaches the annulus and directly compresses L5/S1 nerve roots causing sciatica.', diagramBadge: 'Root compression' },
      { stage: 3, title: 'Cauda equina syndrome & axonal loss', timeframe: 'Emergency >48 h', reversibility: 'irreversible', mechanism: 'Massive extruded fragment fills the spinal canal causing permanent sacral nerve root ischemia and denervation.', diagramBadge: 'Permanent nerve loss' },
    ],
    irreversiblePoint: 'Sustained severe compression (>48 hours in cauda equina) triggers irreversible Wallerian degeneration of motor and autonomic axons.',
    possibleFinalOutcome: 'Permanent foot-drop paralysis, saddle anesthesia, and permanent bladder/bowel incontinence (rarely fatal directly).',
  },
  'coronary-infarct': {
    stages: [
      { stage: 0, title: 'Healthy coronary artery', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Intact vasodilating endothelium delivers oxygen to myocardium even under peak exertion.', diagramBadge: 'Normal flow' },
      { stage: 1, title: 'Stable atheromatous plaque', timeframe: 'Years', reversibility: 'reversible', mechanism: 'Subintimal LDL cholesterol buildup narrows lumen 40–60%, causing reversible exertional ischemia.', diagramBadge: 'Progressive stenosis' },
      { stage: 2, title: 'Plaque rupture & acute thrombosis', timeframe: '0 – 6 hours', reversibility: 'partial', mechanism: 'Fibrous cap fissures, triggering total thrombotic occlusion and wavefront necrosis from subendocardium outward.', diagramBadge: 'Total occlusion · MI' },
      { stage: 3, title: 'Transmural necrosis & cardiogenic shock', timeframe: '>12 hours – Days', reversibility: 'irreversible', mechanism: 'Loss of >40% left ventricular mass, non-contractile fibrous scar, risk of free-wall rupture or ventricular fibrillation.', diagramBadge: 'Pump failure · Critical' },
    ],
    irreversiblePoint: 'Cardiomyocytes begin dying within 20–30 minutes of total occlusion; after 6–12 hours without reperfusion, transmural scar is permanent.',
    possibleFinalOutcome: 'Ventricular fibrillation (sudden cardiac death), refractory cardiogenic shock, myocardial rupture with tamponade, or end-stage heart failure.',
  },
  'aortic-aneurysm': {
    stages: [
      { stage: 0, title: 'Normal abdominal aorta (~2 cm)', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Elastic lamellae withstand systemic systolic blood pressure without dilation.', diagramBadge: 'Intact wall' },
      { stage: 1, title: 'Small aneurysm (3–4 cm)', timeframe: 'Years 1 – 4', reversibility: 'partial', mechanism: 'Enzymatic elastin degradation weakens the media; slow growth monitored with blood pressure control.', diagramBadge: 'Early dilation' },
      { stage: 2, title: 'Large aneurysm with mural thrombus (>5.5 cm)', timeframe: 'Years 5+', reversibility: 'irreversible', mechanism: 'Wall tension rises exponentially (Laplace law) across the thinned media with high rupture risk.', diagramBadge: 'High rupture risk' },
      { stage: 3, title: 'Aortic rupture & catastrophic hemorrhage', timeframe: 'Minutes', reversibility: 'irreversible', mechanism: 'Full-thickness wall tear into retroperitoneum or peritoneal cavity causing fulminant exsanguination.', diagramBadge: 'Rupture · Shock' },
    ],
    irreversiblePoint: 'Medial elastin loss cannot regenerate; once wall stress exceeds tensile strength, catastrophic rupture occurs.',
    possibleFinalOutcome: 'Fulminant hypovolemic shock from massive retroperitoneal or intraperitoneal hemorrhage (>80% mortality outside operating room).',
  },
  'pulmonary-embolism': {
    stages: [
      { stage: 0, title: 'Unobstructed pulmonary bed', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Low-pressure pulmonary arteries oxygenate venous return with minimal resistance.', diagramBadge: 'Normal perfusion' },
      { stage: 1, title: 'Small segmental emboli', timeframe: 'Hours – Days', reversibility: 'reversible', mechanism: 'Distal clots cause mild dyspnea and resolve cleanly with timely anticoagulation.', diagramBadge: 'Partial occlusion' },
      { stage: 2, title: 'Submassive PE & RV strain', timeframe: 'Minutes – Hours', reversibility: 'partial', mechanism: '30–50% bed occlusion triggers acute pulmonary hypertension, right ventricular dilation, and lung infarction.', diagramBadge: 'RV overload' },
      { stage: 3, title: 'Massive saddle PE & circulatory collapse', timeframe: 'Minutes', reversibility: 'irreversible', mechanism: 'Near-total outflow obstruction causes acute right heart failure, empty left ventricle, and obstructive shock.', diagramBadge: 'Obstructive shock' },
    ],
    irreversiblePoint: 'When >60–75% of pulmonary arterial flow is blocked, acute right ventricular failure halts blood return to the left heart.',
    possibleFinalOutcome: 'Irreversible obstructive shock, profound hypoxemia, and pulseless electrical activity (PEA) cardiac arrest without urgent thrombolysis.',
  },
  'copd-emphysema': {
    stages: [
      { stage: 0, title: 'Healthy elastic alveoli', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Intact elastic recoil empties alveoli completely on every exhalation.', diagramBadge: 'Normal gas exchange' },
      { stage: 1, title: 'Early airway inflammation (Mild COPD)', timeframe: 'Years 1 – 5', reversibility: 'reversible', mechanism: 'Smoke/toxin-induced bronchiolitis and mucus; smoking cessation halts progression.', diagramBadge: 'Early inflammation' },
      { stage: 2, title: 'Moderate–severe emphysema (Bullae)', timeframe: 'Years 5 – 15', reversibility: 'irreversible', mechanism: 'Proteases permanently destroy alveolar walls forming air-trapping bullae and exertional hypoxemia.', diagramBadge: 'Septal destruction' },
      { stage: 3, title: 'Chronic respiratory failure & Cor Pulmonale', timeframe: 'End-stage', reversibility: 'irreversible', mechanism: 'Permanent hypoxemia, CO₂ retention, pulmonary hypertension, and right-sided heart failure requiring oxygen.', diagramBadge: 'Respiratory failure' },
    ],
    irreversiblePoint: 'Destroyed alveolar septa and pulmonary capillaries never regenerate, permanently reducing gas-exchange surface.',
    possibleFinalOutcome: 'Hypercapnic respiratory failure (CO₂ narcosis), tension pneumothorax from bullae rupture, or fatal right heart failure (cor pulmonale).',
  },
  asthma: {
    stages: [
      { stage: 0, title: 'Open healthy bronchiole', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Relaxed airway smooth muscle and clean mucosa allow effortless airflow.', diagramBadge: 'Clear airway' },
      { stage: 1, title: 'Mild intermittent bronchospasm', timeframe: 'Minutes', reversibility: 'reversible', mechanism: 'Reversible smooth-muscle contraction triggered by allergens; resolves promptly with bronchodilators.', diagramBadge: 'Reversible spasm' },
      { stage: 2, title: 'Acute exacerbation & airway remodeling', timeframe: 'Hours / Years uncontrolled', reversibility: 'partial', mechanism: 'Marked mucosal edema, thick mucus plugs, and subepithelial fibrosis restrict expiratory flow.', diagramBadge: 'Severe obstruction' },
      { stage: 3, title: 'Refractory status asthmaticus (Silent chest)', timeframe: 'Minutes – Hours', reversibility: 'irreversible', mechanism: 'Widespread mucus plugging blocks distal airways, causing respiratory muscle exhaustion, acidosis, and severe hypoxia.', diagramBadge: 'Asphyxia · Silent chest' },
    ],
    irreversiblePoint: 'In severe status asthmaticus, ventilatory fatigue and diffuse mucus plugging halt air movement ("silent chest").',
    possibleFinalOutcome: 'Hypoxic respiratory arrest, severe respiratory acidosis, and secondary cardiac arrest without emergency mechanical ventilation.',
  },
  pneumonia: {
    stages: [
      { stage: 0, title: 'Clear air-filled alveoli', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Alveoli remain sterile and dry via macrophages and mucociliary clearance.', diagramBadge: 'Clean ventilation' },
      { stage: 1, title: 'Early alveolar congestion', timeframe: 'First 24 hours', reversibility: 'reversible', mechanism: 'Bacterial proliferation and protein-rich edema; responds rapidly to early antibiotics.', diagramBadge: 'Infectious edema' },
      { stage: 2, title: 'Lobar consolidation (Hepatization)', timeframe: 'Days 2 – 5', reversibility: 'partial', mechanism: 'Neutrophils and fibrin pack the affected lobe, creating intrapulmonary shunt and hypoxemia.', diagramBadge: 'Dense consolidation' },
      { stage: 3, title: 'ARDS, sepsis & necrotizing abscess', timeframe: 'Days uncontrolled', reversibility: 'irreversible', mechanism: 'Bacteremia, bilateral diffuse alveolar damage (ARDS), pleural empyema, and multi-organ dysfunction.', diagramBadge: 'ARDS · Septic shock' },
    ],
    irreversiblePoint: 'Progression to bilateral ARDS and septic shock leads to refractory hypoxemia and widespread organ hypoperfusion.',
    possibleFinalOutcome: 'Refractory septic shock, acute respiratory distress syndrome (ARDS), and fatal multi-organ failure.',
  },
  cirrhosis: {
    stages: [
      { stage: 0, title: 'Healthy homogeneous liver', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Intact hepatic lobules perform protein synthesis, clotting factor production, and detoxification.', diagramBadge: 'Healthy parenchyma' },
      { stage: 1, title: 'Steatosis & early fibrosis (F1–F2)', timeframe: 'Years 1 – 5', reversibility: 'reversible', mechanism: 'Chronic injury activates stellate cells; removing the trigger (alcohol/virus/fat) reverses early scarring.', diagramBadge: 'Reversible fibrosis' },
      { stage: 2, title: 'Compensated cirrhosis (F4)', timeframe: 'Years 5 – 15', reversibility: 'irreversible', mechanism: 'Fibrous bridges and regenerative nodules stiffen the liver and raise portal pressure while synthetic function holds.', diagramBadge: 'Established cirrhosis' },
      { stage: 3, title: 'Decompensated cirrhosis & liver failure', timeframe: 'End-stage', reversibility: 'irreversible', mechanism: 'Severe portal hypertension with bleeding esophageal varices, refractory ascites, hepatic encephalopathy, or hepatocarcinoma.', diagramBadge: 'End-stage liver failure' },
    ],
    irreversiblePoint: 'Advanced nodular scarring and vascular distortion (decompensated cirrhosis) cannot revert to normal architecture without liver transplantation.',
    possibleFinalOutcome: 'Massive variceal gastrointestinal hemorrhage, hepatic coma, hepatorenal syndrome, spontaneous bacterial peritonitis, or hepatocellular carcinoma.',
  },
  'peptic-ulcer': {
    stages: [
      { stage: 0, title: 'Protected gastric mucosa', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Continuous bicarbonate-rich mucus layer shields epithelium from hydrochloric acid.', diagramBadge: 'Intact barrier' },
      { stage: 1, title: 'Superficial erosive gastritis', timeframe: 'Weeks', reversibility: 'reversible', mechanism: 'Shallow epithelial injury sparing muscularis mucosae; heals completely with acid suppression and H. pylori eradication.', diagramBadge: 'Superficial erosion' },
      { stage: 2, title: 'Deep submucosal ulcer crater', timeframe: 'Months', reversibility: 'partial', mechanism: 'Excavated crater exposes submucosal nerves and vessels with risk of upper GI bleeding.', diagramBadge: 'Penetrating crater' },
      { stage: 3, title: 'Free perforation or arterial hemorrhage', timeframe: 'Hours (Emergency)', reversibility: 'irreversible', mechanism: 'Full-thickness gastric wall breach spills acid into peritoneum or erodes a major artery.', diagramBadge: 'Perforation · Peritonitis' },
    ],
    irreversiblePoint: 'Transmural perforation into the peritoneal cavity or gastroduodenal artery erosion is an immediate surgical emergency.',
    possibleFinalOutcome: 'Diffuse chemical/bacterial peritonitis with septic shock, or exsanguinating upper GI hemorrhage if untreated.',
  },
  gallstones: {
    stages: [
      { stage: 0, title: 'Stone-free gallbladder', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Balanced bile flows freely into the duodenum after meals.', diagramBadge: 'Free drainage' },
      { stage: 1, title: 'Biliary sludge & silent stones', timeframe: 'Years', reversibility: 'reversible', mechanism: 'Cholesterol supersaturation forms mobile stones without cystic duct obstruction.', diagramBadge: 'Mobile stones' },
      { stage: 2, title: 'Acute calculous cholecystitis', timeframe: 'Hours – Days', reversibility: 'partial', mechanism: 'Impacted neck stone causes gallbladder distension, wall ischemia, and bacterial infection.', diagramBadge: 'Obstruction + edema' },
      { stage: 3, title: 'Gallbladder gangrene, cholangitis or pancreatitis', timeframe: 'Days without surgery', reversibility: 'irreversible', mechanism: 'Wall necrosis and perforation, or common bile duct stone triggering ascending biliary sepsis or necrotizing pancreatitis.', diagramBadge: 'Gangrene · Sepsis' },
    ],
    irreversiblePoint: 'Progressive wall ischemia culminates in gangrenous necrosis/perforation or acute suppurative cholangitis.',
    possibleFinalOutcome: 'Generalized biliary peritonitis, septic shock from ascending cholangitis, or potentially fatal necrotizing acute pancreatitis.',
  },
  'kidney-stones': {
    stages: [
      { stage: 0, title: 'Patent urinary tract', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Glomerular filtration and ureteral peristalsis clear urine effortlessly.', diagramBadge: 'Normal flow' },
      { stage: 1, title: 'Small calyceal stone (<4 mm)', timeframe: 'Months', reversibility: 'reversible', mechanism: 'Mineral crystals in renal calyces usually pass spontaneously with hydration.', diagramBadge: 'Small calyceal stone' },
      { stage: 2, title: 'Ureteral obstruction & hydronephrosis', timeframe: 'Hours – Days', reversibility: 'partial', mechanism: 'Impacted stone (>6 mm) raises intrarenal pressure and dilates the renal pelvis causing severe colic.', diagramBadge: 'Active hydronephrosis' },
      { stage: 3, title: 'Renal cortical atrophy or urosepsis', timeframe: 'Weeks / Hours if infected', reversibility: 'irreversible', mechanism: 'Chronic blockage destroys nephrons irreversibly; superinfected obstruction triggers pyonephrosis and fulminant urosepsis.', diagramBadge: 'Pyonephrosis · Atrophy' },
    ],
    irreversiblePoint: 'After 4–6 weeks of complete obstruction, nephron loss and fibrosis permanently destroy kidney function; if infected, sepsis develops within hours.',
    possibleFinalOutcome: 'Lethal septic shock (obstructive urosepsis) if undrained, or permanent loss of renal function (end-stage kidney disease if bilateral).',
  },
  osteoporosis: {
    stages: [
      { stage: 0, title: 'Optimal bone mineral density', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Balanced osteoblast/osteoclast remodeling maintains thick interconnected trabeculae.', diagramBadge: 'Dense bone' },
      { stage: 1, title: 'Osteopenia (T-score -1.0 to -2.4)', timeframe: 'Years', reversibility: 'reversible', mechanism: 'Early trabecular thinning; weight-bearing exercise, calcium, vitamin D, and therapy halt or reverse loss.', diagramBadge: 'Early bone loss' },
      { stage: 2, title: 'Established osteoporosis (T-score ≤ -2.5)', timeframe: 'Years untreated', reversibility: 'partial', mechanism: 'Disconnected trabecular bridges and thin cortex predispose to silent microfractures.', diagramBadge: 'Structural fragility' },
      { stage: 3, title: 'Hip fracture & vertebral collapse', timeframe: 'Late acute event', reversibility: 'irreversible', mechanism: 'Multiple wedge vertebral collapses causing severe kyphosis or proximal femur fracture causing prolonged immobility.', diagramBadge: 'Collapse · Major fracture' },
    ],
    irreversiblePoint: 'Complete loss of trabecular struts and vertebral compression collapses cause permanent skeletal deformity.',
    possibleFinalOutcome: 'Hip fractures in older adults carry a 20–30% 1-year mortality rate driven by pulmonary embolism, pneumonia, or immobility-related sepsis.',
  },
  osteoarthritis: {
    stages: [
      { stage: 0, title: 'Intact hyaline cartilage', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Type II collagen matrix cushions joint loads with near-zero friction.', diagramBadge: 'Healthy joint' },
      { stage: 1, title: 'Early cartilage fibrillation (Grade I–II)', timeframe: 'Years 1 – 3', reversibility: 'partial', mechanism: 'Superficial softening of cartilage; weight control and strength training stabilize progression.', diagramBadge: 'Early wear' },
      { stage: 2, title: 'Joint-space narrowing & osteophytes (Grade III)', timeframe: 'Years 4 – 8', reversibility: 'irreversible', mechanism: 'Deep focal cartilage loss, reactive synovitis, and marginal bony spurs.', diagramBadge: 'Erosion + osteophytes' },
      { stage: 3, title: 'Bone-on-bone painful ankylosis (Grade IV)', timeframe: 'Advanced stage', reversibility: 'irreversible', mechanism: 'Complete cartilage disappearance, subchondral bone eburnation, severe varus/valgus deformity, and loss of ambulation.', diagramBadge: 'Total loss · Arthroplasty' },
    ],
    irreversiblePoint: 'Avascular hyaline cartilage cannot regenerate; in Grade IV disease, total knee arthroplasty is the only way to restore mechanical function.',
    possibleFinalOutcome: 'Severe motor disability, refractory chronic pain, and secondary cardiovascular/metabolic decline from immobility (not directly fatal).',
  },
  'rotator-cuff': {
    stages: [
      { stage: 0, title: 'Intact supraspinatus tendon', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Aligned collagen fibers stabilize the humeral head throughout arm elevation.', diagramBadge: 'Intact tendon' },
      { stage: 1, title: 'Tendinopathy & impingement', timeframe: 'Weeks – Months', reversibility: 'reversible', mechanism: 'Subacromial bursitis and overload microtears; fully reversible with targeted physiotherapy.', diagramBadge: 'Reversible tendinitis' },
      { stage: 2, title: 'Acute partial or full-thickness tear', timeframe: 'Acute / Subacute', reversibility: 'partial', mechanism: 'Full-thickness fiber gap with hematoma and active loss of arm abduction.', diagramBadge: 'Tendon tear' },
      { stage: 3, title: 'Massive retraction & cuff tear arthropathy', timeframe: 'Months – Years unrepaired', reversibility: 'irreversible', mechanism: 'Tendon retracts to the glenoid, muscle undergoes irreversible fatty infiltration (Goutallier 4), and humeral head migrates upward destroying the joint.', diagramBadge: 'Irreparable fatty atrophy' },
    ],
    irreversiblePoint: 'Once fatty muscle degeneration exceeds 50% with fixed retraction, primary tendon repair is no longer viable.',
    possibleFinalOutcome: 'Chronic pseudoparalytic shoulder and glenohumeral arthritis requiring reverse shoulder arthroplasty (non-fatal).',
  },
  'thyroid-goiter': {
    stages: [
      { stage: 0, title: 'Euthyroid healthy gland', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Thyroid follicles tightly regulate T3/T4 release under pituitary TSH control.', diagramBadge: 'Normal function' },
      { stage: 1, title: 'Mild diffuse hyperplasia', timeframe: 'Months – Years', reversibility: 'reversible', mechanism: 'Sustained TSH stimulation (iodine deficiency or early thyroiditis) softly enlarges the gland; reversible when corrected.', diagramBadge: 'Early hyperplasia' },
      { stage: 2, title: 'Multinodular goiter / Overt hypothyroidism', timeframe: 'Years', reversibility: 'partial', mechanism: 'Fibrotic/cystic nodules form alongside falling thyroid hormone levels, bradycardia, and neck fullness.', diagramBadge: 'Nodules + compression' },
      { stage: 3, title: 'Critical tracheal compression or myxedema coma', timeframe: 'Severe decompensation', reversibility: 'irreversible', mechanism: 'Giant substernal goiter narrowing the trachea (stridor), or extreme untreated hypothyroidism causing hypothermia, hypoventilation, and shock.', diagramBadge: 'Endocrine emergency' },
    ],
    irreversiblePoint: 'Extensive thyroid fibrosis eliminates endogenous hormone synthesis permanently (lifelong levothyroxine required); myxedema coma is life-threatening.',
    possibleFinalOutcome: 'Myxedema coma with shock, hypercapnic respiratory failure, and fatal arrhythmias, or airway obstruction in massive compressive/anaplastic disease.',
  },
  lymphoma: {
    stages: [
      { stage: 0, title: 'Normal lymph node', timeframe: 'Baseline', reversibility: 'normal', mechanism: 'Orderly B- and T-cell follicles perform immune surveillance without clonal expansion.', diagramBadge: 'Healthy node' },
      { stage: 1, title: 'Stage I–II (Localized nodal disease)', timeframe: 'Months', reversibility: 'reversible', mechanism: 'Clonal proliferation limited to 1–2 nodal regions on one side of the diaphragm; high complete-remission rates with therapy.', diagramBadge: 'Localized stage' },
      { stage: 2, title: 'Stage III (Bilateral & splenic spread)', timeframe: 'Months – Years', reversibility: 'partial', mechanism: 'Nodal conglomerates above and below the diaphragm with splenic involvement and systemic B symptoms.', diagramBadge: 'Nodal spread' },
      { stage: 3, title: 'Stage IV (Marrow infiltration & organ failure)', timeframe: 'Advanced uncontrolled', reversibility: 'irreversible', mechanism: 'Diffuse bone marrow invasion (pancytopenia), liver/CNS spread, superior vena cava compression, and severe immunosuppression.', diagramBadge: 'Systemic infiltration' },
    ],
    irreversiblePoint: 'Chemo-refractory marrow and extranodal organ infiltration leads to severe hematopoietic and immune failure.',
    possibleFinalOutcome: 'Fulminant neutropenic sepsis, thrombocytopenic hemorrhage, mediastinal compression syndrome, or multi-organ failure.',
  },
};

export function getPathologyProgression(id: string, lang: AppLang): PathologyProgression {
  if (lang === 'es' || lang === 'pt') {
    return (
      PROGRESSION_ES[id] ??
      EXTRA_PROGRESSION_ES[id] ??
      BODY_PROFILE_PROGRESSION_ES[id] ??
      PROGRESSION_ES['coronary-infarct']
    );
  }
  return (
    PROGRESSION_EN[id] ??
    EXTRA_PROGRESSION_EN[id] ??
    BODY_PROFILE_PROGRESSION_EN[id] ??
    PROGRESSION_EN['coronary-infarct']
  );
}

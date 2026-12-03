import type { AppLang } from '../../i18n/translations';
import {
  NORMAL_PATHOLOGY_MODIFIERS,
  type BrainActivityMode,
  type EndocrineAxisMode,
  type LocomotorMode,
  type PathologySimModifiers,
} from './types';

export interface ResolvedPathologySimulation {
  supported: boolean;
  circulatory: boolean;
  respiratory: boolean;
  nervous: boolean;
  digestive: boolean;
  urinary: boolean;
  endocrine: boolean;
  lymphatic: boolean;
  locomotor: boolean;
  bpm: number;
  rpm: number;
  brainMode: BrainActivityMode;
  endocrineAxis: EndocrineAxisMode;
  locomotorMode: LocomotorMode;
  modifiers: PathologySimModifiers;
  summaryEs: string;
  summaryEn: string;
}

const STAGE_SEVERITY: Record<0 | 1 | 2 | 3, number> = {
  0: 0,
  1: 0.35,
  2: 0.72,
  3: 1.0,
};

export const SUPPORTED_PATHOLOGY_SIM_IDS = new Set([
  // Cardiovascular (5)
  'coronary-infarct',
  'atrial-fibrillation',
  'heart-failure',
  'aortic-aneurysm',
  'pulmonary-embolism',
  // Respiratory (6)
  'copd-emphysema',
  'asthma',
  'pneumonia',
  'lung-cancer',
  'pneumothorax',
  'pleural-effusion',
  // Nervous (5)
  'ischemic-stroke',
  'brain-tumor-epilepsy',
  'alzheimer',
  'multiple-sclerosis',
  'disc-hernia',
  // Digestive (6)
  'peptic-ulcer',
  'gallstones',
  'cirrhosis',
  'appendicitis',
  'crohns-disease',
  'pancreatitis',
  // Urinary (2)
  'kidney-stones',
  'chronic-kidney-disease',
  // Endocrine (2)
  'diabetes-mellitus',
  'thyroid-goiter',
  // Lymphoid (1)
  'lymphoma',
  // Locomotor, Skeletal, Joints & Skin (5)
  'rotator-cuff',
  'osteoporosis',
  'osteoarthritis',
  'rheumatoid-arthritis',
  'melanoma',
  // Female & Pediatric (6)
  'breast-cancer',
  'endometriosis-fibroids',
  'pcos',
  'pregnancy-physiology',
  'pediatric-bronchiolitis',
  'pediatric-vsd',
]);

export function hasPathologySimulation(pathologyId: string): boolean {
  return SUPPORTED_PATHOLOGY_SIM_IDS.has(pathologyId);
}

/**
 * Resolves exact 3D physiological simulation parameters for any pathology + 4D disease stage (0..3).
 * Stage 0 always represents normal baseline physiology so scrubbing 0 -> 1 -> 2 -> 3 shows real progression!
 */
export function resolvePathologySimulation(
  pathologyId: string,
  stage: 0 | 1 | 2 | 3,
): ResolvedPathologySimulation | null {
  if (!SUPPORTED_PATHOLOGY_SIM_IDS.has(pathologyId)) return null;
  const sev = STAGE_SEVERITY[stage];
  const base: PathologySimModifiers = {
    ...NORMAL_PATHOLOGY_MODIFIERS,
    pathologyId,
    stage,
  };
  const make = (
    p: Partial<ResolvedPathologySimulation> & {
      modifiers: PathologySimModifiers;
      summaryEs: string;
      summaryEn: string;
    },
  ): ResolvedPathologySimulation => ({
    supported: true,
    circulatory: false,
    respiratory: false,
    nervous: false,
    digestive: false,
    urinary: false,
    endocrine: false,
    lymphatic: false,
    locomotor: false,
    bpm: 72,
    rpm: 14,
    brainMode: 'global',
    endocrineAxis: 'stress',
    locomotorMode: 'gait',
    ...p,
  });

  const raw = resolveInner(pathologyId, sev, base, make);
  if (!raw) return null;
  return {
    supported: true,
    circulatory: false,
    respiratory: false,
    nervous: false,
    digestive: false,
    urinary: false,
    endocrine: false,
    lymphatic: false,
    locomotor: false,
    bpm: 72,
    rpm: 14,
    brainMode: 'global',
    endocrineAxis: 'stress',
    locomotorMode: 'gait',
    ...raw,
  };
}

function resolveInner(
  pathologyId: string,
  sev: number,
  base: PathologySimModifiers,
  make: (
    p: Partial<ResolvedPathologySimulation> & {
      modifiers: PathologySimModifiers;
      summaryEs: string;
      summaryEn: string;
    },
  ) => ResolvedPathologySimulation,
): (Partial<ResolvedPathologySimulation> & {
  modifiers: PathologySimModifiers;
  summaryEs: string;
  summaryEn: string;
}) | null {
  switch (pathologyId) {
    case 'coronary-infarct': {
      const bpm = Math.round(72 + sev * 48);
      const occ = Math.round(sev * 92);
      return {
        supported: true,
        circulatory: true,
        respiratory: false,
        nervous: false,
        bpm,
        rpm: 14,
        brainMode: 'global',
        modifiers: {
          ...base,
          cardiacMode: sev > 0 ? 'infarct' : 'normal',
          contractility: 1 - sev * 0.55,
          arterialFlowScale: 1 - sev * 0.38,
          occludedPathIds: sev > 0 ? ['coronaryLeft'] : [],
          occlusionFactor: sev * 0.92,
          ischemicSeverity: sev,
        },
        summaryEs:
          sev === 0
            ? 'Flujo coronario permeable · Ritmo sinusal normal (72 LPM)'
            : `Oclusión coronaria izq. ${occ}% · Elevación ST · Hipocinesia ventricular (${bpm} LPM)`,
        summaryEn:
          sev === 0
            ? 'Patent coronary flow · Normal sinus rhythm (72 BPM)'
            : `Left coronary occlusion ${occ}% · ST elevation · Ventricular hypokinesia (${bpm} BPM)`,
      };
    }

    case 'atrial-fibrillation': {
      const bpm = Math.round(72 + sev * 72);
      return {
        supported: true,
        circulatory: true,
        respiratory: false,
        nervous: false,
        bpm,
        rpm: 14,
        brainMode: 'global',
        modifiers: {
          ...base,
          cardiacMode: sev > 0 ? 'afib' : 'normal',
          contractility: 1 - sev * 0.28,
          arterialFlowScale: 1 - sev * 0.22,
          ischemicSeverity: sev * 0.45,
        },
        summaryEs:
          sev === 0
            ? 'Ritmo sinusal regular · Contracción auricular coordinada (72 LPM)'
            : `Temblor auricular caótico · R-R irregular sin onda P · Taquiarritmia (~${bpm} LPM)`,
        summaryEn:
          sev === 0
            ? 'Regular sinus rhythm · Coordinated atrial kick (72 BPM)'
            : `Chaotic atrial quivering · Irregularly irregular ECG, absent P-waves (~${bpm} BPM)`,
      };
    }

    case 'heart-failure': {
      const bpm = Math.round(72 + sev * 40);
      const ef = Math.round(62 - sev * 37);
      return {
        supported: true,
        circulatory: true,
        respiratory: sev >= 0.7,
        nervous: false,
        bpm,
        rpm: Math.round(14 + sev * 10),
        brainMode: 'global',
        modifiers: {
          ...base,
          cardiacMode: sev > 0 ? 'failure' : 'normal',
          contractility: 1 - sev * 0.68,
          arterialFlowScale: 1 - sev * 0.55,
          ischemicSeverity: sev * 0.5,
        },
        summaryEs:
          sev === 0
            ? 'Fracción de eyección normal (~62%) · Perfusión sistémica óptima'
            : `FEVI reducida (~${ef}%) · Contracción ventricular débil · Flujo enlentecido (${bpm} LPM)`,
        summaryEn:
          sev === 0
            ? 'Normal ejection fraction (~62%) · Optimal systemic perfusion'
            : `Reduced LVEF (~${ef}%) · Weakened systolic squeeze · Sluggish flow (${bpm} BPM)`,
      };
    }

    case 'aortic-aneurysm': {
      const bpm = Math.round(74 + sev * 36);
      return {
        supported: true,
        circulatory: true,
        respiratory: false,
        nervous: false,
        bpm,
        rpm: 14,
        brainMode: 'global',
        modifiers: {
          ...base,
          cardiacMode: sev > 0 ? 'aneurysm' : 'normal',
          contractility: 1 + sev * 0.12,
          arterialFlowScale: 1 + sev * 0.22,
          aorticStress: sev,
        },
        summaryEs:
          sev === 0
            ? 'Flujo aórtico laminar normal · Pared elástica estable'
            : `Sobrecarga pulsátil en aorta descendente · Tensión parietal elevada (${bpm} LPM)`,
        summaryEn:
          sev === 0
            ? 'Normal laminar aortic flow · Stable elastic wall'
            : `High-pressure bounding pulses in descending aorta · Elevated wall stress (${bpm} BPM)`,
      };
    }

    case 'pulmonary-embolism': {
      const bpm = Math.round(72 + sev * 60);
      const rpm = Math.round(14 + sev * 16);
      return {
        supported: true,
        circulatory: true,
        respiratory: true,
        nervous: false,
        bpm,
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          cardiacMode: sev > 0 ? 'infarct' : 'normal',
          contractility: 1 - sev * 0.25,
          occludedPathIds: sev > 0 ? ['pulmonaryArteryLeft', 'pulmonaryArteryRight'] : [],
          occlusionFactor: sev * 0.9,
          ischemicSeverity: sev * 0.55,
          leftLungScale: 1 - sev * 0.2,
          rightLungScale: 1 - sev * 0.2,
        },
        summaryEs:
          sev === 0
            ? 'Perfusión pulmonar bilateral normal · Ventilación calmada'
            : `Bloqueo en arterias pulmonares · Taquicardia (${bpm} LPM) + Taquipnea (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Normal bilateral pulmonary perfusion · Calm ventilation'
            : `Pulmonary artery obstruction · Tachycardia (${bpm} BPM) + Tachypnea (${rpm} RPM)`,
      };
    }

    case 'copd-emphysema': {
      const rpm = Math.round(14 + sev * 12);
      return {
        supported: true,
        circulatory: false,
        respiratory: true,
        nervous: false,
        bpm: 78,
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          inspRatio: 0.42 - sev * 0.16, // down to 0.26 -> 74% prolonged expiration!
          lungHyperinflation: sev * 0.58,
          leftLungScale: 1 - sev * 0.35,
          rightLungScale: 1 - sev * 0.35,
          leftAirflowScale: 1 - sev * 0.45,
          rightAirflowScale: 1 - sev * 0.45,
        },
        summaryEs:
          sev === 0
            ? 'Ventilación elástica normal (14 RPM · relación I:E 1:1.4)'
            : `Hiperinsuflación + atrapamiento aéreo · Espiración prolongada obstructiva (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Normal elastic ventilation (14 RPM · I:E ratio 1:1.4)'
            : `Hyperinflation + air trapping · Prolonged obstructed expiration (${rpm} RPM)`,
      };
    }

    case 'asthma': {
      const rpm = Math.round(14 + sev * 15);
      return {
        supported: true,
        circulatory: false,
        respiratory: true,
        nervous: false,
        bpm: Math.round(74 + sev * 32),
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          inspRatio: 0.42 - sev * 0.15,
          lungHyperinflation: sev * 0.32,
          leftLungScale: 1 - sev * 0.3,
          rightLungScale: 1 - sev * 0.3,
          leftAirflowScale: 1 - sev * 0.58,
          rightAirflowScale: 1 - sev * 0.58,
        },
        summaryEs:
          sev === 0
            ? 'Bronquios permeables · Flujo aéreo sin resistencia'
            : `Broncoespasmo agudo · Flujo aéreo reducido y espiración forzada (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Patent bronchi · Unobstructed airflow'
            : `Acute bronchospasm · Restricted airflow & prolonged forced expiration (${rpm} RPM)`,
      };
    }

    case 'pneumonia': {
      const rpm = Math.round(14 + sev * 13);
      return {
        supported: true,
        circulatory: false,
        respiratory: true,
        nervous: false,
        bpm: Math.round(76 + sev * 30),
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          rightLungScale: 1 - sev * 0.62,
          leftLungScale: 1 + sev * 0.22,
          rightAirflowScale: 1 - sev * 0.72,
          leftAirflowScale: 1 + sev * 0.15,
          ischemicSeverity: sev * 0.65,
        },
        summaryEs:
          sev === 0
            ? 'Expansión pulmonar simétrica bilateral (14 RPM)'
            : `Consolidación en pulmón derecho · Hipoventilación derecha y compensación izq. (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Symmetric bilateral lung expansion (14 RPM)'
            : `Right lung consolidation · Reduced right ventilation & left compensation (${rpm} RPM)`,
      };
    }

    case 'lung-cancer': {
      const rpm = Math.round(14 + sev * 10);
      return {
        supported: true,
        circulatory: false,
        respiratory: true,
        nervous: false,
        bpm: 80,
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          leftLungScale: 1 - sev * 0.55,
          rightLungScale: 1 + sev * 0.18,
          leftAirflowScale: 1 - sev * 0.68,
          leftLungCollapse: sev * 0.22,
        },
        summaryEs:
          sev === 0
            ? 'Árbol bronquial izquierdo permeable · Ventilación simétrica'
            : `Obstrucción bronquial izquierda · Restricción expansiva izquierda (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Patent left bronchial tree · Symmetric ventilation'
            : `Left bronchial obstruction · Restricted left lung expansion (${rpm} RPM)`,
      };
    }

    case 'pneumothorax': {
      const rpm = Math.round(14 + sev * 16);
      return {
        supported: true,
        circulatory: false,
        respiratory: true,
        nervous: false,
        bpm: Math.round(75 + sev * 45),
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          rightLungScale: 1 - sev * 0.88,
          rightLungCollapse: sev * 0.85,
          rightAirflowScale: 1 - sev * 0.9,
          leftLungScale: 1 + sev * 0.28,
          leftAirflowScale: 1 + sev * 0.2,
        },
        summaryEs:
          sev === 0
            ? 'Presión pleural negativa conservada · Ambos pulmones expandidos'
            : `Colapso pulmonar derecho progresivo · Hiperventilación compensatoria (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Intact negative pleural pressure · Both lungs expanded'
            : `Progressive right lung collapse · Compensatory hyperventilation (${rpm} RPM)`,
      };
    }

    case 'pleural-effusion': {
      const rpm = Math.round(14 + sev * 12);
      return {
        supported: true,
        circulatory: false,
        respiratory: true,
        nervous: false,
        bpm: 82,
        rpm,
        brainMode: 'global',
        modifiers: {
          ...base,
          leftLungScale: 1 - sev * 0.72,
          leftLungCollapse: sev * 0.48,
          leftAirflowScale: 1 - sev * 0.7,
          rightLungScale: 1 + sev * 0.22,
        },
        summaryEs:
          sev === 0
            ? 'Espacio pleural libre · Expansión basal completa'
            : `Compresión basal por derrame pleural · Expansión izquierda restringida (${rpm} RPM)`,
        summaryEn:
          sev === 0
            ? 'Clear pleural space · Full basal expansion'
            : `Basal compression from pleural effusion · Restricted left expansion (${rpm} RPM)`,
      };
    }

    case 'ischemic-stroke': {
      return {
        supported: true,
        circulatory: true,
        respiratory: false,
        nervous: true,
        bpm: Math.round(74 + sev * 24),
        rpm: 14,
        brainMode: 'language',
        modifiers: {
          ...base,
          occludedPathIds: sev > 0 ? ['arteryCarotidLeft'] : [],
          occlusionFactor: sev * 0.92,
          neuralMode: sev > 0 ? 'stroke' : 'normal',
          neuralSeverity: sev,
        },
        summaryEs:
          sev === 0
            ? 'Perfusión cerebral bilateral íntegra · Actividad cortical simétrica'
            : `Isquemia carotídea izquierda · Silencio cortical + penumbra hipóxica hemisférica`,
        summaryEn:
          sev === 0
            ? 'Intact bilateral cerebral perfusion · Symmetric cortical activity'
            : `Left carotid occlusion · Hemispheric cortical silence + hypoxic penumbra ring`,
      };
    }

    case 'brain-tumor-epilepsy': {
      return {
        supported: true,
        circulatory: false,
        respiratory: false,
        nervous: true,
        bpm: Math.round(76 + sev * 38),
        rpm: 16,
        brainMode: 'global',
        modifiers: {
          ...base,
          neuralMode: sev > 0 ? 'epilepsy' : 'normal',
          neuralSeverity: sev,
        },
        summaryEs:
          sev === 0
            ? 'Ritmo cortical basal estable (~10 Hz) · Sin descargas paroxísticas'
            : `Tormenta epiléptica hipersíncrona frontal-temporal · Descargas motoras (>36 Hz)`,
        summaryEn:
          sev === 0
            ? 'Stable baseline cortical rhythm (~10 Hz) · No paroxysmal discharges'
            : `Hypersynchronous fronto-temporal epileptic storm · Rapid motor discharges (>36 Hz)`,
      };
    }

    case 'alzheimer': {
      return {
        supported: true,
        circulatory: false,
        respiratory: false,
        nervous: true,
        bpm: 70,
        rpm: 14,
        brainMode: 'memory',
        modifiers: {
          ...base,
          neuralMode: sev > 0 ? 'alzheimer' : 'normal',
          neuralSeverity: sev,
        },
        summaryEs:
          sev === 0
            ? 'Conectoma hipocampal y temporal denso · Ondas cognitivas normales'
            : `Pérdida sináptica temporal-límbica progresiva · Enlentecimiento EEG (~${(10 - sev * 5.8).toFixed(1)} Hz)`,
        summaryEn:
          sev === 0
            ? 'Dense hippocampal & temporal connectome · Normal cognitive rhythms'
            : `Progressive temporal-limbic synaptic dimming · EEG slowing (~${(10 - sev * 5.8).toFixed(1)} Hz)`,
      };
    }

    case 'multiple-sclerosis': {
      return {
        supported: true,
        circulatory: false,
        respiratory: false,
        nervous: true,
        bpm: 72,
        rpm: 14,
        brainMode: 'motor',
        modifiers: {
          ...base,
          neuralMode: sev > 0 ? 'ms' : 'normal',
          neuralSeverity: sev,
        },
        summaryEs:
          sev === 0
            ? 'Conducción saltatoria mielinizada rápida en médula y vías ópticas'
            : `Bloqueo de conducción desmielinizante · Impulsos enlentecidos e intermitentes`,
        summaryEn:
          sev === 0
            ? 'Fast myelinated saltatory conduction in spinal & optic tracts'
            : `Demyelinating conduction block · Slowed, stuttering action potentials`,
      };
    }

    case 'disc-hernia': {
      return make({
        nervous: true,
        bpm: 78,
        rpm: 15,
        brainMode: 'motor',
        modifiers: {
          ...base,
          neuralMode: sev > 0 ? 'sciatica' : 'normal',
          neuralSeverity: sev,
        },
        summaryEs:
          sev === 0
            ? 'Raíces nerviosas lumbares libres · Conducción ciática fisiológica'
            : `Irritación radicular L4-L5 · Descargas ectópicas dolorosas por el nervio ciático`,
        summaryEn:
          sev === 0
            ? 'Uncompressed lumbar nerve roots · Normal sciatic conduction'
            : `L4-L5 nerve root compression · Ectopic nociceptive bursts along sciatic nerve`,
      });
    }

    // === DIGESTIVE (6) ===
    case 'peptic-ulcer':
      return make({
        digestive: true,
        modifiers: { ...base, digestiveMode: sev > 0 ? 'ulcer' : 'normal', digestiveSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Mucosa gástrica íntegra · Peristalsis normal'
            : `Lesión erosiva mucosa gástrica (${Math.round(sev * 100)}%) · Hipersecreción ácida local`,
        summaryEn:
          sev === 0
            ? 'Intact gastric mucosa · Normal peristalsis'
            : `Gastric mucosal ulceration (${Math.round(sev * 100)}%) · Focal acid inflammation`,
      });

    case 'gallstones':
      return make({
        digestive: true,
        modifiers: { ...base, digestiveMode: sev > 0 ? 'gallstones' : 'normal', digestiveSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Vía biliar permeable · Drenaje biliar normal al duodeno'
            : `Cálculo biliar obstructivo · Flujo biliar reducido ${Math.round(sev * 92)}%`,
        summaryEn:
          sev === 0
            ? 'Patent bile duct · Normal bile drainage to duodenum'
            : `Obstructive gallstone · Bile outflow reduced ${Math.round(sev * 92)}%`,
      });

    case 'cirrhosis':
      return make({
        digestive: true,
        modifiers: { ...base, digestiveMode: sev > 0 ? 'cirrhosis' : 'normal', digestiveSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Parénquima hepático liso · Flujo venoso portal libre'
            : `Fibrosis nodular hepática · Hipertensión y congestión venosa portal`,
        summaryEn:
          sev === 0
            ? 'Smooth hepatic parenchyma · Free portal venous inflow'
            : `Nodular hepatic fibrosis · Portal venous hypertension & congestion`,
      });

    case 'appendicitis':
      return make({
        digestive: true,
        modifiers: { ...base, digestiveMode: sev > 0 ? 'appendicitis' : 'normal', digestiveSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Apéndice vermiforme sin inflamación · Tránsito cecal normal'
            : `Inflamación y tumefacción aguda del apéndice · Riesgo de perforación`,
        summaryEn:
          sev === 0
            ? 'Uninflamed appendix · Normal cecal transit'
            : `Acute appendiceal swelling & focal inflammation · Perforation risk`,
      });

    case 'crohns-disease':
      return make({
        digestive: true,
        modifiers: { ...base, digestiveMode: sev > 0 ? 'crohns' : 'normal', digestiveSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Pared intestinal uniforme · Peristalsis coordinada'
            : `Inflamación transmural en parches · Hipermotilidad espasmódica intestinal`,
        summaryEn:
          sev === 0
            ? 'Uniform bowel wall · Coordinated peristalsis'
            : `Patchy skip-lesion bowel inflammation · Spasmodic hypermotility`,
      });

    case 'pancreatitis':
      return make({
        digestive: true,
        modifiers: { ...base, digestiveMode: sev > 0 ? 'pancreatitis' : 'normal', digestiveSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Conducto pancreático permeable · Secreción enzimática normal'
            : `Obstrucción ductal pancreática · Inflamación glandular y autodigestión`,
        summaryEn:
          sev === 0
            ? 'Patent pancreatic duct · Normal enzyme secretion'
            : `Pancreatic duct obstruction · Glandular inflammation & enzymatic stasis`,
      });

    // === URINARY (2) ===
    case 'kidney-stones':
      return make({
        urinary: true,
        modifiers: { ...base, urinaryMode: sev > 0 ? 'kidney-stones' : 'normal', urinarySeverity: sev },
        summaryEs:
          sev === 0
            ? 'Uréteres permeables · Peristalsis ureteral bilateral normal'
            : `Cálculo impactado en uréter izquierdo · Obstrucción urinaria e hidronefrosis`,
        summaryEn:
          sev === 0
            ? 'Patent ureters · Normal bilateral ureteral peristalsis'
            : `Left ureteral calculus · Urinary outflow blockage & hydronephrosis`,
      });

    case 'chronic-kidney-disease': {
      const gfr = Math.round(105 - sev * 88);
      return make({
        urinary: true,
        modifiers: { ...base, urinaryMode: sev > 0 ? 'ckd' : 'normal', urinarySeverity: sev },
        summaryEs:
          sev === 0
            ? 'Filtración glomerular conservada (TFG ~105 mL/min)'
            : `Insuficiencia renal progresiva · TFG reducida a ~${gfr} mL/min`,
        summaryEn:
          sev === 0
            ? 'Preserved glomerular filtration (eGFR ~105 mL/min)'
            : `Progressive renal decline · eGFR reduced to ~${gfr} mL/min`,
      });
    }

    // === ENDOCRINE (2) ===
    case 'diabetes-mellitus':
      return make({
        endocrine: true,
        endocrineAxis: 'metabolic',
        modifiers: { ...base, endocrineMode: sev > 0 ? 'diabetes' : 'normal', endocrineSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Secreción pancreática de insulina equilibrada · Glucemia estable'
            : `Déficit insulínico pancreático · Hiperglucemia sostenida en eje portal`,
        summaryEn:
          sev === 0
            ? 'Balanced pancreatic insulin secretion · Stable glycemia'
            : `Pancreatic insulin deficit · Sustained portal/systemic hyperglycemia`,
      });

    case 'thyroid-goiter':
      return make({
        endocrine: true,
        endocrineAxis: 'thyroid',
        modifiers: { ...base, endocrineMode: sev > 0 ? 'goiter' : 'normal', endocrineSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Glándula tiroides normotrófica · Eje HPT equilibrado'
            : `Hipertrofia tiroidea progresiva (bocio) · Disfunción del eje tiroideo`,
        summaryEn:
          sev === 0
            ? 'Normal thyroid volume · Balanced HPT axis'
            : `Progressive thyroid hypertrophy (goiter) · Altered thyroid hormone axis`,
      });

    // === LYMPHOID (1) ===
    case 'lymphoma':
      return make({
        lymphatic: true,
        modifiers: { ...base, lymphMode: sev > 0 ? 'lymphoma' : 'normal', lymphSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Drenaje linfático fluido · Ganglios de tamaño normal'
            : `Adenopatía hipermetabólica progresiva · Congestión del drenaje linfático`,
        summaryEn:
          sev === 0
            ? 'Free lymphatic drainage · Normal lymph node size'
            : `Progressive hypermetabolic lymphadenopathy · Impaired lymph drainage`,
      });

    // === LOCOMOTOR, SKELETAL, JOINTS & SKIN (5) ===
    case 'rotator-cuff':
      return make({
        locomotor: true,
        locomotorMode: 'upper',
        modifiers: { ...base, locomotorModePatho: sev > 0 ? 'rotator-cuff' : 'normal', locomotorSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Manguito rotador íntegro · Activación EMG equilibrada en hombro'
            : `Desgarro e inflamación del supraespinoso derecho · Déficit abductor`,
        summaryEn:
          sev === 0
            ? 'Intact rotator cuff · Balanced shoulder EMG activation'
            : `Right supraspinatus tear & focal inflammation · Abduction deficit`,
      });

    case 'osteoporosis': {
      const bmd = Math.round(100 - sev * 48);
      return make({
        locomotor: true,
        locomotorMode: 'marrow',
        modifiers: { ...base, locomotorModePatho: sev > 0 ? 'osteoporosis' : 'normal', locomotorSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Densidad mineral ósea normal (100%) · Trabéculas intactas'
            : `Porosidad trabecular progresiva · Densidad ósea ~${bmd}% y riesgo de fractura`,
        summaryEn:
          sev === 0
            ? 'Normal bone mineral density (100%) · Intact trabeculae'
            : `Progressive trabecular porosity · Bone density ~${bmd}% & fracture risk`,
      });
    }

    case 'osteoarthritis':
      return make({
        locomotor: true,
        locomotorMode: 'gait',
        modifiers: { ...base, locomotorModePatho: sev > 0 ? 'osteoarthritis' : 'normal', locomotorSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Cartílago articular liso · Carga mecánica amortiguada en rodillas'
            : `Desgaste condral y fricción articular severa bajo carga en rodilla`,
        summaryEn:
          sev === 0
            ? 'Smooth articular cartilage · Cushioned mechanical knee load'
            : `Chondral wear & high-friction joint stress in knee under load`,
      });

    case 'rheumatoid-arthritis':
      return make({
        locomotor: true,
        locomotorMode: 'upper',
        modifiers: { ...base, locomotorModePatho: sev > 0 ? 'rheumatoid' : 'normal', locomotorSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Membrana sinovial sin inflamación · Articulaciones móviles'
            : `Sinovitis inflamatoria autoinmune bilateral en extremidad superior`,
        summaryEn:
          sev === 0
            ? 'Uninflamed synovium · Free upper-limb joint mobility'
            : `Bilateral autoimmune synovitis flare across upper-limb joints`,
      });

    case 'melanoma':
      return make({
        locomotor: true,
        locomotorMode: 'thermal',
        modifiers: { ...base, locomotorModePatho: sev > 0 ? 'melanoma' : 'normal', locomotorSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Termorregulación cutánea homogénea · Sin lesión melanocítica'
            : `Lesión melanocítica asimétrica hipervascularizada · Invasión dérmica`,
        summaryEn:
          sev === 0
            ? 'Uniform cutaneous thermoregulation · No melanocytic lesion'
            : `Asymmetric hypervascular melanocytic lesion · Dermal invasion`,
      });

    // === FEMALE & PEDIATRIC (6) ===
    case 'breast-cancer':
      return make({
        lymphatic: true,
        modifiers: { ...base, lymphMode: sev > 0 ? 'lymphoma' : 'normal', lymphSeverity: sev * 0.85 },
        summaryEs:
          sev === 0
            ? 'Glándula mamaria sana · Drenaje linfático axilar libre'
            : `Carcinoma ductal en mama izquierda · Diseminación linfática axilar (${Math.round(sev * 100)} %)`,
        summaryEn:
          sev === 0
            ? 'Healthy mammary gland · Clear axillary lymph drainage'
            : `Left breast ductal carcinoma · Axillary lymphatic drainage involvement (${Math.round(sev * 100)}%)`,
      });

    case 'endometriosis-fibroids':
      return make({
        endocrine: true,
        endocrineAxis: 'metabolic',
        modifiers: { ...base, endocrineSeverity: sev },
        summaryEs:
          sev === 0
            ? 'Útero, trompas y ovarios sanos · Pelvis femenina libre'
            : `Nódulos miomatosos uterinos e implantes endometriósicos pélvicos activos`,
        summaryEn:
          sev === 0
            ? 'Healthy uterus, tubes & ovaries · Clear female pelvis'
            : `Uterine fibroid nodules & active pelvic endometriosis implants`,
      });

    case 'pcos':
      return make({
        endocrine: true,
        endocrineAxis: 'metabolic',
        modifiers: { ...base, endocrineMode: sev > 0 ? 'diabetes' : 'normal', endocrineSeverity: sev * 0.7 },
        summaryEs:
          sev === 0
            ? 'Ciclo ovulatorio equilibrado · Eje hipófisis–ovario normal'
            : `Ovarios poliquísticos bilaterales · Anovulación y resistencia a la insulina`,
        summaryEn:
          sev === 0
            ? 'Balanced ovulatory cycle · Normal pituitary–ovarian axis'
            : `Bilateral polycystic ovaries · Anovulation & insulin resistance`,
      });

    case 'pregnancy-physiology': {
      const bpm = Math.round(75 + sev * 20);
      const rpm = Math.round(15 + sev * 5);
      return make({
        circulatory: true,
        respiratory: sev >= 0.7,
        bpm,
        rpm,
        modifiers: {
          ...base,
          arterialFlowScale: 1 + sev * 0.35,
          contractility: 1 + sev * 0.12,
        },
        summaryEs:
          sev === 0
            ? 'Estado basal no gestante · Útero intrapélvico (75 LPM)'
            : `Gestación · Útero en expansión + latido fetal (~145 LPM) + gasto materno +${Math.round(sev * 38)} % (${bpm} LPM)`,
        summaryEn:
          sev === 0
            ? 'Non-pregnant baseline · Intrapelvic uterus (75 BPM)'
            : `Pregnancy · Gravid uterus + fetal heartbeat (~145 BPM) + maternal output +${Math.round(sev * 38)}% (${bpm} BPM)`,
      });
    }

    case 'pediatric-bronchiolitis': {
      const rpm = Math.round(24 + sev * 22);
      const bpm = Math.round(102 + sev * 32);
      return make({
        respiratory: true,
        bpm,
        rpm,
        modifiers: {
          ...base,
          inspRatio: 0.40 - sev * 0.14,
          lungHyperinflation: sev * 0.42,
          leftLungScale: 1 - sev * 0.32,
          rightLungScale: 1 - sev * 0.32,
          leftAirflowScale: 1 - sev * 0.56,
          rightAirflowScale: 1 - sev * 0.56,
        },
        summaryEs:
          sev === 0
            ? 'Ventilación pediátrica basal normal (~24 RPM)'
            : `Bronquiolitis infantil · Taquipnea (${rpm} RPM), sibilancias y espiración prolongada`,
        summaryEn:
          sev === 0
            ? 'Normal baseline pediatric ventilation (~24 RPM)'
            : `Pediatric bronchiolitis · Tachypnea (${rpm} RPM), wheezing & prolonged expiration`,
      });
    }

    case 'pediatric-vsd': {
      const bpm = Math.round(102 + sev * 38);
      const rpm = Math.round(24 + sev * 14);
      return make({
        circulatory: true,
        respiratory: sev >= 0.65,
        bpm,
        rpm,
        modifiers: {
          ...base,
          contractility: 1 + sev * 0.15,
          arterialFlowScale: 1 + sev * 0.28,
          ischemicSeverity: sev * 0.35,
        },
        summaryEs:
          sev === 0
            ? 'Tabique ventricular infantil íntegro (~102 LPM)'
            : `Shunt izquierda–derecha intracardíaco · Hiperaflujo pulmonar y taquicardia pediátrica (${bpm} LPM)`,
        summaryEn:
          sev === 0
            ? 'Intact pediatric ventricular septum (~102 BPM)'
            : `Intracardiac left-to-right shunt · Pulmonary overcirculation & tachycardia (${bpm} BPM)`,
      });
    }

    default:
      return null;
  }
}

export function getPathologySimSummary(sim: ResolvedPathologySimulation, lang: AppLang): string {
  return lang === 'es' ? sim.summaryEs : sim.summaryEn;
}

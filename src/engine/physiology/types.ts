import type { BodyProfile } from './bodyMorph.js';

export type BrainActivityMode = 'global' | 'vision' | 'language' | 'motor' | 'memory';
export type EndocrineAxisMode = 'stress' | 'metabolic' | 'thyroid' | 'circadian';
export type LocomotorMode = 'gait' | 'upper' | 'core' | 'marrow' | 'thermal';

export const BRAIN_MODE_INDEX: Record<BrainActivityMode, number> = {
  global: 0,
  vision: 1,
  language: 2,
  motor: 3,
  memory: 4,
};

export const ENDOCRINE_AXIS_INDEX: Record<EndocrineAxisMode, number> = {
  stress: 0,
  metabolic: 1,
  thyroid: 2,
  circadian: 3,
};

export const LOCOMOTOR_MODE_INDEX: Record<LocomotorMode, number> = {
  gait: 0,
  upper: 1,
  core: 2,
  marrow: 3,
  thermal: 4,
};

export type CardiacPathologyMode = 'normal' | 'afib' | 'infarct' | 'failure' | 'aneurysm';
export type NeuralPathologyMode = 'normal' | 'stroke' | 'epilepsy' | 'alzheimer' | 'ms' | 'sciatica';
export type DigestivePathologyMode = 'normal' | 'ulcer' | 'gallstones' | 'cirrhosis' | 'appendicitis' | 'crohns' | 'pancreatitis';
export type UrinaryPathologyMode = 'normal' | 'kidney-stones' | 'ckd';
export type EndocrinePathologyMode = 'normal' | 'diabetes' | 'goiter';
export type LymphPathologyMode = 'normal' | 'lymphoma';
export type LocomotorPathologyMode = 'normal' | 'rotator-cuff' | 'osteoporosis' | 'osteoarthritis' | 'rheumatoid' | 'melanoma';

export const NEURAL_PATHOLOGY_INDEX: Record<NeuralPathologyMode, number> = {
  normal: 0,
  stroke: 1,
  epilepsy: 2,
  alzheimer: 3,
  ms: 4,
  sciatica: 5,
};

export const DIGESTIVE_PATHOLOGY_INDEX: Record<DigestivePathologyMode, number> = {
  normal: 0,
  ulcer: 1,
  gallstones: 2,
  cirrhosis: 3,
  appendicitis: 4,
  crohns: 5,
  pancreatitis: 6,
};

export const URINARY_PATHOLOGY_INDEX: Record<UrinaryPathologyMode, number> = {
  normal: 0,
  'kidney-stones': 1,
  ckd: 2,
};

export const ENDOCRINE_PATHOLOGY_INDEX: Record<EndocrinePathologyMode, number> = {
  normal: 0,
  diabetes: 1,
  goiter: 2,
};

export const LYMPH_PATHOLOGY_INDEX: Record<LymphPathologyMode, number> = {
  normal: 0,
  lymphoma: 1,
};

export const LOCOMOTOR_PATHOLOGY_INDEX: Record<LocomotorPathologyMode, number> = {
  normal: 0,
  'rotator-cuff': 1,
  osteoporosis: 2,
  osteoarthritis: 3,
  rheumatoid: 4,
  melanoma: 5,
};

export interface PathologySimModifiers {
  pathologyId: string | null;
  stage: 0 | 1 | 2 | 3;
  // Circulatory
  cardiacMode: CardiacPathologyMode;
  contractility: number;
  arterialFlowScale: number;
  occludedPathIds: string[];
  occlusionFactor: number;
  ischemicSeverity: number;
  aorticStress: number;
  // Respiratory
  inspRatio: number;
  leftLungScale: number;
  rightLungScale: number;
  lungHyperinflation: number;
  leftLungCollapse: number;
  rightLungCollapse: number;
  leftAirflowScale: number;
  rightAirflowScale: number;
  // Nervous
  neuralMode: NeuralPathologyMode;
  neuralSeverity: number;
  // Digestive
  digestiveMode: DigestivePathologyMode;
  digestiveSeverity: number;
  // Urinary
  urinaryMode: UrinaryPathologyMode;
  urinarySeverity: number;
  // Endocrine
  endocrineMode: EndocrinePathologyMode;
  endocrineSeverity: number;
  // Lymphatic
  lymphMode: LymphPathologyMode;
  lymphSeverity: number;
  // Locomotor & Skin
  locomotorModePatho: LocomotorPathologyMode;
  locomotorSeverity: number;
}

export const NORMAL_PATHOLOGY_MODIFIERS: PathologySimModifiers = {
  pathologyId: null,
  stage: 0,
  cardiacMode: 'normal',
  contractility: 1.0,
  arterialFlowScale: 1.0,
  occludedPathIds: [],
  occlusionFactor: 0,
  ischemicSeverity: 0,
  aorticStress: 0,
  inspRatio: 0.42,
  leftLungScale: 1.0,
  rightLungScale: 1.0,
  lungHyperinflation: 0,
  leftLungCollapse: 0,
  rightLungCollapse: 0,
  leftAirflowScale: 1.0,
  rightAirflowScale: 1.0,
  neuralMode: 'normal',
  neuralSeverity: 0,
  digestiveMode: 'normal',
  digestiveSeverity: 0,
  urinaryMode: 'normal',
  urinarySeverity: 0,
  endocrineMode: 'normal',
  endocrineSeverity: 0,
  lymphMode: 'normal',
  lymphSeverity: 0,
  locomotorModePatho: 'normal',
  locomotorSeverity: 0,
};

export type PhysiologyPresetId = 'rest' | 'exercise' | 'meditation';

export type PhysiologySystemKey =
  | 'circulatory'
  | 'respiratory'
  | 'nervous'
  | 'digestive'
  | 'urinary'
  | 'endocrine'
  | 'lymphatic'
  | 'locomotor';

export interface PhysiologyConfig {
  bodyProfile: BodyProfile;
  playing: boolean;
  speed: number; // 0.25 .. 2.0
  circulatory: boolean;
  respiratory: boolean;
  nervous: boolean;
  digestive: boolean;
  urinary: boolean;
  endocrine: boolean;
  lymphatic: boolean;
  locomotor: boolean;
  bpm: number; // 45 .. 160
  rpm: number; // 8 .. 32
  brainMode: BrainActivityMode;
  endocrineAxis: EndocrineAxisMode;
  locomotorMode: LocomotorMode;
  showParticles: boolean;
  showVesselGuides: boolean;
  pathology: PathologySimModifiers;
}

export const DEFAULT_PHYSIOLOGY_CONFIG: PhysiologyConfig = {
  bodyProfile: 'male',
  playing: false,
  speed: 1.0,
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
  showParticles: true,
  showVesselGuides: true,
  pathology: { ...NORMAL_PATHOLOGY_MODIFIERS },
};

export interface PhysiologyTelemetry {
  heartPhase: 'atrial_systole' | 'ventricular_systole' | 'diastole' | 'fibrillation';
  ecgSample: number;
  breathPhase: 'inspiration' | 'expiration';
  lungVolumePct: number;
  brainWaveHz: number;
  // Phase 4 & 5 telemetry
  giMotilityCpm: number; // peristaltic cycles/min
  gfrMlMin: number; // glomerular filtration rate (normal ~105 mL/min)
  bladderFillPct: number; // 0..100
  bladderPhase: 'filling' | 'voiding';
  lymphDrainPct: number; // 0..100
  emgLoadPct: number; // 0..100
  skinTempC: number; // 36.4..38.2 C
}

export interface OrganAnchor {
  center: [number, number, number];
  min: [number, number, number];
  max: [number, number, number];
}

export interface PathwayAnchor {
  system:
    | 'circulatory'
    | 'respiratory'
    | 'nervous'
    | 'digestive'
    | 'urinary'
    | 'endocrine'
    | 'lymphatic'
    | 'locomotor';
  kind: string;
  points: [number, number, number][];
}

export interface BrainNodeAnchor {
  lobe: 'frontal' | 'parietal' | 'temporal' | 'occipital' | 'limbic' | 'cerebellum';
  pos: [number, number, number];
}

export interface LymphNodeAnchor {
  zone: string;
  pos: [number, number, number];
}

export interface PhysiologyAnchorsData {
  generatedFrom: string;
  organs: Record<string, OrganAnchor>;
  pathways: Record<string, PathwayAnchor>;
  brainNodes: BrainNodeAnchor[];
  lymphNodes: LymphNodeAnchor[];
}

import fs from 'fs';
import path from 'path';
import { Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const DATA_DIR = path.resolve('public/anatomy-data/1.2.0');
const OUT_FILE = path.resolve('src/data/physiologyAnchors.json');

const manifest = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'manifest.json'), 'utf8'));

// Index structures & parent->children tree
const byId = new Map();
const childrenOf = new Map();
for (const s of manifest.structures) {
  byId.set(s.id, s);
  if (s.parent) {
    if (!childrenOf.has(s.parent)) childrenOf.set(s.parent, []);
    childrenOf.get(s.parent).push(s.id);
  }
}

function collectMeshes(rootId, includeChildren = true) {
  const result = [];
  const stack = [rootId];
  const seen = new Set();
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    const s = byId.get(id);
    if (!s) continue;
    if (s.meshes) result.push(...s.meshes);
    if (includeChildren) {
      const ch = childrenOf.get(id);
      if (ch) for (const c of ch) stack.push(c);
    }
  }
  return result;
}

function chunkIndexForMesh(meshIdx) {
  for (let i = 0; i < manifest.chunks.length; i++) {
    const c = manifest.chunks[i];
    if (meshIdx >= c.meshStart && meshIdx < c.meshStart + c.meshCount) return i;
  }
  return -1;
}

// Target organs (bounding boxes & centroids)
const ORGAN_SPECS = {
  heart: { id: 'cardiovascular.heart', children: true },
  leftAtrium: { id: 'cardiovascular.left_atrium', children: true },
  rightAtrium: { id: 'cardiovascular.right_atrium', children: true },
  leftVentricle: { id: 'cardiovascular.left_ventricle', children: true },
  rightVentricle: { id: 'cardiovascular.right_ventricle', children: true },
  leftLung: { id: 'visceral.left_lung', children: true },
  rightLung: { id: 'visceral.right_lung', children: true },
  diaphragm: { id: 'muscular.diaphragm', children: true },
  thoracicSkeleton: { id: 'skeletal.thoracic_skeleton', children: true },
  brain: { id: 'nervous.brain', children: true },
  cerebrum: { id: 'nervous.cerebrum', children: true },
  frontalLobe: { id: 'nervous.frontal_lobe', children: true },
  parietalLobe: { id: 'nervous.parietal_lobe', children: true },
  temporalLobe: { id: 'nervous.temporal_lobe', children: true },
  occipitalLobe: { id: 'nervous.occipital_lobe', children: true },
  limbicLobe: { id: 'nervous.limbic_lobe', children: true },
  cerebellum: { id: 'nervous.cerebellum', children: true },
  brainstem: { id: 'nervous.brainstem', children: true },
  spinalCord: { id: 'nervous.spinal_cord', children: true },
  // Digestive
  oesophagus: { id: 'visceral.oesophagus', children: true },
  stomach: { id: 'visceral.stomach', children: true },
  duodenum: { id: 'visceral.duodenum', children: true },
  jejunum: { id: 'visceral.jejunum', children: true },
  colon: { id: 'visceral.colon', children: true },
  liver: { id: 'visceral.liver', children: true },
  gallbladder: { id: 'visceral.gallbladder', children: true },
  pancreas: { id: 'visceral.pancreas', children: true },
  appendix: { id: 'visceral.vermiform_appendix', children: true },
  // Urinary
  kidneyLeft: { id: 'visceral.kidney_l', children: true },
  kidneyRight: { id: 'visceral.kidney_r', children: true },
  bladder: { id: 'visceral.urinary_bladder', children: true },
  // Endocrine
  hypophysis: { id: 'visceral.hypophysis', children: true },
  pineal: { id: 'visceral.pineal_gland', children: true },
  thyroid: { id: 'visceral.thyroid_gland', children: true },
  adrenalLeft: { id: 'visceral.suprarenal_gland_l', children: true },
  adrenalRight: { id: 'visceral.suprarenal_gland_r', children: true },
  // Lymphoid
  thymus: { id: 'lymphoid.thymus', children: true },
  spleen: { id: 'lymphoid.spleen', children: true },
  // Locomotor & Skeletal
  supraspinatusRight: { id: 'muscular.supraspinatus_muscle_r', children: true },
  kneeJoint: { id: 'joints.knee_joint', children: true },
  kneeLeft: { id: 'joints.articular_capsule_of_knee_joint_l', children: true },
  kneeRight: { id: 'joints.articular_capsule_of_knee_joint_r', children: true },
  lumbarVertebrae: { id: 'skeletal.lumbar_vertebrae', children: true },
  pelvis: { id: 'skeletal.bones_of_pelvic_girdle', children: true },
  sternum: { id: 'skeletal.sternum', children: true },
  femurLeft: { id: 'skeletal.femur_l', children: true },
  femurRight: { id: 'skeletal.femur_r', children: true },
  mandible: { id: 'skeletal.mandible', children: true },
  upperLimbJoints: { id: 'joints.joints_of_upper_limb', children: true },
};

// Target 3D pathways: each segment is { id, dir, bins, children? }
// Coordinate system: +Y up, +Z anterior, +X patient left
const PATH_SPECS = {
  // === CIRCULATORY: SYSTEMIC ARTERIES (OXYGENATED, RED) ===
  aortaDescending: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.left_ventricle', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.ascending_aorta', dir: 'y-up', bins: 4 },
      { id: 'cardiovascular.thoracic_aorta', dir: 'y-down', bins: 8 },
      { id: 'cardiovascular.abdominal_aorta', dir: 'y-down', bins: 7 },
    ],
  },
  arteryCarotidLeft: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.ascending_aorta', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.left_common_carotid_artery', dir: 'y-up', bins: 6 },
      { id: 'cardiovascular.internal_carotid_artery_l', dir: 'y-up', bins: 5 },
    ],
  },
  arteryCarotidRight: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.ascending_aorta', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.brachiocephalic_trunk', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.right_common_carotid_artery', dir: 'y-up', bins: 6 },
      { id: 'cardiovascular.internal_carotid_artery_r', dir: 'y-up', bins: 5 },
    ],
  },
  arteryArmLeft: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.ascending_aorta', dir: 'y-up', bins: 2 },
      { id: 'cardiovascular.left_subclavian_artery', dir: 'x-pos', bins: 5 },
      { id: 'cardiovascular.axillary_artery_l', dir: 'x-pos', bins: 4 },
      { id: 'cardiovascular.brachial_artery_l', dir: 'y-down', bins: 6 },
      { id: 'cardiovascular.radial_artery_l', dir: 'y-down', bins: 6 },
    ],
  },
  arteryArmRight: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.ascending_aorta', dir: 'y-up', bins: 2 },
      { id: 'cardiovascular.brachiocephalic_trunk', dir: 'y-up', bins: 2 },
      { id: 'cardiovascular.right_subclavian_artery', dir: 'x-neg', bins: 5 },
      { id: 'cardiovascular.axillary_artery_r', dir: 'x-neg', bins: 4 },
      { id: 'cardiovascular.brachial_artery_r', dir: 'y-down', bins: 6 },
      { id: 'cardiovascular.radial_artery_r', dir: 'y-down', bins: 6 },
    ],
  },
  arteryLegLeft: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.abdominal_aorta', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.common_iliac_artery_l', dir: 'y-down', bins: 3 },
      { id: 'cardiovascular.external_iliac_artery_l', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.femoral_artery_l', dir: 'y-down', bins: 7 },
      { id: 'cardiovascular.popliteal_artery_l', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.anterior_tibial_artery_l', dir: 'y-down', bins: 7 },
    ],
  },
  arteryLegRight: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.abdominal_aorta', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.common_iliac_artery_r', dir: 'y-down', bins: 3 },
      { id: 'cardiovascular.external_iliac_artery_r', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.femoral_artery_r', dir: 'y-down', bins: 7 },
      { id: 'cardiovascular.popliteal_artery_r', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.anterior_tibial_artery_r', dir: 'y-down', bins: 7 },
    ],
  },
  coronaryLeft: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.left_coronary_artery', dir: 'x-pos', bins: 3 },
      { id: 'cardiovascular.circumflex_artery_of_heart', dir: 'y-down', bins: 5 },
    ],
  },
  coronaryRight: {
    system: 'circulatory',
    kind: 'artery',
    segments: [
      { id: 'cardiovascular.right_coronary_artery', dir: 'y-down', bins: 6 },
    ],
  },

  // === CIRCULATORY: SYSTEMIC VEINS (DEOXYGENATED, BLUE) ===
  veinJugularLeft: {
    system: 'circulatory',
    kind: 'vein',
    segments: [
      { id: 'cardiovascular.internal_jugular_vein_l', dir: 'y-down', bins: 7 },
      { id: 'cardiovascular.left_brachiocephalic_vein', dir: 'x-neg', bins: 4 },
      { id: 'cardiovascular.superior_vena_cava', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.right_atrium', dir: 'center', bins: 1, children: true },
    ],
  },
  veinJugularRight: {
    system: 'circulatory',
    kind: 'vein',
    segments: [
      { id: 'cardiovascular.internal_jugular_vein_r', dir: 'y-down', bins: 7 },
      { id: 'cardiovascular.right_brachiocephalic_vein', dir: 'y-down', bins: 3 },
      { id: 'cardiovascular.superior_vena_cava', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.right_atrium', dir: 'center', bins: 1, children: true },
    ],
  },
  veinArmLeft: {
    system: 'circulatory',
    kind: 'vein',
    segments: [
      { id: 'cardiovascular.cephalic_vein_l', dir: 'y-up', bins: 8 },
      { id: 'cardiovascular.axillary_vein_l', dir: 'x-neg', bins: 4 },
      { id: 'cardiovascular.left_subclavian_vein', dir: 'x-neg', bins: 4 },
      { id: 'cardiovascular.left_brachiocephalic_vein', dir: 'x-neg', bins: 4 },
      { id: 'cardiovascular.superior_vena_cava', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.right_atrium', dir: 'center', bins: 1, children: true },
    ],
  },
  veinArmRight: {
    system: 'circulatory',
    kind: 'vein',
    segments: [
      { id: 'cardiovascular.cephalic_vein_r', dir: 'y-up', bins: 8 },
      { id: 'cardiovascular.axillary_vein_r', dir: 'x-pos', bins: 4 },
      { id: 'cardiovascular.right_subclavian_vein', dir: 'x-pos', bins: 4 },
      { id: 'cardiovascular.right_brachiocephalic_vein', dir: 'y-down', bins: 3 },
      { id: 'cardiovascular.superior_vena_cava', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.right_atrium', dir: 'center', bins: 1, children: true },
    ],
  },
  veinLegLeft: {
    system: 'circulatory',
    kind: 'vein',
    segments: [
      { id: 'cardiovascular.great_saphenous_vein_l', dir: 'y-up', bins: 8 },
      { id: 'cardiovascular.femoral_vein_l', dir: 'y-up', bins: 6 },
      { id: 'cardiovascular.external_iliac_vein_l', dir: 'y-up', bins: 4 },
      { id: 'cardiovascular.common_iliac_vein_l', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.inferior_vena_cava_abdominal_part', dir: 'y-up', bins: 7 },
      { id: 'cardiovascular.inferior_vena_cava_thoracic_part', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.right_atrium', dir: 'center', bins: 1, children: true },
    ],
  },
  veinLegRight: {
    system: 'circulatory',
    kind: 'vein',
    segments: [
      { id: 'cardiovascular.great_saphenous_vein_r', dir: 'y-up', bins: 8 },
      { id: 'cardiovascular.femoral_vein_r', dir: 'y-up', bins: 6 },
      { id: 'cardiovascular.external_iliac_vein_r', dir: 'y-up', bins: 4 },
      { id: 'cardiovascular.common_iliac_vein_r', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.inferior_vena_cava_abdominal_part', dir: 'y-up', bins: 7 },
      { id: 'cardiovascular.inferior_vena_cava_thoracic_part', dir: 'y-up', bins: 3 },
      { id: 'cardiovascular.right_atrium', dir: 'center', bins: 1, children: true },
    ],
  },

  // === CIRCULATORY: PULMONARY LOOP ===
  pulmonaryArteryLeft: {
    system: 'circulatory',
    kind: 'pulmonary_artery', // deoxygenated (blue) going heart -> lung
    segments: [
      { id: 'cardiovascular.right_ventricle', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.pulmonary_trunk', dir: 'y-up', bins: 4 },
      { id: 'cardiovascular.left_pulmonary_artery', dir: 'x-pos', bins: 5 },
    ],
  },
  pulmonaryArteryRight: {
    system: 'circulatory',
    kind: 'pulmonary_artery', // deoxygenated (blue) going heart -> lung
    segments: [
      { id: 'cardiovascular.right_ventricle', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.pulmonary_trunk', dir: 'y-up', bins: 4 },
      { id: 'cardiovascular.right_pulmonary_artery', dir: 'x-neg', bins: 5 },
    ],
  },
  pulmonaryVeinLeft: {
    system: 'circulatory',
    kind: 'pulmonary_vein', // oxygenated (red) returning lung -> left atrium
    segments: [
      { id: 'cardiovascular.left_superior_pulmonary_vein', dir: 'x-neg', bins: 4 },
      { id: 'cardiovascular.left_atrium', dir: 'center', bins: 1, children: true },
    ],
  },
  pulmonaryVeinRight: {
    system: 'circulatory',
    kind: 'pulmonary_vein', // oxygenated (red) returning lung -> left atrium
    segments: [
      { id: 'cardiovascular.right_superior_pulmonary_vein', dir: 'x-pos', bins: 4 },
      { id: 'cardiovascular.left_atrium', dir: 'center', bins: 1, children: true },
    ],
  },

  // === RESPIRATORY: AIRWAYS ===
  airwayLeftUpper: {
    system: 'respiratory',
    kind: 'airway',
    segments: [
      { id: 'visceral.mucosa_of_nasal_cavity', dir: 'z-neg', bins: 3 },
      { id: 'visceral.nasopharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.oropharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.laryngopharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.trachea', dir: 'y-down', bins: 6 },
      { id: 'visceral.left_main_bronchus', dir: 'x-pos', bins: 4 },
      { id: 'visceral.left_superior_lobar_bronchus', dir: 'x-pos', bins: 3 },
      { id: 'visceral.superior_lobe_of_left_lung', dir: 'center', bins: 1 },
    ],
  },
  airwayLeftLower: {
    system: 'respiratory',
    kind: 'airway',
    segments: [
      { id: 'visceral.trachea', dir: 'y-down', bins: 6 },
      { id: 'visceral.left_main_bronchus', dir: 'x-pos', bins: 4 },
      { id: 'visceral.left_inferior_lobar_bronchus', dir: 'y-down', bins: 3 },
      { id: 'visceral.inferior_lobe_of_left_lung', dir: 'center', bins: 1 },
    ],
  },
  airwayRightUpper: {
    system: 'respiratory',
    kind: 'airway',
    segments: [
      { id: 'visceral.mucosa_of_nasal_cavity', dir: 'z-neg', bins: 3 },
      { id: 'visceral.nasopharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.oropharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.laryngopharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.trachea', dir: 'y-down', bins: 6 },
      { id: 'visceral.right_main_bronchus', dir: 'x-neg', bins: 4 },
      { id: 'visceral.right_superior_lobar_bronchus', dir: 'x-neg', bins: 3 },
      { id: 'visceral.superior_lobe_of_right_lung', dir: 'center', bins: 1 },
    ],
  },
  airwayRightLower: {
    system: 'respiratory',
    kind: 'airway',
    segments: [
      { id: 'visceral.trachea', dir: 'y-down', bins: 6 },
      { id: 'visceral.right_main_bronchus', dir: 'x-neg', bins: 4 },
      { id: 'visceral.right_inferior_lobar_bronchus', dir: 'y-down', bins: 3 },
      { id: 'visceral.inferior_lobe_of_right_lung', dir: 'center', bins: 1 },
    ],
  },

  // === NERVOUS: SPINAL & PERIPHERAL IMPULSES ===
  spinalTract: {
    system: 'nervous',
    kind: 'spinal',
    segments: [
      { id: 'nervous.brainstem', dir: 'y-down', bins: 4, children: true },
      { id: 'nervous.spinal_cord', dir: 'y-down', bins: 14, children: true },
    ],
  },
  nerveArmLeft: {
    system: 'nervous',
    kind: 'peripheral',
    segments: [
      { id: 'nervous.brainstem', dir: 'center', bins: 1, children: true },
      { id: 'nervous.ulnar_nerve_l', dir: 'y-down', bins: 10 },
    ],
  },
  nerveArmRight: {
    system: 'nervous',
    kind: 'peripheral',
    segments: [
      { id: 'nervous.brainstem', dir: 'center', bins: 1, children: true },
      { id: 'nervous.ulnar_nerve_r', dir: 'y-down', bins: 10 },
    ],
  },
  nerveLegLeft: {
    system: 'nervous',
    kind: 'peripheral',
    segments: [
      { id: 'nervous.spinal_cord', dir: 'y-down', bins: 6, children: true },
      { id: 'nervous.sciatic_nerve_l', dir: 'y-down', bins: 10 },
    ],
  },
  nerveLegRight: {
    system: 'nervous',
    kind: 'peripheral',
    segments: [
      { id: 'nervous.spinal_cord', dir: 'y-down', bins: 6, children: true },
      { id: 'nervous.sciatic_nerve_r', dir: 'y-down', bins: 10 },
    ],
  },
  nerveVagusLeft: {
    system: 'nervous',
    kind: 'autonomic',
    segments: [
      { id: 'nervous.brainstem', dir: 'center', bins: 1, children: true },
      { id: 'nervous.vagus_nerve_x_l', dir: 'y-down', bins: 8 },
    ],
  },
  nerveVagusRight: {
    system: 'nervous',
    kind: 'autonomic',
    segments: [
      { id: 'nervous.brainstem', dir: 'center', bins: 1, children: true },
      { id: 'nervous.vagus_nerve_x_r', dir: 'y-down', bins: 8 },
    ],
  },
  nerveOpticLeft: {
    system: 'nervous',
    kind: 'sensory',
    segments: [
      { id: 'nervous.optic_nerve_ii_l', dir: 'z-neg', bins: 4 },
      { id: 'nervous.occipital_lobe', dir: 'center', bins: 1, children: true },
    ],
  },
  nerveOpticRight: {
    system: 'nervous',
    kind: 'sensory',
    segments: [
      { id: 'nervous.optic_nerve_ii_r', dir: 'z-neg', bins: 4 },
      { id: 'nervous.occipital_lobe', dir: 'center', bins: 1, children: true },
    ],
  },

  // === DIGESTIVE: GI TRACT, BILE, PANCREAS & PORTAL ABSORPTION ===
  giUpper: {
    system: 'digestive',
    kind: 'bolus',
    segments: [
      { id: 'visceral.oropharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.laryngopharynx', dir: 'y-down', bins: 2 },
      { id: 'visceral.oesophagus', dir: 'y-down', bins: 10 },
      { id: 'visceral.stomach', dir: 'y-down', bins: 5, children: true },
      { id: 'visceral.duodenum', dir: 'y-down', bins: 4 },
      { id: 'visceral.jejunum', dir: 'y-down', bins: 8 },
    ],
  },
  giColon: {
    system: 'digestive',
    kind: 'chyme',
    segments: [
      { id: 'visceral.vermiform_appendix', dir: 'center', bins: 1 },
      { id: 'visceral.ascending_colon', dir: 'y-up', bins: 5 },
      { id: 'visceral.transverse_colon', dir: 'x-pos', bins: 6 },
      { id: 'visceral.descending_colon', dir: 'y-down', bins: 6 },
      { id: 'visceral.sigmoid_colon', dir: 'y-down', bins: 5 },
    ],
  },
  bileDuctPath: {
    system: 'digestive',
    kind: 'bile',
    segments: [
      { id: 'visceral.gallbladder', dir: 'center', bins: 1 },
      { id: 'visceral.bile_duct', dir: 'y-down', bins: 5 },
      { id: 'visceral.duodenum', dir: 'center', bins: 1 },
    ],
  },
  pancreaticDuctPath: {
    system: 'digestive',
    kind: 'pancreatic',
    segments: [
      { id: 'visceral.pancreas', dir: 'x-neg', bins: 5 },
      { id: 'visceral.pancreatic_duct', dir: 'x-neg', bins: 4 },
      { id: 'visceral.duodenum', dir: 'center', bins: 1 },
    ],
  },
  portalVeinPath: {
    system: 'digestive',
    kind: 'portal',
    segments: [
      { id: 'visceral.jejunum', dir: 'center', bins: 1 },
      { id: 'cardiovascular.hepatic_portal_vein', dir: 'y-up', bins: 6, children: true },
      { id: 'visceral.liver', dir: 'center', bins: 1, children: true },
    ],
  },

  // === URINARY: RENAL PERFUSION, URETERAL PERISTALSIS & VOIDING ===
  renalArteryLeft: {
    system: 'urinary',
    kind: 'renal_artery',
    segments: [
      { id: 'cardiovascular.abdominal_aorta', dir: 'center', bins: 1 },
      { id: 'cardiovascular.left_renal_artery', dir: 'x-pos', bins: 4 },
      { id: 'visceral.kidney_l', dir: 'center', bins: 1, children: true },
    ],
  },
  renalArteryRight: {
    system: 'urinary',
    kind: 'renal_artery',
    segments: [
      { id: 'cardiovascular.abdominal_aorta', dir: 'center', bins: 1 },
      { id: 'cardiovascular.right_renal_artery', dir: 'x-neg', bins: 4 },
      { id: 'visceral.kidney_r', dir: 'center', bins: 1, children: true },
    ],
  },
  ureterLeft: {
    system: 'urinary',
    kind: 'ureter',
    segments: [
      { id: 'visceral.renal_pelvis_l', dir: 'center', bins: 1, children: true },
      { id: 'visceral.ureter_l', dir: 'y-down', bins: 10 },
      { id: 'visceral.urinary_bladder', dir: 'center', bins: 1 },
    ],
  },
  ureterRight: {
    system: 'urinary',
    kind: 'ureter',
    segments: [
      { id: 'visceral.renal_pelvis_r', dir: 'center', bins: 1, children: true },
      { id: 'visceral.ureter_r', dir: 'y-down', bins: 10 },
      { id: 'visceral.urinary_bladder', dir: 'center', bins: 1 },
    ],
  },
  urethraPath: {
    system: 'urinary',
    kind: 'urethra',
    segments: [
      { id: 'visceral.urinary_bladder', dir: 'center', bins: 1 },
      { id: 'visceral.urethra', dir: 'y-down', bins: 6 },
    ],
  },

  // === ENDOCRINE: HORMONAL AXES ===
  endocrineHpaLeft: {
    system: 'endocrine',
    kind: 'stress',
    segments: [
      { id: 'visceral.hypophysis', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.internal_jugular_vein_l', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.heart', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.thoracic_aorta', dir: 'y-down', bins: 4 },
      { id: 'visceral.suprarenal_gland_l', dir: 'center', bins: 1 },
    ],
  },
  endocrineHpaRight: {
    system: 'endocrine',
    kind: 'stress',
    segments: [
      { id: 'visceral.hypophysis', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.internal_jugular_vein_r', dir: 'y-down', bins: 4 },
      { id: 'cardiovascular.heart', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.thoracic_aorta', dir: 'y-down', bins: 4 },
      { id: 'visceral.suprarenal_gland_r', dir: 'center', bins: 1 },
    ],
  },
  endocrineMetabolic: {
    system: 'endocrine',
    kind: 'metabolic',
    segments: [
      { id: 'visceral.pancreas', dir: 'center', bins: 1 },
      { id: 'cardiovascular.hepatic_portal_vein', dir: 'y-up', bins: 4, children: true },
      { id: 'visceral.liver', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.inferior_vena_cava_thoracic_part', dir: 'y-up', bins: 2 },
      { id: 'cardiovascular.heart', dir: 'center', bins: 1, children: true },
    ],
  },
  endocrineThyroid: {
    system: 'endocrine',
    kind: 'thyroid',
    segments: [
      { id: 'visceral.hypophysis', dir: 'center', bins: 1, children: true },
      { id: 'visceral.thyroid_gland', dir: 'center', bins: 1 },
      { id: 'cardiovascular.superior_vena_cava', dir: 'y-down', bins: 3 },
      { id: 'cardiovascular.heart', dir: 'center', bins: 1, children: true },
      { id: 'cardiovascular.thoracic_aorta', dir: 'y-down', bins: 5 },
    ],
  },
  endocrineCircadian: {
    system: 'endocrine',
    kind: 'circadian',
    segments: [
      { id: 'visceral.pineal_gland', dir: 'center', bins: 1 },
      { id: 'nervous.limbic_lobe', dir: 'center', bins: 1, children: true },
      { id: 'nervous.frontal_lobe', dir: 'center', bins: 1, children: true },
    ],
  },

  // === LYMPHATIC: UNIDIRECTIONAL DRAINAGE THROUGH REAL LYMPH NODE CHAINS ===
  lymphTrunkMain: {
    system: 'lymphatic',
    kind: 'thoracic_duct',
    segments: [
      { id: 'lymphoid.lymph_nodes_of_lower_limb', dir: 'y-up', bins: 4, children: true },
      { id: 'lymphoid.pelvic_lymph_nodes', dir: 'y-up', bins: 3, children: true },
      { id: 'lymphoid.abdominal_lymph_nodes', dir: 'y-up', bins: 4, children: true },
      { id: 'lymphoid.thoracic_lymph_nodes', dir: 'y-up', bins: 4, children: true },
      { id: 'cardiovascular.left_subclavian_vein', dir: 'center', bins: 1 },
    ],
  },
  lymphSpleenThymus: {
    system: 'lymphatic',
    kind: 'immune',
    segments: [
      { id: 'lymphoid.spleen', dir: 'center', bins: 1 },
      { id: 'lymphoid.abdominal_lymph_nodes', dir: 'y-up', bins: 3, children: true },
      { id: 'lymphoid.thoracic_lymph_nodes', dir: 'y-up', bins: 3, children: true },
      { id: 'lymphoid.thymus', dir: 'center', bins: 1, children: true },
    ],
  },
  lymphHeadNeck: {
    system: 'lymphatic',
    kind: 'cervical',
    segments: [
      { id: 'lymphoid.lymph_nodes_of_head', dir: 'y-down', bins: 2, children: true },
      { id: 'lymphoid.lymph_nodes_of_neck', dir: 'y-down', bins: 4, children: true },
      { id: 'cardiovascular.left_subclavian_vein', dir: 'center', bins: 1 },
    ],
  },
  lymphUpperLimb: {
    system: 'lymphatic',
    kind: 'axillary',
    segments: [
      { id: 'lymphoid.lymph_nodes_of_upper_limb', dir: 'y-up', bins: 5, children: true },
      { id: 'cardiovascular.left_subclavian_vein', dir: 'center', bins: 1 },
    ],
  },

  // === LOCOMOTOR: SPINAL/LOWER-LIMB MECHANICAL LOAD AXIS ===
  loadAxisLeft: {
    system: 'locomotor',
    kind: 'load',
    segments: [
      { id: 'skeletal.cervical_vertebrae', dir: 'y-down', bins: 3, children: true },
      { id: 'skeletal.thoracic_vertebrae', dir: 'y-down', bins: 5, children: true },
      { id: 'skeletal.lumbar_vertebrae', dir: 'y-down', bins: 4, children: true },
      { id: 'skeletal.femur_l', dir: 'y-down', bins: 5, children: true },
      { id: 'joints.articular_capsule_of_knee_joint_l', dir: 'center', bins: 1 },
    ],
  },
  loadAxisRight: {
    system: 'locomotor',
    kind: 'load',
    segments: [
      { id: 'skeletal.lumbar_vertebrae', dir: 'y-down', bins: 4, children: true },
      { id: 'skeletal.femur_r', dir: 'y-down', bins: 5, children: true },
      { id: 'joints.articular_capsule_of_knee_joint_r', dir: 'center', bins: 1 },
    ],
  },
};

// Determine which meshes & chunks we actually need to load
const neededMeshes = new Set();
for (const spec of Object.values(ORGAN_SPECS)) {
  for (const m of collectMeshes(spec.id, spec.children)) neededMeshes.add(m);
}
for (const pathSpec of Object.values(PATH_SPECS)) {
  for (const seg of pathSpec.segments) {
    for (const m of collectMeshes(seg.id, Boolean(seg.children))) neededMeshes.add(m);
  }
}

const neededChunks = new Set();
for (const m of neededMeshes) {
  const ci = chunkIndexForMesh(m);
  if (ci >= 0) neededChunks.add(ci);
}

console.log(`Loading ${neededChunks.size} chunks covering ${neededMeshes.size} meshes...`);

await MeshoptDecoder.ready;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

// Map meshIdx -> Array of [x, y, z] world vertices
const meshVertices = new Map();
const tmpVec = new Vector3();

function readAttr(attr, vertex, component) {
  const interleaved = attr.isInterleavedBufferAttribute === true;
  const array = interleaved ? attr.data.array : attr.array;
  const stride = interleaved ? attr.data.stride : attr.itemSize;
  const offset = interleaved ? attr.offset : 0;
  let scale = 1;
  let signed = false;
  if (attr.normalized) {
    if (array instanceof Int16Array) { scale = 1 / 32767; signed = true; }
    else if (array instanceof Uint16Array) scale = 1 / 65535;
    else if (array instanceof Int8Array) { scale = 1 / 127; signed = true; }
    else if (array instanceof Uint8Array) scale = 1 / 255;
  }
  const v = array[vertex * stride + offset + component] * scale;
  return signed && v < -1 ? -1 : v;
}

for (const ci of neededChunks) {
  const chunk = manifest.chunks[ci];
  const filePath = path.join(DATA_DIR, chunk.files.economy.path);
  const buf = fs.readFileSync(filePath);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const gltf = await loader.parseAsync(ab, '');
  let mesh = null;
  gltf.scene.traverse((o) => { if (o.isMesh) mesh = o; });
  gltf.scene.updateMatrixWorld(true);
  const pos = mesh.geometry.getAttribute('position');
  const idAttr = mesh.geometry.getAttribute('_id');
  const mat = mesh.matrixWorld;
  const count = pos.count;

  for (let v = 0; v < count; v++) {
    const meshId = Math.round(readAttr(idAttr, v, 0));
    if (!neededMeshes.has(meshId)) continue;
    tmpVec.set(readAttr(pos, v, 0), readAttr(pos, v, 1), readAttr(pos, v, 2));
    tmpVec.applyMatrix4(mat);
    let arr = meshVertices.get(meshId);
    if (!arr) {
      arr = [];
      meshVertices.set(meshId, arr);
    }
    arr.push(tmpVec.x, tmpVec.y, tmpVec.z);
  }
}

function getVerticesFor(id, includeChildren) {
  const meshes = collectMeshes(id, includeChildren);
  const pts = [];
  for (const m of meshes) {
    const arr = meshVertices.get(m);
    if (!arr) continue;
    for (let i = 0; i < arr.length; i += 3) {
      pts.push([arr[i], arr[i + 1], arr[i + 2]]);
    }
  }
  return pts;
}

const r4 = (n) => Math.round(n * 10000) / 10000;

function computeBounds(pts) {
  if (!pts.length) return null;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let sx = 0, sy = 0, sz = 0;
  for (const [x, y, z] of pts) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    sx += x; sy += y; sz += z;
  }
  const n = pts.length;
  return {
    center: [r4(sx / n), r4(sy / n), r4(sz / n)],
    min: [r4(minX), r4(minY), r4(minZ)],
    max: [r4(maxX), r4(maxY), r4(maxZ)],
  };
}

function sliceCenterline(pts, dir, bins) {
  if (!pts.length) return [];
  if (dir === 'center' || bins <= 1) {
    const b = computeBounds(pts);
    return b ? [b.center] : [];
  }
  const axis = dir.startsWith('x') ? 0 : dir.startsWith('y') ? 1 : 2;
  const ascending = dir.endsWith('pos') || dir.endsWith('up');
  let lo = Infinity, hi = -Infinity;
  for (const p of pts) {
    if (p[axis] < lo) lo = p[axis];
    if (p[axis] > hi) hi = p[axis];
  }
  const span = Math.max(hi - lo, 1e-5);
  const buckets = Array.from({ length: bins }, () => ({ sx: 0, sy: 0, sz: 0, n: 0 }));
  for (const p of pts) {
    const t = (p[axis] - lo) / span;
    const bi = Math.min(bins - 1, Math.max(0, Math.floor(t * bins)));
    buckets[bi].sx += p[0];
    buckets[bi].sy += p[1];
    buckets[bi].sz += p[2];
    buckets[bi].n++;
  }
  const out = [];
  const indices = ascending
    ? Array.from({ length: bins }, (_, i) => i)
    : Array.from({ length: bins }, (_, i) => bins - 1 - i);
  for (const i of indices) {
    const b = buckets[i];
    if (b.n > 0) out.push([r4(b.sx / b.n), r4(b.sy / b.n), r4(b.sz / b.n)]);
  }
  return out;
}

const organs = {};
for (const [key, spec] of Object.entries(ORGAN_SPECS)) {
  const pts = getVerticesFor(spec.id, spec.children);
  organs[key] = computeBounds(pts);
  if (!organs[key]) console.warn('Missing organ:', key, spec.id);
}

const pathways = {};
for (const [key, spec] of Object.entries(PATH_SPECS)) {
  const rawPts = [];
  for (const seg of spec.segments) {
    const pts = getVerticesFor(seg.id, Boolean(seg.children));
    const sliced = sliceCenterline(pts, seg.dir, seg.bins);
    if (!sliced.length) console.warn('Missing segment:', key, seg.id);
    rawPts.push(...sliced);
  }
  // Remove near-duplicate adjacent points (< 8mm apart) for smooth Catmull-Rom splines
  const cleaned = [];
  for (const p of rawPts) {
    if (cleaned.length === 0) {
      cleaned.push(p);
      continue;
    }
    const prev = cleaned[cleaned.length - 1];
    const d = Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    if (d >= 0.008) cleaned.push(p);
  }
  pathways[key] = {
    system: spec.system,
    kind: spec.kind,
    points: cleaned,
  };
}

// Also sample 36 distributed internal brain nodes from cerebrum/cerebellum/brainstem for the 3D synaptic connectome!
const brainRegions = [
  { id: 'nervous.frontal_lobe', lobe: 'frontal', count: 10 },
  { id: 'nervous.parietal_lobe', lobe: 'parietal', count: 8 },
  { id: 'nervous.temporal_lobe', lobe: 'temporal', count: 8 },
  { id: 'nervous.occipital_lobe', lobe: 'occipital', count: 6 },
  { id: 'nervous.limbic_lobe', lobe: 'limbic', count: 6 },
  { id: 'nervous.cerebellum', lobe: 'cerebellum', count: 6 },
];

const brainNodes = [];
for (const reg of brainRegions) {
  const pts = getVerticesFor(reg.id, true);
  if (!pts.length) continue;
  // Deterministic stride sampling separated by minimum distance so nodes cover both hemispheres evenly
  const step = Math.max(1, Math.floor(pts.length / (reg.count * 12)));
  const picked = [];
  for (let i = 0; i < pts.length && picked.length < reg.count; i += step) {
    const p = pts[i];
    const tooClose = picked.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.022);
    if (!tooClose) picked.push(p);
  }
  for (const p of picked) {
    brainNodes.push({
      lobe: reg.lobe,
      pos: [r4(p[0]), r4(p[1]), r4(p[2])],
    });
  }
}

// Also sample distributed real lymph node clusters for immune activation visualization
const lymphRegions = [
  { id: 'lymphoid.lymph_nodes_of_head', zone: 'head', count: 6 },
  { id: 'lymphoid.lymph_nodes_of_neck', zone: 'neck', count: 8 },
  { id: 'lymphoid.thoracic_lymph_nodes', zone: 'thorax', count: 10 },
  { id: 'lymphoid.abdominal_lymph_nodes', zone: 'abdomen', count: 10 },
  { id: 'lymphoid.pelvic_lymph_nodes', zone: 'pelvis', count: 8 },
  { id: 'lymphoid.lymph_nodes_of_upper_limb', zone: 'upper_limb', count: 8 },
  { id: 'lymphoid.lymph_nodes_of_lower_limb', zone: 'lower_limb', count: 8 },
];

const lymphNodes = [];
for (const reg of lymphRegions) {
  const pts = getVerticesFor(reg.id, true);
  if (!pts.length) continue;
  const step = Math.max(1, Math.floor(pts.length / (reg.count * 16)));
  const picked = [];
  for (let i = 0; i < pts.length && picked.length < reg.count; i += step) {
    const p = pts[i];
    const tooClose = picked.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.025);
    if (!tooClose) picked.push(p);
  }
  for (const p of picked) {
    lymphNodes.push({ zone: reg.zone, pos: [r4(p[0]), r4(p[1]), r4(p[2])] });
  }
}

const output = {
  generatedFrom: '1.2.0',
  organs,
  pathways,
  brainNodes,
  lymphNodes,
};

fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2));
console.log(
  `Wrote ${OUT_FILE}: ${Object.keys(organs).length} organs, ${Object.keys(pathways).length} pathways, ${brainNodes.length} brain nodes, ${lymphNodes.length} lymph nodes.`,
);

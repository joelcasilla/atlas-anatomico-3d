import { ANIM_GROUP, type AnimGroupId, type AtlasCatalog, type PhysiologyAnchorsUniforms } from '../atlas/index.js';
import anchorsRaw from '../../data/physiologyAnchors.json';
import type { PhysiologyAnchorsData } from './types.js';

export const ANCHORS_DATA = anchorsRaw as unknown as PhysiologyAnchorsData;

/**
 * Builds the world-space uniform anchors used by the GPU vertex & fragment shaders.
 */
export function buildShaderAnchors(): PhysiologyAnchorsUniforms {
  const o = ANCHORS_DATA.organs;
  const heart = o.heart!;
  const leftLung = o.leftLung!;
  const rightLung = o.rightLung!;
  const diaphragm = o.diaphragm!;
  const cerebrum = o.cerebrum!;

  const leftLungAnchor: [number, number, number] = [
    leftLung.min[0] + (leftLung.max[0] - leftLung.min[0]) * 0.18,
    leftLung.min[1] + (leftLung.max[1] - leftLung.min[1]) * 0.72,
    leftLung.min[2] + (leftLung.max[2] - leftLung.min[2]) * 0.35,
  ];
  const rightLungAnchor: [number, number, number] = [
    rightLung.max[0] - (rightLung.max[0] - rightLung.min[0]) * 0.18,
    rightLung.min[1] + (rightLung.max[1] - rightLung.min[1]) * 0.72,
    rightLung.min[2] + (rightLung.max[2] - rightLung.min[2]) * 0.35,
  ];

  return {
    heartCenter: heart.center,
    leftLungAnchor,
    rightLungAnchor,
    diaphragmCenter: diaphragm.center,
    brainCenter: cerebrum.center,
    bladderCenter: o.bladder?.center ?? [0, 0.88, 0.08],
    thyroidCenter: o.thyroid?.center ?? [0, 1.46, 0.07],
    appendixCenter: o.appendix?.center ?? [-0.06, 0.95, 0.08],
    stomachCenter: o.stomach?.center ?? [0.05, 1.14, 0.08],
    pancreasCenter: o.pancreas?.center ?? [0.01, 1.12, 0.05],
    supraspinatusCenter: o.supraspinatusRight?.center ?? [-0.14, 1.43, 0.02],
    kneeCenter: o.kneeJoint?.center ?? [0, 0.48, 0.05],
    mandibleCenter: o.mandible?.center ?? [0, 1.54, 0.08],
    thymusCenter: o.thymus?.center ?? [0, 1.36, 0.11],
  };
}

/**
 * Maps every anatomical structure subtree in the catalog to its GPU `ANIM_GROUP` ID.
 * Broader groups are assigned first; specialized organs override them cleanly.
 */
export function buildMeshAnimGroups(catalog: AtlasCatalog): Uint8Array {
  const groups = new Uint8Array(catalog.manifest.meshCount);
  const index = catalog.index;

  const assignSubtree = (rootId: string, group: AnimGroupId) => {
    const { units } = index.expand([rootId], 'all');
    for (const u of units) {
      const meshes = index.structures[u]?.meshes;
      if (!meshes) continue;
      for (const m of meshes) {
        if (m >= 0 && m < groups.length) {
          groups[m] = group;
        }
      }
    }
  };

  // === Broad outer/structural systems first ===
  assignSubtree('regions', ANIM_GROUP.SKIN_REGIONS);
  assignSubtree('skeletal', ANIM_GROUP.SKELETAL_BONES);
  assignSubtree('joints', ANIM_GROUP.JOINTS);
  assignSubtree('muscular', ANIM_GROUP.MUSCLES);
  assignSubtree('insertions', ANIM_GROUP.INSERTIONS);
  assignSubtree('lymphoid', ANIM_GROUP.LYMPHOID);
  assignSubtree('lymphoid.thymus', ANIM_GROUP.THYMUS);

  // === Specialized skeletal micro-articulation & thoracic ribcage override broad skeletal ===
  assignSubtree('skeletal.mandible', ANIM_GROUP.MANDIBLE_OSSICLES);
  assignSubtree('skeletal.auditory_ossicles', ANIM_GROUP.MANDIBLE_OSSICLES);
  assignSubtree('skeletal.thoracic_skeleton', ANIM_GROUP.RIBCAGE);

  // === Broad vascular systems ===
  assignSubtree('cardiovascular.systemic_arteries', ANIM_GROUP.ARTERIES);
  assignSubtree('cardiovascular.pulmonary_arteries', ANIM_GROUP.ARTERIES);
  assignSubtree('cardiovascular.systemic_veins', ANIM_GROUP.VEINS);
  assignSubtree('cardiovascular.pulmonary_veins', ANIM_GROUP.VEINS);

  // === Heart chambers & coronaries ===
  assignSubtree('cardiovascular.left_atrium', ANIM_GROUP.HEART_ATRIA);
  assignSubtree('cardiovascular.right_atrium', ANIM_GROUP.HEART_ATRIA);
  assignSubtree('cardiovascular.left_ventricle', ANIM_GROUP.HEART_VENTRICLES);
  assignSubtree('cardiovascular.right_ventricle', ANIM_GROUP.HEART_VENTRICLES);
  assignSubtree('cardiovascular.valvular_complex_of_heart', ANIM_GROUP.HEART_VENTRICLES);
  assignSubtree('cardiovascular.arteries_of_heart', ANIM_GROUP.HEART_VENTRICLES);

  // === Respiratory mechanics (diaphragm overrides broad muscular!) ===
  assignSubtree('visceral.left_lung', ANIM_GROUP.LEFT_LUNG);
  assignSubtree('visceral.right_lung', ANIM_GROUP.RIGHT_LUNG);
  assignSubtree('muscular.diaphragm', ANIM_GROUP.DIAPHRAGM);

  // === Digestive ===
  assignSubtree('visceral.digestive_canal', ANIM_GROUP.GI_TRACT);
  assignSubtree('visceral.liver', ANIM_GROUP.GI_ACCESSORY);
  assignSubtree('visceral.gallbladder', ANIM_GROUP.GI_ACCESSORY);
  assignSubtree('visceral.extrahepatic_bile_ducts', ANIM_GROUP.GI_ACCESSORY);
  assignSubtree('visceral.pancreas', ANIM_GROUP.GI_ACCESSORY);
  assignSubtree('visceral.vermiform_appendix', ANIM_GROUP.GI_ACCESSORY);

  // === Urinary ===
  assignSubtree('visceral.kidney_l', ANIM_GROUP.KIDNEYS);
  assignSubtree('visceral.kidney_r', ANIM_GROUP.KIDNEYS);
  assignSubtree('visceral.renal_pelvis_l', ANIM_GROUP.KIDNEYS);
  assignSubtree('visceral.renal_pelvis_r', ANIM_GROUP.KIDNEYS);
  assignSubtree('visceral.ureter_l', ANIM_GROUP.URETERS);
  assignSubtree('visceral.ureter_r', ANIM_GROUP.URETERS);
  assignSubtree('visceral.urinary_bladder', ANIM_GROUP.BLADDER);

  // === Endocrine ===
  assignSubtree('visceral.endocrine_glands', ANIM_GROUP.ENDOCRINE_GLANDS);

  // === Brain & Central Nervous ===
  assignSubtree('nervous.cerebrum', ANIM_GROUP.CEREBRUM);
  assignSubtree('nervous.cerebellum', ANIM_GROUP.CEREBELLUM);
  assignSubtree('nervous.brainstem', ANIM_GROUP.BRAINSTEM_SPINAL);
  assignSubtree('nervous.spinal_cord', ANIM_GROUP.BRAINSTEM_SPINAL);

  return groups;
}

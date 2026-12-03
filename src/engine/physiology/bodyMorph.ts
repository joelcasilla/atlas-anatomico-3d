import { Box3, Vector3 } from 'three';

export type BodyProfile = 'male' | 'female' | 'child';

export const BODY_PROFILE_INDEX: Record<BodyProfile, number> = {
  male: 0,
  female: 1,
  child: 2,
};

export interface BodyProfileDefaults {
  heightMeters: number;
  bpm: number;
  rpm: number;
  particleScale: number;
}

export const BODY_PROFILE_DEFAULTS: Record<BodyProfile, BodyProfileDefaults> = {
  male: { heightMeters: 1.74, bpm: 72, rpm: 14, particleScale: 1.0 },
  female: { heightMeters: 1.63, bpm: 75, rpm: 15, particleScale: 0.94 },
  child: { heightMeters: 1.12, bpm: 102, rpm: 24, particleScale: 0.72 },
};

/** Male-only structure IDs automatically hidden in Female & Child profiles. */
export const MALE_ONLY_STRUCTURE_IDS = [
  'visceral.male_genital_system',
  'regions.urogenital_region_l',
  'regions.urogenital_region_r',
  'regions.pubic_hairs',
  'cardiovascular.deep_artery_of_penis_l',
  'cardiovascular.dorsal_artery_of_penis_l',
  'cardiovascular.deep_artery_of_penis_r',
  'cardiovascular.dorsal_artery_of_penis_r',
  'cardiovascular.superficial_dorsal_veins_of_penis',
  'cardiovascular.deep_dorsal_vein_of_penis',
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function bell(y: number, center: number, width: number): number {
  const d = (y - center) / width;
  return Math.exp(-d * d);
}

/**
 * Deterministic C1-smooth anatomical morph mapping adult male world coordinates (meters)
 * into Adult Female (~1.63m anthropometric proportions) or Child (~1.12m pediatric allometry).
 * Mirrors `BODY_MORPH_GLSL` bit-for-bit so GPU meshes & 3D particle paths align to the millimeter.
 */
export function morphBodyVec3(v: Vector3, profile: BodyProfile): Vector3 {
  if (profile === 'male') return v;
  const x = v.x;
  const y = v.y;
  const z = v.z;
  const zMid = 0.055;

  if (profile === 'female') {
    // Adult female (~1.63 m): narrower shoulders & waist, wider pelvic girdle/hips, slimmer ribcage
    const shoulder = bell(y, 1.38, 0.14);
    const waist = bell(y, 1.09, 0.095);
    const hip = bell(y, 0.87, 0.115);
    const head = smoothstep(1.46, 1.56, y);

    const xScale = 0.935 - 0.085 * shoulder - 0.095 * waist + 0.125 * hip + 0.015 * head;
    const zScale = 0.94 - 0.055 * shoulder - 0.055 * waist + 0.055 * hip + 0.01 * head;
    const yOut = y * 0.935;

    v.set(x * xScale, yOut, zMid + (z - zMid) * zScale);
    return v;
  }

  // Child / Pediatric (~1.12 m, ~6-7 yrs): true pediatric allometry (larger head-to-body ratio, shorter legs)
  const legWeight = 1 - smoothstep(0.78, 0.98, y);
  const headWeight = smoothstep(1.44, 1.56, y);
  const torsoWeight = Math.max(0, 1 - legWeight - headWeight);

  // Piecewise C1-smooth vertical integration (feet=0 -> pelvis~0.51 -> neck~0.89 -> crown~1.12)
  let yOut: number;
  if (y < 0.90) {
    yOut = y * 0.565;
  } else if (y < 1.48) {
    yOut = 0.5085 + (y - 0.90) * 0.655;
  } else {
    yOut = 0.8884 + (y - 1.48) * 0.875;
  }

  const xzScale = 0.61 * legWeight + 0.665 * torsoWeight + 0.865 * headWeight;
  // Slightly narrower child shoulders
  const childShoulder = bell(y, 1.38, 0.12);
  const xScale = xzScale - 0.045 * childShoulder;

  v.set(x * xScale, yOut, zMid + (z - zMid) * xzScale);
  return v;
}

/** Transforms a Box3 cleanly using the active body profile for accurate camera framing. */
export function morphBodyBox3(box: Box3, profile: BodyProfile): Box3 {
  if (profile === 'male' || box.isEmpty()) return box;
  const out = new Box3();
  const min = box.min;
  const max = box.max;
  const tmp = new Vector3();
  for (let ix = 0; ix < 2; ix++) {
    for (let iy = 0; iy < 2; iy++) {
      for (let iz = 0; iz < 2; iz++) {
        tmp.set(ix ? max.x : min.x, iy ? max.y : min.y, iz ? max.z : min.z);
        morphBodyVec3(tmp, profile);
        out.expandByPoint(tmp);
      }
    }
  }
  return out;
}

/**
 * Exact GLSL ES 3.00 mirror of `morphBodyVec3` injected into AtlasMaterials and all 3D tube/arc shaders.
 */
export const BODY_MORPH_GLSL = /* glsl */ `
float bmBell(float y, float center, float width) {
  float d = (y - center) / width;
  return exp(-d * d);
}

vec3 applyBodyProfile(vec3 p, int profile) {
  if (profile == 0) return p;
  float x = p.x;
  float y = p.y;
  float z = p.z;
  float zMid = 0.055;

  if (profile == 1) {
    // Adult Female (~1.63 m)
    float shoulder = bmBell(y, 1.38, 0.14);
    float waist = bmBell(y, 1.09, 0.095);
    float hip = bmBell(y, 0.87, 0.115);
    float head = smoothstep(1.46, 1.56, y);
    float xScale = 0.935 - 0.085 * shoulder - 0.095 * waist + 0.125 * hip + 0.015 * head;
    float zScale = 0.940 - 0.055 * shoulder - 0.055 * waist + 0.055 * hip + 0.010 * head;
    return vec3(x * xScale, y * 0.935, zMid + (z - zMid) * zScale);
  }

  // Child / Pediatric (~1.12 m, true allometry)
  float legWeight = 1.0 - smoothstep(0.78, 0.98, y);
  float headWeight = smoothstep(1.44, 1.56, y);
  float torsoWeight = max(0.0, 1.0 - legWeight - headWeight);

  float yOut = y < 0.90
    ? y * 0.565
    : (y < 1.48 ? 0.5085 + (y - 0.90) * 0.655 : 0.8884 + (y - 1.48) * 0.875);

  float xzScale = 0.61 * legWeight + 0.665 * torsoWeight + 0.865 * headWeight;
  float childShoulder = bmBell(y, 1.38, 0.12);
  float xScale = xzScale - 0.045 * childShoulder;
  return vec3(x * xScale, yOut, zMid + (z - zMid) * xzScale);
}
`;

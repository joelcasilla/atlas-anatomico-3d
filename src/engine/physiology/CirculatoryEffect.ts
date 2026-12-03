import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  GLSL3,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { LAYER_EFFECTS } from '../atlas/index.js';
import { ANCHORS_DATA } from './assignAnimGroups.js';
import {
  BODY_MORPH_GLSL,
  BODY_PROFILE_DEFAULTS,
  BODY_PROFILE_INDEX,
  morphBodyVec3,
  type BodyProfile,
} from './bodyMorph.js';
import { NORMAL_PATHOLOGY_MODIFIERS, type PathologySimModifiers } from './types.js';

export interface CardiacSample {
  atria: number;
  ventricle: number;
  pulseBoost: number;
  ecg: number;
  phaseLabel: 'atrial_systole' | 'ventricular_systole' | 'diastole' | 'fibrillation';
}

/**
 * Physiological & pathological cardiac cycle model (phase in [0, 1)):
 * Supports normal sinus rhythm, atrial fibrillation (irregular R-R + f-waves),
 * coronary infarct (ST-segment elevation + hypokinesia), and heart failure.
 */
export function evaluateCardiacCycle(
  phase: number,
  simTime = 0,
  pathology: PathologySimModifiers = NORMAL_PATHOLOGY_MODIFIERS,
): CardiacSample {
  const mode = pathology.cardiacMode;
  const contractility = pathology.contractility;

  if (mode === 'afib') {
    // Irregularly irregular ventricular beat timing via multi-sine phase warp
    const jitter = 0.14 * Math.sin(simTime * 2.3) + 0.09 * Math.sin(simTime * 5.7);
    const p = (((phase + jitter) % 1) + 1) % 1;
    // Chaotic rapid atrial quivering (350-500/min fibrillatory tremor)
    const atria = 0.28 + 0.22 * Math.sin(simTime * 34.0) * Math.cos(simTime * 19.0);

    let ventricle = 0;
    if (p >= 0.15 && p < 0.44) {
      const u = (p - 0.15) / 0.29;
      ventricle = Math.sin(Math.pow(u, 0.72) * Math.PI) * contractility;
    }
    const pulseBoost = Math.exp(-Math.pow((p - 0.23) / 0.08, 2)) * contractility;

    // Classic AFib ECG: NO P-wave, rapid irregular f-wave baseline, narrow irregular QRS
    const fWaves = 0.07 * Math.sin(simTime * 32.0) + 0.05 * Math.cos(simTime * 47.0);
    const qWave = -0.12 * Math.exp(-Math.pow((p - 0.165) / 0.009, 2));
    const rWave = 0.96 * Math.exp(-Math.pow((p - 0.19) / 0.012, 2));
    const sWave = -0.22 * Math.exp(-Math.pow((p - 0.215) / 0.011, 2));
    const tWave = 0.24 * Math.exp(-Math.pow((p - 0.41) / 0.048, 2));
    return {
      atria,
      ventricle,
      pulseBoost,
      ecg: fWaves + qWave + rWave + sWave + tWave,
      phaseLabel: 'fibrillation',
    };
  }

  const p = ((phase % 1) + 1) % 1;

  // Atrial contraction bell peaking near p = 0.09
  const atria = Math.exp(-Math.pow((p - 0.09) / 0.055, 2));

  // Ventricular contraction: scaled by contractility (weakened in infarct & heart failure)
  let ventricle = 0;
  if (p >= 0.16 && p < 0.48) {
    const u = (p - 0.16) / 0.32;
    ventricle = Math.sin(Math.pow(u, 0.7) * Math.PI) * contractility;
  }

  // Systolic ejection boost for arterial blood velocity (peaks just after QRS)
  const pulseBoost = Math.exp(-Math.pow((p - 0.25) / 0.085, 2)) * contractility;

  // Synthetic realistic Lead-II ECG waveform
  const pWave = 0.16 * Math.exp(-Math.pow((p - 0.09) / 0.028, 2));
  const qWave = -0.14 * Math.exp(-Math.pow((p - 0.165) / 0.009, 2));
  const rWave = 1.0 * Math.exp(-Math.pow((p - 0.19) / 0.012, 2));
  const sWave = -0.24 * Math.exp(-Math.pow((p - 0.215) / 0.011, 2));
  const tWave = 0.28 * Math.exp(-Math.pow((p - 0.42) / 0.048, 2));

  // Classic STEMI ST-segment elevation plateau between S and T wave in coronary infarct
  const stElev =
    mode === 'infarct' && pathology.ischemicSeverity > 0.05
      ? 0.36 * pathology.ischemicSeverity * Math.exp(-Math.pow((p - 0.31) / 0.068, 2))
      : 0;

  const ecg = pWave + qWave + rWave + sWave + stElev + tWave;

  let phaseLabel: CardiacSample['phaseLabel'] = 'diastole';
  if (p < 0.16) phaseLabel = 'atrial_systole';
  else if (p < 0.46) phaseLabel = 'ventricular_systole';

  return { atria, ventricle, pulseBoost, ecg, phaseLabel };
}

interface BloodPath {
  id: string;
  curve: CatmullRomCurve3;
  oxygenated: boolean;
  arterial: boolean;
  length: number;
  baseSpeed: number;
}

interface BloodParticle {
  pathIdx: number;
  t: number;
  speedJitter: number;
  scale: number;
  radialOffset: Vector3;
}

const tubeVertexShader = /* glsl */ `
precision highp float;
uniform int uBodyProfile;
out vec2 vUv;
out vec3 vNormal;
out vec3 vViewPos;
${BODY_MORPH_GLSL}
void main() {
  vUv = uv;
  vec3 mp = applyBodyProfile(position, uBodyProfile);
  vec4 mv = modelViewMatrix * vec4(mp, 1.0);
  vViewPos = -mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`;

const tubeFragmentShader = /* glsl */ `
precision highp float;
in vec2 vUv;
in vec3 vNormal;
in vec3 vViewPos;
uniform float uFlowOffset;
uniform vec3 uColor;
uniform vec3 uHighlight;
uniform float uPulse;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  // Traveling directional wave packets along the vessel
  float wave1 = pow(0.5 + 0.5 * sin((vUv.x * 18.0 - uFlowOffset) * 6.28318), 4.0);
  float wave2 = pow(0.5 + 0.5 * sin((vUv.x * 6.0 - uFlowOffset * 0.6) * 6.28318), 3.0);
  float pulseWave = clamp(wave1 * 0.72 + wave2 * 0.45, 0.0, 1.0);

  vec3 n = normalize(vNormal);
  vec3 v = normalize(vViewPos);
  float core = 0.45 + 0.55 * abs(dot(n, v));

  vec3 col = mix(uColor, uHighlight, pulseWave * (0.65 + 0.35 * uPulse));
  float alpha = uOpacity * (0.20 + 0.75 * pulseWave) * core;
  fragColor = vec4(col * (1.0 + 0.45 * uPulse * pulseWave), alpha);
}
`;

const _pos = new Vector3();
const _tan = new Vector3();
const _up = new Vector3(0, 1, 0);
const _quat = new Quaternion();
const _scale = new Vector3();
const _mat = new Matrix4();

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => {
    obj.layers.set(layer);
  });
}

export class CirculatoryEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly paths: BloodPath[] = [];
  private readonly particles: BloodParticle[] = [];
  private readonly oxyMesh: InstancedMesh;
  private readonly deoxyMesh: InstancedMesh;
  private readonly oxyIndices: number[] = [];
  private readonly deoxyIndices: number[] = [];
  private readonly tubeMaterials: { id: string; mat: ShaderMaterial; arterial: boolean; oxygenated: boolean; baseOpacity: number }[] = [];
  private readonly heartGlowMesh: Mesh;
  private readonly heartGlowMat: MeshBasicMaterial;
  private flowClockArterial = 0;
  private flowClockVenous = 0;

  constructor() {
    this.group.name = 'effect-circulatory';
    this.group.visible = false;
    this.guidesGroup.name = 'circulatory-guides';
    this.group.add(this.guidesGroup);

    // Build Catmull-Rom curves from extracted real vessel centerlines
    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'circulatory' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const length = Math.max(0.05, curve.getLength());
      const oxygenated = entry.kind === 'artery' || entry.kind === 'pulmonary_vein';
      const arterial = entry.kind === 'artery' || entry.kind === 'pulmonary_artery';
      const baseSpeed = arterial ? 0.34 / Math.sqrt(length) : 0.22 / Math.sqrt(length);
      this.paths.push({ id, curve, oxygenated, arterial, length, baseSpeed });
    }

    // Create glowing vessel flow guide ribbons
    for (const p of this.paths) {
      const isAorta = p.id === 'aortaDescending';
      const isCoronary = p.id.startsWith('coronary');
      const radius = isAorta ? 0.0044 : isCoronary ? 0.0018 : 0.0026;
      const tubularSegments = Math.max(16, Math.min(72, Math.round(p.length * 95)));
      const tubeGeo = new TubeGeometry(p.curve, tubularSegments, radius, 6, false);

      const baseOpacity = isAorta ? 0.62 : 0.46;
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: tubeVertexShader,
        fragmentShader: tubeFragmentShader,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uBodyProfile: { value: 0 },
          uFlowOffset: { value: 0 },
          uColor: { value: new Color(p.oxygenated ? '#ef233c' : '#2563eb') },
          uHighlight: { value: new Color(p.oxygenated ? '#ff99a8' : '#7dd3fc') },
          uPulse: { value: 0 },
          uOpacity: { value: baseOpacity },
        },
      });
      const mesh = new Mesh(tubeGeo, mat);
      mesh.renderOrder = 2;
      this.guidesGroup.add(mesh);
      this.tubeMaterials.push({ id: p.id, mat, arterial: p.arterial, oxygenated: p.oxygenated, baseOpacity });
    }

    // Distribute blood flow corpuscles proportionally to vessel length
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    this.paths.forEach((p, pathIdx) => {
      const count = Math.max(8, Math.min(42, Math.round(p.length * 46)));
      for (let i = 0; i < count; i++) {
        const idx = this.particles.length;
        const spread = p.id === 'aortaDescending' ? 0.0032 : 0.0016;
        this.particles.push({
          pathIdx,
          t: (i + rand() * 0.65) / count,
          speedJitter: 0.88 + rand() * 0.24,
          scale: p.id.startsWith('coronary') ? 0.62 : p.id === 'aortaDescending' ? 1.25 : 0.92 + rand() * 0.28,
          radialOffset: new Vector3((rand() - 0.5) * spread, (rand() - 0.5) * spread, (rand() - 0.5) * spread),
        });
        if (p.oxygenated) this.oxyIndices.push(idx);
        else this.deoxyIndices.push(idx);
      }
    });

    // Sleek elongated glowing corpuscle geometry
    const cellGeo = new SphereGeometry(0.0044, 8, 6);
    cellGeo.scale(0.85, 2.1, 0.85);

    const oxyMat = new MeshBasicMaterial({
      color: new Color('#ff4766'),
      transparent: true,
      opacity: 0.92,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    const deoxyMat = new MeshBasicMaterial({
      color: new Color('#4da6ff'),
      transparent: true,
      opacity: 0.88,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });

    this.oxyMesh = new InstancedMesh(cellGeo, oxyMat, Math.max(1, this.oxyIndices.length));
    this.deoxyMesh = new InstancedMesh(cellGeo, deoxyMat, Math.max(1, this.deoxyIndices.length));
    this.oxyMesh.frustumCulled = false;
    this.deoxyMesh.frustumCulled = false;
    this.oxyMesh.renderOrder = 3;
    this.deoxyMesh.renderOrder = 3;
    this.group.add(this.oxyMesh, this.deoxyMesh);

    // Subtle systolic core glow inside heart center
    const heartCenter = ANCHORS_DATA.organs.heart?.center ?? [0.02, 1.29, 0.08];
    const glowGeo = new SphereGeometry(0.032, 16, 12);
    this.heartGlowMat = new MeshBasicMaterial({
      color: new Color('#ff3b5c'),
      transparent: true,
      opacity: 0.2,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.heartGlowMesh = new Mesh(glowGeo, this.heartGlowMat);
    this.heartGlowMesh.position.set(...heartCenter);
    this.heartGlowMesh.renderOrder = 1;
    this.group.add(this.heartGlowMesh);

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    cardiac: CardiacSample,
    bpm: number,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    const occludedSet = patho.occludedPathIds.length > 0 ? new Set(patho.occludedPathIds) : null;

    this.guidesGroup.visible = options.showGuides;
    this.oxyMesh.visible = options.showParticles;
    this.deoxyMesh.visible = options.showParticles;

    const bpmFactor = bpm / 72;
    const flowScale = patho.arterialFlowScale;
    const arterialVelMult = (0.55 + 1.85 * cardiac.pulseBoost) * bpmFactor * flowScale;
    const venousVelMult = (0.78 + 0.32 * cardiac.atria) * bpmFactor * (0.4 + 0.6 * flowScale);

    this.flowClockArterial += dt * 0.42 * arterialVelMult;
    this.flowClockVenous += dt * 0.26 * venousVelMult;

    if (options.showGuides) {
      for (const item of this.tubeMaterials) {
        item.mat.uniforms.uBodyProfile!.value = bpIdx;
        const isOccluded = occludedSet?.has(item.id) ?? false;
        const isAortaStress = item.id === 'aortaDescending' && patho.aorticStress > 0.05;
        const baseClock = item.arterial ? this.flowClockArterial : this.flowClockVenous;
        item.mat.uniforms.uFlowOffset!.value = isOccluded
          ? baseClock * (1 - patho.occlusionFactor * 0.92)
          : baseClock;
        item.mat.uniforms.uPulse!.value = isAortaStress
          ? Math.min(2.2, (0.6 + cardiac.pulseBoost * 1.4) * (1 + patho.aorticStress))
          : item.arterial
            ? cardiac.pulseBoost
            : cardiac.atria * 0.6;
        item.mat.uniforms.uOpacity!.value = isOccluded
          ? item.baseOpacity * (1 - patho.occlusionFactor * 0.72)
          : isAortaStress
            ? 0.88
            : item.baseOpacity;
        const colUniform = item.mat.uniforms.uColor!.value as Color;
        if (isOccluded && patho.occlusionFactor > 0.2) {
          colUniform.set('#991b1b');
        } else if (isAortaStress) {
          colUniform.set('#f97316');
        } else {
          colUniform.set(item.oxygenated ? '#ef233c' : '#2563eb');
        }
      }
    }

    // Update heart systolic core pulse (morphed to active body profile)
    const heartCenter = ANCHORS_DATA.organs.heart?.center ?? [0.02, 1.29, 0.08];
    _pos.set(...heartCenter);
    morphBodyVec3(_pos, bp);
    this.heartGlowMesh.position.copy(_pos);
    const glowScale = (0.85 + 0.35 * cardiac.ventricle) * pScale;
    this.heartGlowMesh.scale.setScalar(glowScale);
    this.heartGlowMat.opacity = 0.12 + 0.24 * cardiac.ventricle;

    if (options.showParticles) {
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i]!;
        const path = this.paths[pt.pathIdx]!;
        const isOccluded = occludedSet?.has(path.id) ?? false;
        const occMult = isOccluded ? Math.max(0.05, 1 - patho.occlusionFactor) : 1;
        const velMult = (path.arterial ? arterialVelMult : venousVelMult) * occMult;
        pt.t = (pt.t + dt * path.baseSpeed * pt.speedJitter * velMult) % 1;
      }

      const updateBatch = (mesh: InstancedMesh, indices: number[]) => {
        for (let slot = 0; slot < indices.length; slot++) {
          const pt = this.particles[indices[slot]!]!;
          const path = this.paths[pt.pathIdx]!;
          const isOccluded = occludedSet?.has(path.id) ?? false;
          const t = pt.t;
          path.curve.getPointAt(t, _pos);
          path.curve.getTangentAt(t, _tan).normalize();
          _pos.add(pt.radialOffset);
          morphBodyVec3(_pos, bp);
          _quat.setFromUnitVectors(_up, _tan);

          const edge = Math.min(t * 14, (1 - t) * 14, 1);
          const pulseStretch = path.arterial ? 1 + 0.35 * cardiac.pulseBoost : 1;
          const occScale = isOccluded && t > 0.38 ? Math.max(0.12, 1 - patho.occlusionFactor * 0.9) : 1;
          const s = pt.scale * edge * occScale * pScale;
          _scale.set(s, s * pulseStretch, s);
          _mat.compose(_pos, _quat, _scale);
          mesh.setMatrixAt(slot, _mat);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };

      updateBatch(this.oxyMesh, this.oxyIndices);
      updateBatch(this.deoxyMesh, this.deoxyIndices);
    }
  }

  dispose(): void {
    this.oxyMesh.geometry.dispose();
    (this.oxyMesh.material as MeshBasicMaterial).dispose();
    (this.deoxyMesh.material as MeshBasicMaterial).dispose();
    this.heartGlowMesh.geometry.dispose();
    this.heartGlowMat.dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

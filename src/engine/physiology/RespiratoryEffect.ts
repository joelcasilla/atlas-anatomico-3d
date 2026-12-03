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

export interface BreathSample {
  /** Lung inflation in [0, 1]: 0 = functional residual capacity, 1 = peak inspiration */
  inflation: number;
  /** Signed airflow velocity in [-1, 1]: positive = inspiring (downward), negative = expiring (upward) */
  flow: number;
  phaseLabel: 'inspiration' | 'expiration';
}

/**
 * Physiological & pathological ventilatory cycle (phase in [0, 1)):
 * - `inspRatio` defaults to 0.42 (normal I:E ~1:1.4)
 * - In COPD / asthma, `inspRatio` drops to ~0.26 (prolonged obstructed expiration!)
 */
export function evaluateBreathCycle(phase: number, inspRatio = 0.42): BreathSample {
  const p = ((phase % 1) + 1) % 1;
  const inspEnd = Math.max(0.2, Math.min(0.55, inspRatio));

  if (p < inspEnd) {
    const u = p / inspEnd;
    const inflation = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const flow = Math.sin(u * Math.PI);
    return { inflation, flow, phaseLabel: 'inspiration' };
  }

  const u = (p - inspEnd) / (1 - inspEnd);
  // Longer, flatter recoil curve when expiration is obstructed (low inspRatio)
  const recoilExp = inspEnd < 0.36 ? 0.62 : 0.82;
  const shaped = Math.pow(u, recoilExp);
  const inflation = 0.5 + 0.5 * Math.cos(shaped * Math.PI);
  const flow = -Math.sin(shaped * Math.PI) * (inspEnd < 0.36 ? 0.65 : 0.92);
  return { inflation, flow, phaseLabel: 'expiration' };
}

interface AirwayPath {
  id: string;
  curve: CatmullRomCurve3;
  length: number;
}

interface AirParticle {
  pathIdx: number;
  t: number;
  jitter: number;
  scale: number;
  offset: Vector3;
}

const airwayVertexShader = /* glsl */ `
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

const airwayFragmentShader = /* glsl */ `
precision highp float;
in vec2 vUv;
in vec3 vNormal;
in vec3 vViewPos;
uniform float uAirOffset;
uniform float uInspireMix;
uniform float uFlowMag;
layout(location = 0) out vec4 fragColor;
void main() {
  vec3 o2Color = vec3(0.22, 0.82, 1.0);
  vec3 co2Color = vec3(0.76, 0.48, 0.98);
  vec3 col = mix(co2Color, o2Color, uInspireMix);

  float wave = pow(0.5 + 0.5 * sin((vUv.x * 14.0 - uAirOffset) * 6.28318), 3.0);
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vViewPos);
  float core = 0.4 + 0.6 * abs(dot(n, v));
  float alpha = (0.14 + 0.52 * wave * (0.35 + 0.65 * uFlowMag)) * core;
  fragColor = vec4(col * (1.0 + 0.35 * wave), alpha);
}
`;

const _pos = new Vector3();
const _tan = new Vector3();
const _up = new Vector3(0, 1, 0);
const _quat = new Quaternion();
const _scale = new Vector3();
const _mat = new Matrix4();
const _colorO2 = new Color('#38e8ff');
const _colorCO2 = new Color('#c084fc');
const _tmpColor = new Color();

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => {
    obj.layers.set(layer);
  });
}

export class RespiratoryEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly paths: AirwayPath[] = [];
  private readonly particles: AirParticle[] = [];
  private readonly particleMesh: InstancedMesh;
  private readonly particleMat: MeshBasicMaterial;
  private readonly airwayMaterials: { side: 'left' | 'right'; mat: ShaderMaterial }[] = [];
  private readonly leftAlveoliGlow: Mesh;
  private readonly rightAlveoliGlow: Mesh;
  private readonly leftAlveoliMat: MeshBasicMaterial;
  private readonly rightAlveoliMat: MeshBasicMaterial;
  private airOffset = 0;

  constructor() {
    this.group.name = 'effect-respiratory';
    this.group.visible = false;
    this.guidesGroup.name = 'respiratory-guides';
    this.group.add(this.guidesGroup);

    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'respiratory' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const length = Math.max(0.05, curve.getLength());
      this.paths.push({ id, curve, length });
    }

    // Translucent bidirectional airway flow tubes
    for (const p of this.paths) {
      const tubeGeo = new TubeGeometry(p.curve, 48, 0.0046, 8, false);
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: airwayVertexShader,
        fragmentShader: airwayFragmentShader,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uBodyProfile: { value: 0 },
          uAirOffset: { value: 0 },
          uInspireMix: { value: 1 },
          uFlowMag: { value: 0.5 },
        },
      });
      const mesh = new Mesh(tubeGeo, mat);
      mesh.renderOrder = 2;
      this.guidesGroup.add(mesh);
      const side: 'left' | 'right' = p.id.toLowerCase().includes('right') ? 'right' : 'left';
      this.airwayMaterials.push({ side, mat });
    }

    // 220 airflow particles (O2 on inspiration, CO2 on expiration)
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    const perPath = Math.max(30, Math.round(220 / Math.max(1, this.paths.length)));
    this.paths.forEach((_, pathIdx) => {
      for (let i = 0; i < perPath; i++) {
        this.particles.push({
          pathIdx,
          t: (i + rand() * 0.7) / perPath,
          jitter: 0.85 + rand() * 0.3,
          scale: 0.75 + rand() * 0.5,
          offset: new Vector3((rand() - 0.5) * 0.007, (rand() - 0.5) * 0.005, (rand() - 0.5) * 0.007),
        });
      }
    });

    const geo = new SphereGeometry(0.0045, 8, 6);
    geo.scale(0.85, 1.9, 0.85);
    this.particleMat = new MeshBasicMaterial({
      color: new Color('#38e8ff'),
      transparent: true,
      opacity: 0.86,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.particleMesh = new InstancedMesh(geo, this.particleMat, Math.max(1, this.particles.length));
    this.particleMesh.frustumCulled = false;
    this.particleMesh.renderOrder = 3;
    this.group.add(this.particleMesh);

    // Subtle internal alveolar oxygenation halos inside each lung
    const leftCenter = ANCHORS_DATA.organs.leftLung?.center ?? [0.064, 1.29, 0.057];
    const rightCenter = ANCHORS_DATA.organs.rightLung?.center ?? [-0.057, 1.29, 0.057];
    const haloGeo = new SphereGeometry(0.052, 16, 12);
    haloGeo.scale(0.85, 1.55, 0.9);
    this.leftAlveoliMat = new MeshBasicMaterial({
      color: new Color('#38bdf8'),
      transparent: true,
      opacity: 0.14,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.rightAlveoliMat = this.leftAlveoliMat.clone();
    this.leftAlveoliGlow = new Mesh(haloGeo, this.leftAlveoliMat);
    this.leftAlveoliGlow.position.set(...leftCenter);
    this.rightAlveoliGlow = new Mesh(haloGeo, this.rightAlveoliMat);
    this.rightAlveoliGlow.position.set(...rightCenter);
    this.leftAlveoliGlow.renderOrder = 1;
    this.rightAlveoliGlow.renderOrder = 1;
    this.group.add(this.leftAlveoliGlow, this.rightAlveoliGlow);

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    breath: BreathSample,
    rpm: number,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    this.guidesGroup.visible = options.showGuides;
    this.particleMesh.visible = options.showParticles;

    const rpmFactor = rpm / 14;
    this.airOffset += dt * 0.95 * breath.flow * rpmFactor;
    const inspireMix = breath.flow >= 0 ? 1 : 0;
    const flowMag = Math.abs(breath.flow);

    if (options.showGuides) {
      for (const item of this.airwayMaterials) {
        item.mat.uniforms.uBodyProfile!.value = bpIdx;
        const sideScale = item.side === 'left' ? patho.leftAirflowScale : patho.rightAirflowScale;
        item.mat.uniforms.uAirOffset!.value = this.airOffset * Math.max(0.2, sideScale);
        item.mat.uniforms.uInspireMix!.value = inspireMix;
        item.mat.uniforms.uFlowMag!.value = flowMag * sideScale;
      }
    }

    const leftInf = Math.min(1.25, patho.lungHyperinflation * 0.5 + breath.inflation * patho.leftLungScale);
    const rightInf = Math.min(1.25, patho.lungHyperinflation * 0.5 + breath.inflation * patho.rightLungScale);
    const lc = ANCHORS_DATA.organs.leftLung?.center ?? [0.064, 1.29, 0.057];
    const rc = ANCHORS_DATA.organs.rightLung?.center ?? [-0.057, 1.29, 0.057];
    _pos.set(...lc); morphBodyVec3(_pos, bp); this.leftAlveoliGlow.position.copy(_pos);
    _pos.set(...rc); morphBodyVec3(_pos, bp); this.rightAlveoliGlow.position.copy(_pos);
    this.leftAlveoliGlow.scale.setScalar(Math.max(0.35, (0.88 - patho.leftLungCollapse * 0.45) + 0.24 * leftInf) * pScale);
    this.rightAlveoliGlow.scale.setScalar(Math.max(0.35, (0.88 - patho.rightLungCollapse * 0.45) + 0.24 * rightInf) * pScale);

    _tmpColor.copy(_colorCO2).lerp(_colorO2, 0.35 + 0.65 * Math.min(1, leftInf));
    this.leftAlveoliMat.color.copy(_tmpColor);
    this.leftAlveoliMat.opacity = (0.05 + 0.16 * Math.min(1, leftInf)) * Math.max(0.18, patho.leftAirflowScale);

    _tmpColor.copy(_colorCO2).lerp(_colorO2, 0.35 + 0.65 * Math.min(1, rightInf));
    this.rightAlveoliMat.color.copy(_tmpColor);
    this.rightAlveoliMat.opacity = (0.05 + 0.16 * Math.min(1, rightInf)) * Math.max(0.18, patho.rightAirflowScale);

    if (options.showParticles) {
      const targetColor = breath.flow >= 0 ? _colorO2 : _colorCO2;
      this.particleMat.color.lerp(targetColor, Math.min(1, dt * 8));
      this.particleMat.opacity = 0.32 + 0.58 * flowMag;

      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i]!;
        const path = this.paths[pt.pathIdx]!;
        const isRight = path.id.toLowerCase().includes('right');
        const sideScale = isRight ? patho.rightAirflowScale : patho.leftAirflowScale;
        const speed = 0.58 * pt.jitter * rpmFactor * Math.max(0.12, sideScale);
        pt.t = (pt.t + dt * speed * breath.flow) % 1;
        if (pt.t < 0) pt.t += 1;

        path.curve.getPointAt(pt.t, _pos);
        path.curve.getTangentAt(pt.t, _tan).normalize();
        if (breath.flow < 0) _tan.negate();

        const spreadFactor = 0.5 + 1.8 * Math.pow(pt.t, 2);
        _pos.addScaledVector(pt.offset, spreadFactor);
        morphBodyVec3(_pos, bp);

        _quat.setFromUnitVectors(_up, _tan);
        const edge = Math.min(pt.t * 10, (1 - pt.t) * 10, 1);
        const s = pt.scale * edge * (0.65 + 0.55 * flowMag) * Math.max(0.22, sideScale) * pScale;
        _scale.set(s, s * (1 + 0.6 * flowMag), s);
        _mat.compose(_pos, _quat, _scale);
        this.particleMesh.setMatrixAt(i, _mat);
      }
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    this.particleMesh.geometry.dispose();
    this.particleMat.dispose();
    this.leftAlveoliGlow.geometry.dispose();
    this.leftAlveoliMat.dispose();
    this.rightAlveoliMat.dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

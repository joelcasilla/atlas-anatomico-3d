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

export interface BladderSample {
  fill: number; // 0..1
  phase: 'filling' | 'voiding';
  voidFlow: number; // 0..1
}

/**
 * Cyclic urinary bladder filling (0..0.76) & detrusor voiding (0.76..1.0) model.
 */
export function evaluateBladderCycle(phase: number): BladderSample {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.76) {
    const u = p / 0.76;
    return { fill: 0.14 + 0.86 * u, phase: 'filling', voidFlow: 0 };
  }
  const u = (p - 0.76) / 0.24;
  const fill = 1.0 - 0.86 * (0.5 - 0.5 * Math.cos(u * Math.PI));
  const voidFlow = Math.sin(u * Math.PI);
  return { fill, phase: 'voiding', voidFlow };
}

interface UrinaryPath {
  id: string;
  kind: string;
  curve: CatmullRomCurve3;
  length: number;
  color: Color;
}

interface UrinaryParticle {
  pathIdx: number;
  t: number;
  jitter: number;
  scale: number;
}

const uGuideVert = /* glsl */ `
precision highp float;
uniform int uBodyProfile;
out vec2 vUv;
${BODY_MORPH_GLSL}
void main() {
  vUv = uv;
  vec3 mp = applyBodyProfile(position, uBodyProfile);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(mp, 1.0);
}
`;

const uGuideFrag = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform float uOffset;
uniform vec3 uColor;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  float wave = pow(0.5 + 0.5 * sin((vUv.x * 12.0 - uOffset) * 6.28318), 3.0);
  fragColor = vec4(uColor * (0.95 + 0.6 * wave), uOpacity * (0.2 + 0.8 * wave));
}
`;

const _pos = new Vector3();
const _tan = new Vector3();
const _up = new Vector3(0, 1, 0);
const _quat = new Quaternion();
const _scale = new Vector3();
const _mat = new Matrix4();
const _col = new Color();

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => obj.layers.set(layer));
}

export class UrinaryEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly paths: UrinaryPath[] = [];
  private readonly particles: UrinaryParticle[] = [];
  private readonly particleMesh: InstancedMesh;
  private readonly guides: { id: string; kind: string; mat: ShaderMaterial; baseOpacity: number }[] = [];
  private readonly kidneyGlowL: Mesh;
  private readonly kidneyGlowR: Mesh;
  private readonly kidneyMat: MeshBasicMaterial;
  private readonly bladderGlow: Mesh;
  private readonly bladderMat: MeshBasicMaterial;
  private readonly stoneMesh: Mesh;
  private readonly stoneMat: MeshBasicMaterial;
  private clock = 0;

  constructor() {
    this.group.name = 'effect-urinary';
    this.group.visible = false;
    this.guidesGroup.name = 'urinary-guides';
    this.group.add(this.guidesGroup);

    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'urinary' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const length = Math.max(0.04, curve.getLength());
      const color = entry.kind === 'renal_artery' ? new Color('#ef4444') : new Color('#facc15');
      this.paths.push({ id, kind: entry.kind, curve, length, color });
    }

    for (const p of this.paths) {
      const radius = p.kind === 'urethra' ? 0.0038 : 0.0028;
      const baseOpacity = p.kind === 'ureter' ? 0.56 : 0.48;
      const geo = new TubeGeometry(p.curve, 36, radius, 6, false);
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: uGuideVert,
        fragmentShader: uGuideFrag,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uBodyProfile: { value: 0 },
          uOffset: { value: 0 },
          uColor: { value: p.color.clone() },
          uOpacity: { value: baseOpacity },
        },
      });
      const mesh = new Mesh(geo, mat);
      mesh.renderOrder = 2;
      this.guidesGroup.add(mesh);
      this.guides.push({ id: p.id, kind: p.kind, mat, baseOpacity });
    }

    let seed = 777;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    this.paths.forEach((p, pathIdx) => {
      const count = p.kind === 'ureter' ? 24 : 14;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          pathIdx,
          t: (i + rand() * 0.6) / count,
          jitter: 0.85 + rand() * 0.3,
          scale: p.kind === 'ureter' ? 1.05 : 0.9,
        });
      }
    });

    const pGeo = new SphereGeometry(0.0044, 8, 6);
    pGeo.scale(0.85, 2.0, 0.85);
    const pMat = new ShaderMaterial({
      glslVersion: GLSL3,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        precision highp float;
        out vec3 vColor;
        void main() {
          #ifdef USE_INSTANCING_COLOR
            vColor = instanceColor;
          #else
            vColor = vec3(0.98, 0.82, 0.22);
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = vec4(vColor * 1.3, 0.92);
        }
      `,
    });
    this.particleMesh = new InstancedMesh(pGeo, pMat, Math.max(1, this.particles.length));
    this.particleMesh.frustumCulled = false;
    this.particleMesh.renderOrder = 3;
    this.group.add(this.particleMesh);

    // Glomerular filtration glows inside both kidneys
    const kGeo = new SphereGeometry(0.028, 14, 10);
    kGeo.scale(0.8, 1.45, 0.75);
    this.kidneyMat = new MeshBasicMaterial({
      color: new Color('#38bdf8'),
      transparent: true,
      opacity: 0.2,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.kidneyGlowL = new Mesh(kGeo, this.kidneyMat);
    this.kidneyGlowL.position.set(...(ANCHORS_DATA.organs.kidneyLeft?.center ?? [0.055, 1.11, 0.025]));
    this.kidneyGlowR = new Mesh(kGeo, this.kidneyMat);
    this.kidneyGlowR.position.set(...(ANCHORS_DATA.organs.kidneyRight?.center ?? [-0.055, 1.10, 0.025]));

    // Bladder internal urine volume glow
    this.bladderMat = new MeshBasicMaterial({
      color: new Color('#facc15'),
      transparent: true,
      opacity: 0.22,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.bladderGlow = new Mesh(new SphereGeometry(0.032, 16, 12), this.bladderMat);
    this.bladderGlow.position.set(...(ANCHORS_DATA.organs.bladder?.center ?? [0, 0.88, 0.08]));

    // Renal stone obstruction marker mid-ureterLeft (matches kidney-stones pathology focus on left ureter)
    const leftUreter = this.paths.find((p) => p.id === 'ureterLeft');
    const stonePos = leftUreter ? leftUreter.curve.getPointAt(0.45) : new Vector3(0.04, 0.98, 0.05);
    this.stoneMat = new MeshBasicMaterial({
      color: new Color('#fb923c'),
      transparent: true,
      opacity: 0.95,
      depthTest: true,
    });
    this.stoneMesh = new Mesh(new SphereGeometry(0.0085, 12, 10), this.stoneMat);
    this.stoneMesh.position.copy(stonePos);
    this.stoneMesh.visible = false;
    this.stoneMesh.renderOrder = 4;

    this.group.add(this.kidneyGlowL, this.kidneyGlowR, this.bladderGlow, this.stoneMesh);
    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    bladder: BladderSample,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    const mode = patho.urinaryMode;
    const sev = patho.urinarySeverity;
    const gfrScale = mode === 'ckd' ? Math.max(0.15, 1 - sev * 0.84) : 1.0;

    this.guidesGroup.visible = options.showGuides;
    this.particleMesh.visible = options.showParticles;
    this.clock += dt * 0.48 * gfrScale;

    const kPulse = (0.88 + 0.16 * Math.sin(this.clock * 8)) * pScale;
    _pos.set(...(ANCHORS_DATA.organs.kidneyLeft?.center ?? [0.055, 1.11, 0.025])); morphBodyVec3(_pos, bp); this.kidneyGlowL.position.copy(_pos);
    _pos.set(...(ANCHORS_DATA.organs.kidneyRight?.center ?? [-0.055, 1.10, 0.025])); morphBodyVec3(_pos, bp); this.kidneyGlowR.position.copy(_pos);
    this.kidneyGlowL.scale.setScalar(kPulse);
    this.kidneyGlowR.scale.setScalar(kPulse);
    this.kidneyMat.opacity = 0.06 + 0.18 * gfrScale;

    _pos.set(...(ANCHORS_DATA.organs.bladder?.center ?? [0, 0.88, 0.08])); morphBodyVec3(_pos, bp); this.bladderGlow.position.copy(_pos);
    this.bladderGlow.scale.setScalar((0.55 + 0.72 * bladder.fill) * pScale);
    this.bladderMat.opacity = 0.08 + 0.24 * bladder.fill;

    this.stoneMesh.visible = mode === 'kidney-stones' && sev > 0.05;
    if (this.stoneMesh.visible) {
      const lu = this.paths.find((p) => p.id === 'ureterLeft');
      if (lu) { lu.curve.getPointAt(0.45, _pos); morphBodyVec3(_pos, bp); this.stoneMesh.position.copy(_pos); }
      this.stoneMesh.scale.setScalar((0.45 + sev * 0.95) * pScale);
    }

    if (options.showGuides) {
      for (const g of this.guides) {
        g.mat.uniforms.uBodyProfile!.value = bpIdx;
        if (g.kind === 'urethra') {
          g.mat.uniforms.uOffset!.value = this.clock * 2.2;
          g.mat.uniforms.uOpacity!.value = bladder.voidFlow * 0.72;
        } else if (mode === 'kidney-stones' && g.id === 'ureterLeft' && sev > 0.05) {
          g.mat.uniforms.uOffset!.value = this.clock * Math.max(0.08, 1 - sev * 0.9);
          g.mat.uniforms.uOpacity!.value = g.baseOpacity * (1 - sev * 0.55);
        } else {
          g.mat.uniforms.uOffset!.value = this.clock;
          g.mat.uniforms.uOpacity!.value = g.baseOpacity * (g.kind === 'ureter' ? 0.3 + 0.7 * gfrScale : 1);
        }
      }
    }

    if (options.showParticles) {
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i]!;
        const path = this.paths[pt.pathIdx]!;
        let speed = 0.42 * pt.jitter * gfrScale;
        let vis = 1.0;

        if (path.kind === 'urethra') {
          speed = 0.95 * bladder.voidFlow;
          vis = bladder.voidFlow;
        } else if (path.kind === 'renal_artery') {
          speed = 0.65 * pt.jitter;
        } else if (mode === 'kidney-stones' && path.id === 'ureterLeft' && sev > 0.05) {
          speed *= Math.max(0.06, 1 - sev * 0.92);
          if (pt.t > 0.46) vis = Math.max(0.08, 1 - sev * 0.92);
        }

        pt.t = (pt.t + dt * speed) % 1;
        path.curve.getPointAt(pt.t, _pos);
        path.curve.getTangentAt(pt.t, _tan).normalize();
        morphBodyVec3(_pos, bp);
        _quat.setFromUnitVectors(_up, _tan);

        const edge = Math.min(pt.t * 10, (1 - pt.t) * 10, 1);
        _scale.setScalar(pt.scale * edge * vis * pScale);
        _mat.compose(_pos, _quat, _scale);
        this.particleMesh.setMatrixAt(i, _mat);

        _col.copy(path.color);
        if (mode === 'kidney-stones' && path.id === 'ureterLeft' && pt.t <= 0.46 && sev > 0.3) {
          _col.set('#fb7185'); // hematuria/irritation warning proximal to stone
        }
        this.particleMesh.setColorAt(i, _col);
      }
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as ShaderMaterial).dispose();
    this.kidneyGlowL.geometry.dispose();
    this.kidneyMat.dispose();
    this.bladderGlow.geometry.dispose();
    this.bladderMat.dispose();
    this.stoneMesh.geometry.dispose();
    this.stoneMat.dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

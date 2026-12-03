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

interface GiPath {
  id: string;
  kind: string;
  curve: CatmullRomCurve3;
  length: number;
  color: Color;
  baseSpeed: number;
}

interface GiParticle {
  pathIdx: number;
  t: number;
  jitter: number;
  scale: number;
}

const giGuideVert = /* glsl */ `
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

const giGuideFrag = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform float uOffset;
uniform vec3 uColor;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  float wave = pow(0.5 + 0.5 * sin((vUv.x * 12.0 - uOffset) * 6.28318), 3.0);
  fragColor = vec4(uColor * (0.9 + 0.65 * wave), uOpacity * (0.22 + 0.78 * wave));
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

export class DigestiveEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly paths: GiPath[] = [];
  private readonly particles: GiParticle[] = [];
  private readonly particleMesh: InstancedMesh;
  private readonly guides: { kind: string; mat: ShaderMaterial; baseColor: Color; baseOpacity: number }[] = [];
  private readonly stoneMesh: Mesh;
  private readonly stoneMat: MeshBasicMaterial;
  private clock = 0;

  constructor() {
    this.group.name = 'effect-digestive';
    this.group.visible = false;
    this.guidesGroup.name = 'digestive-guides';
    this.group.add(this.guidesGroup);

    const colorForKind = (kind: string): Color => {
      if (kind === 'bile') return new Color('#10b981');
      if (kind === 'pancreatic') return new Color('#22d3ee');
      if (kind === 'portal') return new Color('#a3e635');
      if (kind === 'chyme') return new Color('#f97316');
      return new Color('#fbbf24');
    };

    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'digestive' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const length = Math.max(0.05, curve.getLength());
      const color = colorForKind(entry.kind);
      const baseSpeed = entry.kind === 'bile' || entry.kind === 'pancreatic' ? 0.36 : 0.22 / Math.sqrt(length);
      this.paths.push({ id, kind: entry.kind, curve, length, color, baseSpeed });
    }

    for (const p of this.paths) {
      const radius = p.kind === 'bolus' || p.kind === 'chyme' ? 0.0052 : 0.0028;
      const baseOpacity = p.kind === 'bile' || p.kind === 'pancreatic' ? 0.62 : 0.44;
      const geo = new TubeGeometry(p.curve, 44, radius, 6, false);
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: giGuideVert,
        fragmentShader: giGuideFrag,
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
      this.guides.push({ kind: p.kind, mat, baseColor: p.color.clone(), baseOpacity });
    }

    let seed = 2026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    this.paths.forEach((p, pathIdx) => {
      const count = p.kind === 'bolus' || p.kind === 'chyme' ? 34 : 18;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          pathIdx,
          t: (i + rand() * 0.6) / count,
          jitter: 0.85 + rand() * 0.3,
          scale: p.kind === 'bolus' || p.kind === 'chyme' ? 1.25 : 0.82,
        });
      }
    });

    const pGeo = new SphereGeometry(0.0052, 8, 6);
    pGeo.scale(0.95, 1.55, 0.95);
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
            vColor = vec3(1.0, 0.78, 0.25);
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = vec4(vColor * 1.25, 0.92);
        }
      `,
    });
    this.particleMesh = new InstancedMesh(pGeo, pMat, Math.max(1, this.particles.length));
    this.particleMesh.frustumCulled = false;
    this.particleMesh.renderOrder = 3;
    this.group.add(this.particleMesh);

    // Gallstone obstruction marker placed on bileDuctPath (visible only in gallstones pathology)
    const bilePath = this.paths.find((p) => p.kind === 'bile');
    const stonePos = bilePath ? bilePath.curve.getPointAt(0.45) : new Vector3(-0.02, 1.13, 0.08);
    this.stoneMat = new MeshBasicMaterial({
      color: new Color('#fde047'),
      transparent: true,
      opacity: 0.95,
      depthTest: true,
    });
    this.stoneMesh = new Mesh(new SphereGeometry(0.009, 14, 10), this.stoneMat);
    this.stoneMesh.position.copy(stonePos);
    this.stoneMesh.visible = false;
    this.stoneMesh.renderOrder = 4;
    this.group.add(this.stoneMesh);

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    const mode = patho.digestiveMode;
    const sev = patho.digestiveSeverity;

    this.guidesGroup.visible = options.showGuides;
    this.particleMesh.visible = options.showParticles;
    this.clock += dt * 0.35;

    this.stoneMesh.visible = mode === 'gallstones' && sev > 0.05;
    if (this.stoneMesh.visible) {
      const bilePath = this.paths.find((p) => p.kind === 'bile');
      if (bilePath) {
        bilePath.curve.getPointAt(0.45, _pos);
        morphBodyVec3(_pos, bp);
        this.stoneMesh.position.copy(_pos);
      }
      const s = (0.5 + sev * 0.95 + 0.1 * Math.sin(this.clock * 14)) * pScale;
      this.stoneMesh.scale.setScalar(s);
    }

    if (options.showGuides) {
      for (const g of this.guides) {
        g.mat.uniforms.uBodyProfile!.value = bpIdx;
        let speedScale = 1.0;
        let op = g.baseOpacity;
        const c = g.mat.uniforms.uColor!.value as Color;
        c.copy(g.baseColor);

        if (mode === 'gallstones' && g.kind === 'bile' && sev > 0.05) {
          speedScale = Math.max(0.08, 1 - sev * 0.9);
          op *= Math.max(0.25, 1 - sev * 0.65);
          c.set('#f59e0b');
        } else if (mode === 'cirrhosis' && g.kind === 'portal' && sev > 0.05) {
          speedScale = Math.max(0.15, 1 - sev * 0.82);
          c.set('#ef4444');
        } else if (mode === 'pancreatitis' && g.kind === 'pancreatic' && sev > 0.05) {
          speedScale = Math.max(0.12, 1 - sev * 0.85);
          c.set('#f97316');
        }
        g.mat.uniforms.uOffset!.value = this.clock * speedScale;
        g.mat.uniforms.uOpacity!.value = op;
      }
    }

    if (options.showParticles) {
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i]!;
        const path = this.paths[pt.pathIdx]!;
        let speedScale = 1.0;
        let visScale = 1.0;

        if (mode === 'gallstones' && path.kind === 'bile' && sev > 0.05) {
          speedScale = Math.max(0.06, 1 - sev * 0.92);
          if (pt.t > 0.48) visScale = Math.max(0.1, 1 - sev * 0.9);
        } else if (mode === 'cirrhosis' && path.kind === 'portal' && sev > 0.05) {
          speedScale = Math.max(0.18, 1 - sev * 0.8);
        } else if (mode === 'pancreatitis' && path.kind === 'pancreatic' && sev > 0.05) {
          speedScale = Math.max(0.1, 1 - sev * 0.88);
        } else if (mode === 'crohns' && (path.kind === 'bolus' || path.kind === 'chyme')) {
          speedScale = 1 + sev * 0.75;
        }

        pt.t = (pt.t + dt * path.baseSpeed * pt.jitter * speedScale) % 1;
        path.curve.getPointAt(pt.t, _pos);
        path.curve.getTangentAt(pt.t, _tan).normalize();
        morphBodyVec3(_pos, bp);
        _quat.setFromUnitVectors(_up, _tan);

        const edge = Math.min(pt.t * 10, (1 - pt.t) * 10, 1);
        const s = pt.scale * edge * visScale * pScale;
        _scale.setScalar(s);
        _mat.compose(_pos, _quat, _scale);
        this.particleMesh.setMatrixAt(i, _mat);

        _col.copy(path.color);
        if (mode === 'cirrhosis' && path.kind === 'portal' && sev > 0.3) _col.set('#f87171');
        if (mode === 'crohns' && path.kind === 'chyme' && sev > 0.3) _col.set('#fb7185');
        this.particleMesh.setColorAt(i, _col);
      }
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as ShaderMaterial).dispose();
    this.stoneMesh.geometry.dispose();
    this.stoneMat.dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

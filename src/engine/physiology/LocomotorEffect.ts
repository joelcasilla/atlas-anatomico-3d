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
import {
  NORMAL_PATHOLOGY_MODIFIERS,
  type LocomotorMode,
  type PathologySimModifiers,
} from './types.js';

interface LoadPath {
  id: string;
  curve: CatmullRomCurve3;
}

interface MarrowParticle {
  origin: Vector3;
  dir: Vector3;
  t: number;
  speed: number;
  scale: number;
}

const loadVert = /* glsl */ `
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

const loadFrag = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform float uOffset;
uniform vec3 uColor;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  float wave = pow(0.5 + 0.5 * sin((vUv.x * 12.0 - uOffset) * 6.28318), 3.0);
  fragColor = vec4(uColor * (0.9 + 0.65 * wave), uOpacity * (0.2 + 0.8 * wave));
}
`;

const _pos = new Vector3();
const _quat = new Quaternion();
const _scale = new Vector3();
const _mat = new Matrix4();
const _col = new Color();

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => obj.layers.set(layer));
}

export class LocomotorEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly loadPaths: LoadPath[] = [];
  private readonly loadMats: ShaderMaterial[] = [];
  private readonly marrowParticles: MarrowParticle[] = [];
  private readonly marrowMesh: InstancedMesh;
  private readonly hotspotMesh: Mesh;
  private readonly hotspotMat: MeshBasicMaterial;
  private clock = 0;

  constructor() {
    this.group.name = 'effect-locomotor';
    this.group.visible = false;
    this.guidesGroup.name = 'locomotor-guides';
    this.group.add(this.guidesGroup);

    // Mechanical load distribution axes (spine -> femurs -> knees)
    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'locomotor' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      this.loadPaths.push({ id, curve });
      const geo = new TubeGeometry(curve, 40, 0.0034, 6, false);
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: loadVert,
        fragmentShader: loadFrag,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uBodyProfile: { value: 0 },
          uOffset: { value: 0 },
          uColor: { value: new Color('#38bdf8') },
          uOpacity: { value: 0.45 },
        },
      });
      const mesh = new Mesh(geo, mat);
      mesh.renderOrder = 2;
      this.guidesGroup.add(mesh);
      this.loadMats.push(mat);
    }

    // Hematopoiesis & convective heat shimmer instanced particles around marrow/core anchors
    const marrowOrigins = [
      ANCHORS_DATA.organs.sternum?.center,
      ANCHORS_DATA.organs.pelvis?.center,
      ANCHORS_DATA.organs.lumbarVertebrae?.center,
      ANCHORS_DATA.organs.femurLeft?.center,
      ANCHORS_DATA.organs.femurRight?.center,
    ].filter((c): c is [number, number, number] => Boolean(c));

    let seed = 5150;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    for (const orig of marrowOrigins) {
      for (let i = 0; i < 24; i++) {
        const dir = new Vector3(rand() - 0.5, rand() - 0.3, rand() - 0.5).normalize();
        this.marrowParticles.push({
          origin: new Vector3(...orig),
          dir,
          t: rand(),
          speed: 0.35 + rand() * 0.4,
          scale: 0.75 + rand() * 0.45,
        });
      }
    }

    const pGeo = new SphereGeometry(0.0044, 8, 6);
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
            vColor = vec3(0.98, 0.35, 0.42);
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = vec4(vColor * 1.3, 0.88);
        }
      `,
    });
    this.marrowMesh = new InstancedMesh(pGeo, pMat, Math.max(1, this.marrowParticles.length));
    this.marrowMesh.frustumCulled = false;
    this.marrowMesh.renderOrder = 3;
    this.group.add(this.marrowMesh);

    // Focal pathology pain/inflammation halo (rotator cuff, knee osteoarthritis, melanoma)
    this.hotspotMat = new MeshBasicMaterial({
      color: new Color('#ef4444'),
      transparent: true,
      opacity: 0.32,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.hotspotMesh = new Mesh(new SphereGeometry(0.036, 16, 12), this.hotspotMat);
    this.hotspotMesh.visible = false;
    this.hotspotMesh.renderOrder = 4;
    this.group.add(this.hotspotMesh);

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    mode: LocomotorMode,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    const pMode = patho.locomotorModePatho;
    const sev = patho.locomotorSeverity;

    this.clock += dt;
    this.guidesGroup.visible = options.showGuides && (mode === 'gait' || mode === 'core' || pMode === 'osteoarthritis' || pMode === 'osteoporosis');
    this.marrowMesh.visible = options.showParticles && (mode === 'marrow' || mode === 'thermal' || pMode === 'osteoporosis');

    if (this.guidesGroup.visible) {
      for (const mat of this.loadMats) {
        mat.uniforms.uBodyProfile!.value = bpIdx;
        mat.uniforms.uOffset!.value = this.clock * 0.55;
        const c = mat.uniforms.uColor!.value as Color;
        if (pMode === 'osteoarthritis' && sev > 0.1) c.set('#f43f5e');
        else if (pMode === 'osteoporosis' && sev > 0.1) c.set('#f59e0b');
        else c.set('#38bdf8');
      }
    }

    if (this.marrowMesh.visible) {
      const densityScale = pMode === 'osteoporosis' ? Math.max(0.25, 1 - sev * 0.72) : 1.0;
      for (let i = 0; i < this.marrowParticles.length; i++) {
        const mp = this.marrowParticles[i]!;
        mp.t = (mp.t + dt * mp.speed) % 1;
        const dist = mp.t * (mode === 'thermal' ? 0.14 : 0.085);
        _pos.copy(mp.origin).addScaledVector(mp.dir, dist);
        if (mode === 'thermal') _pos.y += mp.t * 0.12;
        morphBodyVec3(_pos, bp);

        const fade = Math.sin(mp.t * Math.PI);
        _quat.identity();
        _scale.setScalar(mp.scale * fade * densityScale * pScale);
        _mat.compose(_pos, _quat, _scale);
        this.marrowMesh.setMatrixAt(i, _mat);

        if (mode === 'thermal') {
          _col.setRGB(1.0, 0.45 + 0.35 * (1 - mp.t), 0.14);
        } else {
          _col.setRGB(0.98, 0.25 + 0.3 * fade, 0.38);
        }
        this.marrowMesh.setColorAt(i, _col);
      }
      this.marrowMesh.instanceMatrix.needsUpdate = true;
      if (this.marrowMesh.instanceColor) this.marrowMesh.instanceColor.needsUpdate = true;
    }

    this.hotspotMesh.visible = false;
    if (sev > 0.05) {
      const pulse = 0.82 + 0.32 * Math.sin(this.clock * 7.5);
      if (pMode === 'rotator-cuff' && ANCHORS_DATA.organs.supraspinatusRight) {
        this.hotspotMesh.visible = true;
        _pos.set(...ANCHORS_DATA.organs.supraspinatusRight.center); morphBodyVec3(_pos, bp);
        this.hotspotMesh.position.copy(_pos);
        this.hotspotMesh.scale.setScalar(pulse * (0.65 + 0.6 * sev) * pScale);
        this.hotspotMat.color.set('#f43f5e');
        this.hotspotMat.opacity = 0.18 + 0.28 * sev;
      } else if (pMode === 'osteoarthritis' && ANCHORS_DATA.organs.kneeLeft) {
        this.hotspotMesh.visible = true;
        _pos.set(...ANCHORS_DATA.organs.kneeLeft.center); morphBodyVec3(_pos, bp);
        this.hotspotMesh.position.copy(_pos);
        this.hotspotMesh.scale.setScalar(pulse * (0.7 + 0.65 * sev) * pScale);
        this.hotspotMat.color.set('#fb7185');
        this.hotspotMat.opacity = 0.18 + 0.30 * sev;
      } else if (pMode === 'melanoma') {
        this.hotspotMesh.visible = true;
        _pos.set(-0.08, 1.38, -0.04); morphBodyVec3(_pos, bp);
        this.hotspotMesh.position.copy(_pos);
        this.hotspotMesh.scale.setScalar(0.55 * pulse * (0.6 + 0.5 * sev) * pScale);
        this.hotspotMat.color.set('#fb7185');
        this.hotspotMat.opacity = 0.25 + 0.30 * sev;
      }
    }
  }

  dispose(): void {
    this.marrowMesh.geometry.dispose();
    (this.marrowMesh.material as ShaderMaterial).dispose();
    this.hotspotMesh.geometry.dispose();
    this.hotspotMat.dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

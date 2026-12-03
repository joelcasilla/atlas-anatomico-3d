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
import { NORMAL_PATHOLOGY_MODIFIERS, type LymphNodeAnchor, type PathologySimModifiers } from './types.js';

interface LymphPath {
  id: string;
  curve: CatmullRomCurve3;
  length: number;
}

interface LymphCell {
  pathIdx: number;
  t: number;
  jitter: number;
  scale: number;
}

const lGuideVert = /* glsl */ `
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

const lGuideFrag = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform float uOffset;
uniform vec3 uColor;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  float wave = pow(0.5 + 0.5 * sin((vUv.x * 14.0 - uOffset) * 6.28318), 3.0);
  fragColor = vec4(uColor * (0.9 + 0.65 * wave), uOpacity * (0.2 + 0.8 * wave));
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

export class LymphaticEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly paths: LymphPath[] = [];
  private readonly cells: LymphCell[] = [];
  private readonly cellMesh: InstancedMesh;
  private readonly nodeMesh: InstancedMesh;
  private readonly lymphNodes: LymphNodeAnchor[] = ANCHORS_DATA.lymphNodes ?? [];
  private readonly guides: ShaderMaterial[] = [];
  private clock = 0;

  constructor() {
    this.group.name = 'effect-lymphatic';
    this.group.visible = false;
    this.guidesGroup.name = 'lymphatic-guides';
    this.group.add(this.guidesGroup);

    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'lymphatic' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      this.paths.push({ id, curve, length: Math.max(0.05, curve.getLength()) });
    }

    for (const p of this.paths) {
      const geo = new TubeGeometry(p.curve, 44, 0.0026, 6, false);
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: lGuideVert,
        fragmentShader: lGuideFrag,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uBodyProfile: { value: 0 },
          uOffset: { value: 0 },
          uColor: { value: new Color('#34d399') },
          uOpacity: { value: 0.48 },
        },
      });
      const mesh = new Mesh(geo, mat);
      mesh.renderOrder = 2;
      this.guidesGroup.add(mesh);
      this.guides.push(mat);
    }

    let seed = 808;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    this.paths.forEach((p, pathIdx) => {
      const count = Math.max(16, Math.round(p.length * 36));
      for (let i = 0; i < count; i++) {
        this.cells.push({
          pathIdx,
          t: (i + rand() * 0.6) / count,
          jitter: 0.85 + rand() * 0.3,
          scale: 0.85 + rand() * 0.35,
        });
      }
    });

    const instShader = {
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
            vColor = vec3(0.20, 0.92, 0.60);
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = vec4(vColor * 1.3, 0.90);
        }
      `,
    };

    const cellGeo = new SphereGeometry(0.0042, 8, 6);
    cellGeo.scale(0.85, 1.85, 0.85);
    this.cellMesh = new InstancedMesh(cellGeo, new ShaderMaterial(instShader), Math.max(1, this.cells.length));
    this.cellMesh.frustumCulled = false;
    this.cellMesh.renderOrder = 3;

    const nodeGeo = new SphereGeometry(0.0068, 10, 8);
    this.nodeMesh = new InstancedMesh(nodeGeo, new ShaderMaterial(instShader), Math.max(1, this.lymphNodes.length));
    this.nodeMesh.frustumCulled = false;
    this.nodeMesh.renderOrder = 2;

    this.group.add(this.cellMesh, this.nodeMesh);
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
    const isLymphoma = patho.lymphMode === 'lymphoma' && patho.lymphSeverity > 0.05;
    const sev = patho.lymphSeverity;
    const drainScale = isLymphoma ? Math.max(0.22, 1 - sev * 0.75) : 1.0;

    this.guidesGroup.visible = options.showGuides;
    this.cellMesh.visible = options.showParticles;
    this.nodeMesh.visible = options.showGuides || options.showParticles;
    this.clock += dt * 0.34 * drainScale;

    if (options.showGuides) {
      for (const mat of this.guides) {
        mat.uniforms.uBodyProfile!.value = bpIdx;
        mat.uniforms.uOffset!.value = this.clock;
        (mat.uniforms.uColor!.value as Color).set(isLymphoma ? '#f472b6' : '#34d399');
        mat.uniforms.uOpacity!.value = 0.48 * (0.4 + 0.6 * drainScale);
      }
    }

    for (let i = 0; i < this.lymphNodes.length; i++) {
      const n = this.lymphNodes[i]!;
      const pulse = 0.5 + 0.5 * Math.sin(this.clock * 8 + i * 0.9);
      const isSwollenZone = n.zone === 'neck' || n.zone === 'thorax' || n.zone === 'abdomen';
      const swell = isLymphoma && isSwollenZone ? 1 + sev * 1.35 : 1;
      const s = (0.72 + 0.42 * pulse) * swell * pScale;
      _pos.set(...n.pos);
      morphBodyVec3(_pos, bp);
      _quat.identity();
      _scale.setScalar(s);
      _mat.compose(_pos, _quat, _scale);
      this.nodeMesh.setMatrixAt(i, _mat);

      if (isLymphoma && isSwollenZone) {
        _col.setRGB(1.0, 0.22 + 0.35 * pulse, 0.55);
      } else {
        _col.setRGB(0.18 + 0.25 * pulse, 0.88 + 0.12 * pulse, 0.56);
      }
      this.nodeMesh.setColorAt(i, _col);
    }
    this.nodeMesh.instanceMatrix.needsUpdate = true;
    if (this.nodeMesh.instanceColor) this.nodeMesh.instanceColor.needsUpdate = true;

    if (options.showParticles) {
      for (let i = 0; i < this.cells.length; i++) {
        const c = this.cells[i]!;
        const path = this.paths[c.pathIdx]!;
        c.t = (c.t + dt * 0.24 * c.jitter * drainScale) % 1;
        path.curve.getPointAt(c.t, _pos);
        path.curve.getTangentAt(c.t, _tan).normalize();
        morphBodyVec3(_pos, bp);
        _quat.setFromUnitVectors(_up, _tan);

        const edge = Math.min(c.t * 10, (1 - c.t) * 10, 1);
        _scale.setScalar(c.scale * edge * pScale);
        _mat.compose(_pos, _quat, _scale);
        this.cellMesh.setMatrixAt(i, _mat);

        _col.set(isLymphoma ? '#f472b6' : '#6ee7b7');
        this.cellMesh.setColorAt(i, _col);
      }
      this.cellMesh.instanceMatrix.needsUpdate = true;
      if (this.cellMesh.instanceColor) this.cellMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.cellMesh.geometry.dispose();
    (this.cellMesh.material as ShaderMaterial).dispose();
    this.nodeMesh.geometry.dispose();
    (this.nodeMesh.material as ShaderMaterial).dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

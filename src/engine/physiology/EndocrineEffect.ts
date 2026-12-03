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
  type EndocrineAxisMode,
  type PathologySimModifiers,
} from './types.js';

interface HormonePath {
  id: string;
  axis: EndocrineAxisMode;
  curve: CatmullRomCurve3;
  color: Color;
}

interface HormonePacket {
  pathIdx: number;
  t: number;
  jitter: number;
  scale: number;
}

const AXIS_COLORS: Record<EndocrineAxisMode, string> = {
  stress: '#fb923c',
  metabolic: '#34d399',
  thyroid: '#c084fc',
  circadian: '#60a5fa',
};

const hGuideVert = /* glsl */ `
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

const hGuideFrag = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform float uOffset;
uniform vec3 uColor;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  float wave = pow(0.5 + 0.5 * sin((vUv.x * 10.0 - uOffset) * 6.28318), 3.0);
  fragColor = vec4(uColor * (0.95 + 0.65 * wave), uOpacity * (0.18 + 0.82 * wave));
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

export class EndocrineEffect {
  readonly group = new Group();
  private readonly guidesGroup = new Group();
  private readonly paths: HormonePath[] = [];
  private readonly packets: HormonePacket[] = [];
  private readonly packetMesh: InstancedMesh;
  private readonly guides: { axis: EndocrineAxisMode; mat: ShaderMaterial }[] = [];
  private readonly glandHalos: { id: string; key: string; axes: EndocrineAxisMode[]; mesh: Mesh; mat: MeshBasicMaterial; baseRadius: number }[] = [];
  private clock = 0;

  constructor() {
    this.group.name = 'effect-endocrine';
    this.group.visible = false;
    this.guidesGroup.name = 'endocrine-guides';
    this.group.add(this.guidesGroup);

    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'endocrine' || entry.points.length < 2) continue;
      const axis = entry.kind as EndocrineAxisMode;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const color = new Color(AXIS_COLORS[axis] ?? '#fb923c');
      this.paths.push({ id, axis, curve, color });
    }

    for (const p of this.paths) {
      const geo = new TubeGeometry(p.curve, 40, 0.0028, 6, false);
      const mat = new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: hGuideVert,
        fragmentShader: hGuideFrag,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uBodyProfile: { value: 0 },
          uOffset: { value: 0 },
          uColor: { value: p.color.clone() },
          uOpacity: { value: 0.5 },
        },
      });
      const mesh = new Mesh(geo, mat);
      mesh.renderOrder = 2;
      this.guidesGroup.add(mesh);
      this.guides.push({ axis: p.axis, mat });
    }

    let seed = 404;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    this.paths.forEach((_, pathIdx) => {
      for (let i = 0; i < 20; i++) {
        this.packets.push({
          pathIdx,
          t: (i + rand() * 0.6) / 20,
          jitter: 0.85 + rand() * 0.3,
          scale: 0.9 + rand() * 0.4,
        });
      }
    });

    const geo = new SphereGeometry(0.0048, 8, 6);
    const mat = new ShaderMaterial({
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
            vColor = vec3(1.0, 0.6, 0.25);
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = vec4(vColor * 1.35, 0.92);
        }
      `,
    });
    this.packetMesh = new InstancedMesh(geo, mat, Math.max(1, this.packets.length));
    this.packetMesh.frustumCulled = false;
    this.packetMesh.renderOrder = 3;
    this.group.add(this.packetMesh);

    // Pulsing gland secretion halos at real anatomical gland centroids
    const glandSpecs: { id: string; key: string; axes: EndocrineAxisMode[]; radius: number }[] = [
      { id: 'hypophysis', key: 'hypophysis', axes: ['stress', 'thyroid'], radius: 0.014 },
      { id: 'pineal', key: 'pineal', axes: ['circadian'], radius: 0.013 },
      { id: 'thyroid', key: 'thyroid', axes: ['thyroid'], radius: 0.024 },
      { id: 'adrenalLeft', key: 'adrenalLeft', axes: ['stress'], radius: 0.018 },
      { id: 'adrenalRight', key: 'adrenalRight', axes: ['stress'], radius: 0.018 },
      { id: 'pancreas', key: 'pancreas', axes: ['metabolic'], radius: 0.028 },
    ];
    const haloGeo = new SphereGeometry(1, 14, 10);
    for (const spec of glandSpecs) {
      const anchor = ANCHORS_DATA.organs[spec.key];
      if (!anchor) continue;
      const hMat = new MeshBasicMaterial({
        color: new Color(AXIS_COLORS[spec.axes[0]!]),
        transparent: true,
        opacity: 0.28,
        blending: AdditiveBlending,
        depthTest: true,
        depthWrite: false,
      });
      const hMesh = new Mesh(haloGeo, hMat);
      hMesh.position.set(...anchor.center);
      hMesh.scale.setScalar(spec.radius);
      hMesh.renderOrder = 1;
      this.group.add(hMesh);
      this.glandHalos.push({ id: spec.id, key: spec.key, axes: spec.axes, mesh: hMesh, mat: hMat, baseRadius: spec.radius });
    }

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    axis: EndocrineAxisMode,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    const mode = patho.endocrineMode;
    const sev = patho.endocrineSeverity;

    this.guidesGroup.visible = options.showGuides;
    this.packetMesh.visible = options.showParticles;
    this.clock += dt * 0.44;

    for (const h of this.glandHalos) {
      const anchor = ANCHORS_DATA.organs[h.key];
      if (anchor) { _pos.set(...anchor.center); morphBodyVec3(_pos, bp); h.mesh.position.copy(_pos); }
      const isActive = h.axes.includes(axis);
      const pulse = 0.85 + 0.35 * Math.sin(this.clock * 9 + h.baseRadius * 40);
      let extraScale = 1.0;
      let op = isActive ? 0.34 : 0.09;
      h.mat.color.set(AXIS_COLORS[axis]);

      if (mode === 'goiter' && h.id === 'thyroid' && sev > 0.05) {
        extraScale = 1 + sev * 0.9;
        op = 0.45;
        h.mat.color.set('#f472b6');
      } else if (mode === 'diabetes' && h.id === 'pancreas' && sev > 0.05) {
        op = Math.max(0.05, 0.34 * (1 - sev * 0.85));
        h.mat.color.set('#f87171');
      }

      h.mesh.scale.setScalar(h.baseRadius * pulse * extraScale * pScale);
      h.mat.opacity = op;
    }

    if (options.showGuides) {
      for (const g of this.guides) {
        g.mat.uniforms.uBodyProfile!.value = bpIdx;
        const active = g.axis === axis;
        g.mat.uniforms.uOffset!.value = this.clock * (active ? 1.15 : 0.45);
        const op = active ? 0.62 : 0.10;
        g.mat.uniforms.uOpacity!.value =
          mode === 'diabetes' && g.axis === 'metabolic' && sev > 0.05 ? op * (1 - sev * 0.5) : op;
        const c = g.mat.uniforms.uColor!.value as Color;
        c.set(mode === 'diabetes' && g.axis === 'metabolic' && sev > 0.3 ? '#fb7185' : AXIS_COLORS[g.axis]);
      }
    }

    if (options.showParticles) {
      for (let i = 0; i < this.packets.length; i++) {
        const pt = this.packets[i]!;
        const path = this.paths[pt.pathIdx]!;
        const active = path.axis === axis;
        let speed = (active ? 0.45 : 0.16) * pt.jitter;
        let vis = active ? 1.0 : 0.25;

        if (mode === 'diabetes' && path.axis === 'metabolic' && sev > 0.05) {
          speed *= Math.max(0.22, 1 - sev * 0.72);
          vis *= Math.max(0.25, 1 - sev * 0.65);
        } else if (mode === 'goiter' && path.axis === 'thyroid' && sev > 0.05) {
          speed *= 1 + sev * 0.85;
          vis = 1.25;
        }

        pt.t = (pt.t + dt * speed) % 1;
        path.curve.getPointAt(pt.t, _pos);
        path.curve.getTangentAt(pt.t, _tan).normalize();
        morphBodyVec3(_pos, bp);
        _quat.setFromUnitVectors(_up, _tan);

        const edge = Math.min(pt.t * 10, (1 - pt.t) * 10, 1);
        _scale.setScalar(pt.scale * edge * vis * pScale);
        _mat.compose(_pos, _quat, _scale);
        this.packetMesh.setMatrixAt(i, _mat);

        _col.copy(path.color);
        if (mode === 'diabetes' && path.axis === 'metabolic' && sev > 0.3) _col.set('#f87171');
        this.packetMesh.setColorAt(i, _col);
      }
      this.packetMesh.instanceMatrix.needsUpdate = true;
      if (this.packetMesh.instanceColor) this.packetMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.packetMesh.geometry.dispose();
    (this.packetMesh.material as ShaderMaterial).dispose();
    if (this.glandHalos[0]) this.glandHalos[0].mesh.geometry.dispose();
    for (const h of this.glandHalos) h.mat.dispose();
    for (const child of this.guidesGroup.children) {
      const m = child as Mesh;
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
  }
}

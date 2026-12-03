import {
  AdditiveBlending,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  GLSL3,
  Group,
  InstancedMesh,
  LineSegments,
  Matrix4,
  Object3D,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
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
  type BrainActivityMode,
  type BrainNodeAnchor,
  type PathologySimModifiers,
} from './types.js';

interface NerveTract {
  id: string;
  kind: string;
  curve: CatmullRomCurve3;
  length: number;
}

interface ActionPotential {
  tractIdx: number;
  t: number;
  speed: number;
  direction: 1 | -1;
  scale: number;
}

interface SynapseArc {
  a: number;
  b: number;
  lobeA: BrainNodeAnchor['lobe'];
  lobeB: BrainNodeAnchor['lobe'];
}

const arcVertexShader = /* glsl */ `
precision highp float;
in float aPhase;
in float aArcT;
in float aWeight;
uniform float uTime;
uniform int uBodyProfile;
out float vIntensity;
${BODY_MORPH_GLSL}
void main() {
  float wave = fract(aArcT - uTime * (1.2 + 0.5 * aPhase) + aPhase * 3.7);
  float pulse = exp(-pow((wave - 0.5) / 0.14, 2.0));
  vIntensity = (0.14 + 0.95 * pulse) * aWeight;
  vec3 mp = applyBodyProfile(position, uBodyProfile);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(mp, 1.0);
}
`;

const arcFragmentShader = /* glsl */ `
precision highp float;
in float vIntensity;
uniform vec3 uColorA;
uniform vec3 uColorB;
layout(location = 0) out vec4 fragColor;
void main() {
  if (vIntensity < 0.03) discard;
  vec3 col = mix(uColorA, uColorB, clamp(vIntensity, 0.0, 1.0));
  fragColor = vec4(col * (1.0 + 0.5 * vIntensity), clamp(vIntensity * 0.82, 0.0, 0.95));
}
`;

const _pos = new Vector3();
const _tan = new Vector3();
const _up = new Vector3(0, 1, 0);
const _quat = new Quaternion();
const _scale = new Vector3();
const _mat = new Matrix4();
const _color = new Color();

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => {
    obj.layers.set(layer);
  });
}

function lobeActivityWeight(lobe: BrainNodeAnchor['lobe'], pos: [number, number, number], mode: BrainActivityMode): number {
  switch (mode) {
    case 'vision':
      if (lobe === 'occipital') return 1.0;
      if (lobe === 'temporal' || lobe === 'parietal') return 0.55;
      return 0.18;
    case 'language':
      // Left hemisphere (+X) Broca (frontal) & Wernicke (temporal) dominant
      if (pos[0] > 0.005 && (lobe === 'frontal' || lobe === 'temporal')) return 1.0;
      if (lobe === 'parietal') return 0.52;
      return 0.2;
    case 'motor':
      if (lobe === 'frontal' || lobe === 'parietal' || lobe === 'cerebellum') return 1.0;
      return 0.22;
    case 'memory':
      if (lobe === 'limbic' || lobe === 'temporal' || lobe === 'frontal') return 1.0;
      return 0.22;
    case 'global':
    default:
      return 0.82;
  }
}

function tractActivityWeight(kind: string, mode: BrainActivityMode): number {
  switch (mode) {
    case 'vision':
      return kind === 'sensory' ? 1.35 : kind === 'spinal' ? 0.35 : 0.2;
    case 'language':
      return kind === 'autonomic' ? 0.85 : kind === 'spinal' ? 0.45 : 0.25;
    case 'motor':
      return kind === 'spinal' || kind === 'peripheral' ? 1.35 : 0.3;
    case 'memory':
      return kind === 'autonomic' ? 1.15 : kind === 'spinal' ? 0.45 : 0.25;
    case 'global':
    default:
      return 0.9;
  }
}

export class NervousEffect {
  readonly group = new Group();
  private readonly connectomeGroup = new Group();
  private readonly tracts: NerveTract[] = [];
  private readonly sparks: ActionPotential[] = [];
  private readonly sparkMesh: InstancedMesh;
  private readonly nodeMesh: InstancedMesh;
  private readonly arcLines: LineSegments;
  private readonly arcMat: ShaderMaterial;
  private readonly arcWeightsAttr: Float32BufferAttribute;
  private readonly arcs: SynapseArc[] = [];
  private readonly nodes: BrainNodeAnchor[] = ANCHORS_DATA.brainNodes;
  private readonly arcSegmentsPerPair = 8;
  private simTime = 0;

  constructor() {
    this.group.name = 'effect-nervous';
    this.group.visible = false;
    this.connectomeGroup.name = 'brain-connectome';
    this.group.add(this.connectomeGroup);

    // 1. Build 3D synaptic node spheres inside the real brain lobes
    const nodeGeo = new SphereGeometry(0.0046, 10, 8);
    const nodeMat = new ShaderMaterial({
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
            vColor = vec3(1.0, 0.85, 0.3);
          #endif
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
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
    this.nodeMesh = new InstancedMesh(nodeGeo, nodeMat, Math.max(1, this.nodes.length));
    this.nodeMesh.frustumCulled = false;
    this.nodeMesh.renderOrder = 3;
    this.connectomeGroup.add(this.nodeMesh);

    // 2. Build curved inter-nodal synaptic connectome arcs (nearest neighbors + long-range association fibers)
    const brainCenter = new Vector3(...(ANCHORS_DATA.organs.cerebrum?.center ?? [0, 1.64, 0.036]));
    for (let i = 0; i < this.nodes.length; i++) {
      const a = this.nodes[i]!;
      const pa = new Vector3(...a.pos);
      const candidates: { idx: number; dist: number }[] = [];
      for (let j = i + 1; j < this.nodes.length; j++) {
        const pb = new Vector3(...this.nodes[j]!.pos);
        const dist = pa.distanceTo(pb);
        if (dist > 0.02 && dist < 0.095) candidates.push({ idx: j, dist });
      }
      candidates.sort((x, y) => x.dist - y.dist);
      for (const c of candidates.slice(0, 3)) {
        this.arcs.push({ a: i, b: c.idx, lobeA: a.lobe, lobeB: this.nodes[c.idx]!.lobe });
      }
    }

    const segs = this.arcSegmentsPerPair;
    const totalVerts = this.arcs.length * segs * 2;
    const positions = new Float32Array(totalVerts * 3);
    const phases = new Float32Array(totalVerts);
    const arcTs = new Float32Array(totalVerts);
    const weights = new Float32Array(totalVerts).fill(1);

    let vCursor = 0;
    this.arcs.forEach((arc, arcIdx) => {
      const pa = new Vector3(...this.nodes[arc.a]!.pos);
      const pb = new Vector3(...this.nodes[arc.b]!.pos);
      // Gently bow inward toward brain center so arcs stay anatomically inside the cortex
      const mid = pa.clone().add(pb).multiplyScalar(0.5).lerp(brainCenter, 0.22);
      const curve = new CatmullRomCurve3([pa, mid, pb]);
      const phaseSeed = ((arcIdx * 0.6180339) % 1);
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const p0 = curve.getPoint(t0);
        const p1 = curve.getPoint(t1);
        positions[vCursor * 3] = p0.x;
        positions[vCursor * 3 + 1] = p0.y;
        positions[vCursor * 3 + 2] = p0.z;
        phases[vCursor] = phaseSeed;
        arcTs[vCursor] = t0;
        vCursor++;

        positions[vCursor * 3] = p1.x;
        positions[vCursor * 3 + 1] = p1.y;
        positions[vCursor * 3 + 2] = p1.z;
        phases[vCursor] = phaseSeed;
        arcTs[vCursor] = t1;
        vCursor++;
      }
    });

    const arcGeo = new BufferGeometry();
    arcGeo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    arcGeo.setAttribute('aPhase', new Float32BufferAttribute(phases, 1));
    arcGeo.setAttribute('aArcT', new Float32BufferAttribute(arcTs, 1));
    this.arcWeightsAttr = new Float32BufferAttribute(weights, 1);
    arcGeo.setAttribute('aWeight', this.arcWeightsAttr);

    this.arcMat = new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: arcVertexShader,
      fragmentShader: arcFragmentShader,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBodyProfile: { value: 0 },
        uColorA: { value: new Color('#38bdf8') },
        uColorB: { value: new Color('#fde047') },
      },
    });
    this.arcLines = new LineSegments(arcGeo, this.arcMat);
    this.arcLines.frustumCulled = false;
    this.arcLines.renderOrder = 2;
    this.connectomeGroup.add(this.arcLines);

    // 3. Build spinal & peripheral nerve impulse pathways
    for (const [id, entry] of Object.entries(ANCHORS_DATA.pathways)) {
      if (entry.system !== 'nervous' || entry.points.length < 2) continue;
      const pts = entry.points.map(([x, y, z]) => new Vector3(x, y, z));
      const curve = new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const length = Math.max(0.05, curve.getLength());
      this.tracts.push({ id, kind: entry.kind, curve, length });
    }

    let seed = 9001;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    this.tracts.forEach((tr, tractIdx) => {
      const count = tr.kind === 'spinal' ? 28 : tr.kind === 'sensory' ? 14 : 18;
      for (let i = 0; i < count; i++) {
        // Sensory tracts travel afferently (+1 from eye -> occipital); spinal/peripheral carry bidirectional motor & sensory!
        const direction: 1 | -1 = tr.kind === 'sensory' ? 1 : i % 3 === 0 ? -1 : 1;
        this.sparks.push({
          tractIdx,
          t: (i + rand() * 0.7) / count,
          speed: (0.62 + rand() * 0.55) / Math.sqrt(tr.length),
          direction,
          scale: tr.kind === 'spinal' ? 1.15 : 0.9 + rand() * 0.35,
        });
      }
    });

    const sparkGeo = new SphereGeometry(0.0042, 8, 6);
    sparkGeo.scale(0.75, 3.2, 0.75);
    const sparkMat = new ShaderMaterial({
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
            vColor = vec3(0.99, 0.88, 0.28);
          #endif
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = vec4(vColor * 1.45, 0.94);
        }
      `,
    });
    this.sparkMesh = new InstancedMesh(sparkGeo, sparkMat, Math.max(1, this.sparks.length));
    this.sparkMesh.frustumCulled = false;
    this.sparkMesh.renderOrder = 3;
    this.group.add(this.sparkMesh);

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    mode: BrainActivityMode,
    options: { visible: boolean; showParticles: boolean; showGuides: boolean; pathology?: PathologySimModifiers; bodyProfile?: BodyProfile },
  ): void {
    this.group.visible = options.visible;
    if (!options.visible) return;

    const bp = options.bodyProfile ?? 'male';
    const bpIdx = BODY_PROFILE_INDEX[bp];
    const pScale = BODY_PROFILE_DEFAULTS[bp].particleScale;
    const patho = options.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;
    const nMode = patho.neuralMode;
    const sev = patho.neuralSeverity;
    const timeRate = nMode === 'epilepsy' ? 1 + sev * 2.4 : nMode === 'alzheimer' ? 1 - sev * 0.52 : 1;

    this.simTime += dt * timeRate;
    this.connectomeGroup.visible = options.showGuides || options.showParticles;
    this.arcLines.visible = options.showGuides;
    this.sparkMesh.visible = options.showParticles;

    // 1. Pulse cortical connectome nodes according to active cognitive mode & pathology
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i]!;
      let w = lobeActivityWeight(n.lobe, n.pos, mode);
      let isStorm = false;

      if (nMode === 'stroke' && sev > 0.05) {
        // Left hemisphere (+X) silenced by ischemia; right hemisphere compensates
        if (n.pos[0] > 0.005) w *= Math.max(0.04, 1 - sev * 0.96);
        else w = Math.min(1, w * (1 + sev * 0.3));
      } else if (nMode === 'epilepsy' && sev > 0.05) {
        // Hypersynchronous seizure storm across cortex
        w = Math.min(1.4, 0.55 + sev * 0.95);
        isStorm = true;
      } else if (nMode === 'alzheimer' && sev > 0.05) {
        // Progressive synaptic loss in temporal/limbic/frontal hubs
        const vuln = n.lobe === 'temporal' || n.lobe === 'limbic' || n.lobe === 'frontal' ? 0.9 : 0.55;
        w *= Math.max(0.08, 1 - sev * vuln);
      }

      const osc = isStorm
        ? 0.5 + 0.5 * Math.sin(this.simTime * 11.5 + (i % 3) * 0.4)
        : 0.5 + 0.5 * Math.sin(this.simTime * (4.2 + (i % 5) * 0.9) + i * 1.7);
      const fire = Math.pow(osc, isStorm ? 1.4 : 2.2) * w;
      const s = Math.max(0.18, 0.48 + 1.15 * fire) * pScale;
      _pos.set(...n.pos);
      morphBodyVec3(_pos, bp);
      _quat.identity();
      _scale.setScalar(s);
      _mat.compose(_pos, _quat, _scale);
      this.nodeMesh.setMatrixAt(i, _mat);

      if (isStorm) {
        // Electric magenta-gold seizure flashes
        _color.setRGB(1.0, 0.25 + 0.72 * fire, 0.85 - 0.55 * fire);
      } else if (nMode === 'stroke' && sev > 0.05 && n.pos[0] > 0.005) {
        _color.setRGB(0.55 * (1 - sev * 0.5), 0.14, 0.22);
      } else {
        _color.setRGB(0.22 + 0.78 * fire, 0.72 + 0.25 * fire, 1.0 - 0.65 * fire);
      }
      this.nodeMesh.setColorAt(i, _color);
    }
    this.nodeMesh.instanceMatrix.needsUpdate = true;
    if (this.nodeMesh.instanceColor) this.nodeMesh.instanceColor.needsUpdate = true;

    // 2. Update connectome arc activity weights & shader clock
    if (options.showGuides) {
      this.arcMat.uniforms.uTime!.value = this.simTime;
      this.arcMat.uniforms.uBodyProfile!.value = bpIdx;
      const cA = this.arcMat.uniforms.uColorA!.value as Color;
      const cB = this.arcMat.uniforms.uColorB!.value as Color;
      if (nMode === 'epilepsy' && sev > 0.05) {
        cA.set('#f43f5e');
        cB.set('#fef08a');
      } else if (nMode === 'alzheimer' && sev > 0.05) {
        cA.set('#64748b');
        cB.set('#93c5fd');
      } else {
        cA.set('#38bdf8');
        cB.set('#fde047');
      }

      const arr = this.arcWeightsAttr.array as Float32Array;
      const vertsPerArc = this.arcSegmentsPerPair * 2;
      for (let i = 0; i < this.arcs.length; i++) {
        const arc = this.arcs[i]!;
        const nA = this.nodes[arc.a]!;
        const nB = this.nodes[arc.b]!;
        let wA = lobeActivityWeight(arc.lobeA, nA.pos, mode);
        let wB = lobeActivityWeight(arc.lobeB, nB.pos, mode);

        if (nMode === 'stroke' && sev > 0.05) {
          if (nA.pos[0] > 0.005) wA *= Math.max(0.03, 1 - sev * 0.96);
          if (nB.pos[0] > 0.005) wB *= Math.max(0.03, 1 - sev * 0.96);
        } else if (nMode === 'epilepsy' && sev > 0.05) {
          wA = 1.25;
          wB = 1.25;
        } else if (nMode === 'alzheimer' && sev > 0.05) {
          wA *= Math.max(0.06, 1 - sev * 0.86);
          wB *= Math.max(0.06, 1 - sev * 0.86);
        }

        const w = Math.max(wA, wB) * 0.65 + Math.min(wA, wB) * 0.35;
        const base = i * vertsPerArc;
        for (let k = 0; k < vertsPerArc; k++) arr[base + k] = w;
      }
      this.arcWeightsAttr.needsUpdate = true;
    }

    // 3. Advance action potential sparks along spinal & peripheral tracts
    if (options.showParticles) {
      for (let i = 0; i < this.sparks.length; i++) {
        const sp = this.sparks[i]!;
        const tr = this.tracts[sp.tractIdx]!;
        let w = tractActivityWeight(tr.kind, mode);
        let speedScale = 1.0;
        let dropout = 1.0;
        let isPain = false;

        if (nMode === 'ms' && sev > 0.05) {
          // Demyelinating conduction slowing & patchy mid-axon conduction block
          speedScale = Math.max(0.28, 1 - sev * 0.68);
          const block = Math.sin(sp.t * 19.0 + i * 2.1);
          if (block < -0.25 * (2 - sev)) dropout = 0.14;
        } else if (nMode === 'sciatica' && sev > 0.05) {
          if (tr.id.startsWith('nerveLeg') || tr.id === 'spinalTract') {
            speedScale = 1 + sev * 1.1;
            w = 1.45;
            isPain = true;
          }
        } else if (nMode === 'epilepsy' && sev > 0.05) {
          speedScale = 1 + sev * 1.4;
          w = 1.35;
        } else if (nMode === 'stroke' && sev > 0.05) {
          // Contralateral right-side motor weakness (left brain controls right limbs!)
          if (tr.id.endsWith('Right')) {
            w *= Math.max(0.15, 1 - sev * 0.82);
            speedScale = Math.max(0.35, 1 - sev * 0.6);
          }
        }

        sp.t = (sp.t + dt * sp.speed * sp.direction * (0.65 + 0.55 * w) * speedScale) % 1;
        if (sp.t < 0) sp.t += 1;

        tr.curve.getPointAt(sp.t, _pos);
        tr.curve.getTangentAt(sp.t, _tan).normalize();
        morphBodyVec3(_pos, bp);
        if (sp.direction < 0) _tan.negate();
        _quat.setFromUnitVectors(_up, _tan);

        const edge = Math.min(sp.t * 10, (1 - sp.t) * 10, 1);
        const s = sp.scale * edge * (0.55 + 0.65 * w) * dropout * pScale;
        _scale.set(s, s * 1.15, s);
        _mat.compose(_pos, _quat, _scale);
        this.sparkMesh.setMatrixAt(i, _mat);

        if (isPain) {
          _color.setRGB(1.0, 0.24, 0.12);
        } else if (nMode === 'epilepsy' && sev > 0.05) {
          _color.setRGB(1.0, 0.35, 0.85);
        } else if (sp.direction > 0) {
          _color.setRGB(1.0 * w, 0.84 * w, 0.25);
        } else {
          _color.setRGB(0.24, 0.86 * w, 1.0 * w);
        }
        this.sparkMesh.setColorAt(i, _color);
      }
      this.sparkMesh.instanceMatrix.needsUpdate = true;
      if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.nodeMesh.geometry.dispose();
    (this.nodeMesh.material as ShaderMaterial).dispose();
    this.arcLines.geometry.dispose();
    this.arcMat.dispose();
    this.sparkMesh.geometry.dispose();
    (this.sparkMesh.material as ShaderMaterial).dispose();
  }
}

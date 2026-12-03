import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  GLSL3,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { LAYER_EFFECTS } from '../atlas/index.js';
import { morphBodyVec3, type BodyProfile } from './bodyMorph.js';
import { NORMAL_PATHOLOGY_MODIFIERS, type PathologySimModifiers } from './types.js';

/**
 * Custom organic tissue shader matching AtlasMaterials lighting (key + fill + hemi + rim + optional emissive pulse),
 * so dedicated 3D female reproductive & mammary organs blend seamlessly into the WebGL2 anatomy scene.
 */
const organVert = /* glsl */ `
precision highp float;
out vec3 vNormal;
out vec3 vViewPos;
out vec3 vLocalPos;
void main() {
  vLocalPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`;

const organFrag = /* glsl */ `
precision highp float;
in vec3 vNormal;
in vec3 vViewPos;
in vec3 vLocalPos;
uniform vec3 uBaseColor;
uniform vec3 uGlowColor;
uniform float uGlowIntensity;
uniform float uOpacity;
layout(location = 0) out vec4 fragColor;
void main() {
  vec3 v = normalize(vViewPos);
  vec3 n = normalize(vNormal);
  if (dot(n, v) < 0.0) n = -n;
  vec3 key = normalize(vec3(0.35, 0.55, 0.75));
  vec3 fill = normalize(vec3(-0.6, -0.25, 0.45));
  float hemi = 0.5 + 0.5 * n.y;
  vec3 col = uBaseColor * (0.30 + 0.16 * hemi + 0.62 * max(dot(n, key), 0.0) + 0.16 * max(dot(n, fill), 0.0));
  vec3 h = normalize(key + v);
  col += vec3(0.12) * pow(max(dot(n, h), 0.0), 26.0);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  col += uGlowColor * uGlowIntensity * (0.38 + 0.62 * rim);
  float alpha = clamp(uOpacity * (0.65 + 0.55 * rim), 0.12, 1.0);
  fragColor = vec4(col, alpha);
}
`;

function createOrganMaterial(hex: string, opacity = 0.92, glowHex = '#f472b6'): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: organVert,
    fragmentShader: organFrag,
    transparent: opacity < 0.99,
    depthTest: true,
    depthWrite: opacity >= 0.85,
    side: DoubleSide,
    uniforms: {
      uBaseColor: { value: new Color(hex) },
      uGlowColor: { value: new Color(glowHex) },
      uGlowIntensity: { value: 0.08 },
      uOpacity: { value: opacity },
    },
  });
}

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => obj.layers.set(layer));
}

/**
 * Dedicated 3D anatomical organ layer for:
 * - Adult Female: uterus, fallopian tubes, paired ovaries, bilateral mammary glands + lactiferous ducts,
 *   plus dynamic 4D pathology meshes (pregnancy fetal heartbeat, uterine fibroids, ovarian PCOS cysts, breast lesion).
 * - Child / Pediatric: intracardiac VSD shunt jet glow for pediatric congenital heart simulation.
 */
export class BodyProfileOrgans {
  readonly group = new Group();
  private readonly femaleGroup = new Group();
  private readonly uterusGroup = new Group();
  private readonly uterusMesh: Mesh;
  private readonly uterusMat: ShaderMaterial;
  private readonly ovaryL: Mesh;
  private readonly ovaryR: Mesh;
  private readonly ovaryMat: ShaderMaterial;
  private readonly mammaryL: Mesh;
  private readonly mammaryR: Mesh;
  private readonly mammaryMat: ShaderMaterial;

  // Dynamic 4D female pathology overlays
  private readonly fetalHeartGlow: Mesh;
  private readonly fetalHeartMat: MeshBasicMaterial;
  private readonly fibroidGroup = new Group();
  private readonly pcosGroup = new Group();
  private readonly breastTumorMesh: Mesh;
  private readonly breastTumorMat: MeshBasicMaterial;

  // Pediatric VSD intracardiac shunt jet
  private readonly vsdShuntMesh: Mesh;
  private readonly vsdShuntMat: MeshBasicMaterial;

  private simTime = 0;

  constructor() {
    this.group.name = 'body-profile-organs';
    this.femaleGroup.name = 'female-organs';
    this.femaleGroup.visible = false;
    this.group.add(this.femaleGroup);

    // 1. Anatomically sculpted anteverted Uterus (pear-like lathe profile: cervix -> isthmus -> corpus -> fundus)
    const uterusProfile = [
      new Vector2(0.001, -0.036), // external cervical os
      new Vector2(0.009, -0.032),
      new Vector2(0.011, -0.018), // cervix
      new Vector2(0.013, -0.004), // isthmus
      new Vector2(0.021, 0.012),  // lower corpus
      new Vector2(0.028, 0.028),  // upper corpus
      new Vector2(0.026, 0.040),  // fundus shoulder
      new Vector2(0.015, 0.047),  // fundus dome
      new Vector2(0.001, 0.049),  // fundus apex
    ];
    const uterusGeo = new LatheGeometry(uterusProfile, 24);
    uterusGeo.scale(1.0, 1.0, 0.72); // physiologically flattened anteroposteriorly
    this.uterusMat = createOrganMaterial('#c45b6e', 0.94, '#fb7185');
    this.uterusMesh = new Mesh(uterusGeo, this.uterusMat);
    this.uterusGroup.add(this.uterusMesh);

    // Uterine pelvic anchor (canonical adult pelvic coords morphed to female: posterior-superior to bladder)
    const uterusAnchor = morphBodyVec3(new Vector3(0.0, 0.905, 0.062), 'female');
    this.uterusGroup.position.copy(uterusAnchor);
    this.uterusGroup.rotation.x = 0.44; // realistic ~25 deg anteversion over bladder
    this.femaleGroup.add(this.uterusGroup);

    // 2. Paired Fallopian Tubes arching gracefully from uterine cornua to ovaries
    const tubeMat = createOrganMaterial('#d16b7e', 0.92, '#f472b6');
    for (const side of [1, -1]) {
      const curve = new CatmullRomCurve3([
        new Vector3(side * 0.020, 0.032, 0.0),
        new Vector3(side * 0.044, 0.038, -0.005),
        new Vector3(side * 0.064, 0.028, -0.014),
        new Vector3(side * 0.070, 0.012, -0.016),
      ]);
      const tubeMesh = new Mesh(new TubeGeometry(curve, 22, 0.0036, 10, false), tubeMat);
      this.uterusGroup.add(tubeMesh);
    }

    // 3. Paired Ovaries cradled beneath fallopian fimbriae
    const ovaryGeo = new SphereGeometry(0.0135, 16, 12);
    ovaryGeo.scale(1.25, 0.85, 0.72);
    this.ovaryMat = createOrganMaterial('#e8c3a5', 0.95, '#fbbf24');
    this.ovaryL = new Mesh(ovaryGeo, this.ovaryMat);
    this.ovaryL.position.set(0.060, 0.008, -0.014);
    this.ovaryR = new Mesh(ovaryGeo, this.ovaryMat);
    this.ovaryR.position.set(-0.060, 0.008, -0.014);
    this.uterusGroup.add(this.ovaryL, this.ovaryR);

    // 4. Bilateral Female Mammary Glands (soft contoured glandular tissue over anterior thorax)
    const mammaryGeo = new SphereGeometry(0.062, 22, 16);
    mammaryGeo.scale(1.02, 0.96, 0.64);
    this.mammaryMat = createOrganMaterial('#df9aa6', 0.46, '#f472b6');
    const mamAnchorL = morphBodyVec3(new Vector3(0.076, 1.295, 0.165), 'female');
    const mamAnchorR = morphBodyVec3(new Vector3(-0.076, 1.295, 0.165), 'female');
    this.mammaryL = new Mesh(mammaryGeo, this.mammaryMat);
    this.mammaryL.position.copy(mamAnchorL);
    this.mammaryR = new Mesh(mammaryGeo, this.mammaryMat);
    this.mammaryR.position.copy(mamAnchorR);
    this.femaleGroup.add(this.mammaryL, this.mammaryR);

    // 5. Dynamic 4D Female Pathology Overlays
    // 5a. Fetal cardiac rhythm glow inside gravid uterus (pregnancy-physiology)
    this.fetalHeartMat = new MeshBasicMaterial({
      color: new Color('#fb7185'),
      transparent: true,
      opacity: 0.45,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.fetalHeartGlow = new Mesh(new SphereGeometry(0.018, 16, 12), this.fetalHeartMat);
    this.fetalHeartGlow.position.set(0, 0.018, 0.004);
    this.fetalHeartGlow.visible = false;
    this.uterusGroup.add(this.fetalHeartGlow);

    // 5b. Uterine fibroid nodules & ectopic endometriosis implants
    const fibMat = createOrganMaterial('#9f1239', 0.95, '#fb7185');
    const fibPositions: [number, number, number, number][] = [
      [0.016, 0.036, 0.012, 0.012],
      [-0.018, 0.024, 0.010, 0.010],
      [0.056, 0.004, -0.008, 0.007],
      [-0.052, 0.012, -0.006, 0.007],
    ];
    const fibGeo = new SphereGeometry(1, 12, 10);
    for (const [x, y, z, r] of fibPositions) {
      const m = new Mesh(fibGeo, fibMat);
      m.position.set(x, y, z);
      m.scale.setScalar(r);
      this.fibroidGroup.add(m);
    }
    this.fibroidGroup.visible = false;
    this.uterusGroup.add(this.fibroidGroup);

    // 5c. PCOS peripheral ovarian follicular cyst rings
    const cystMat = new MeshBasicMaterial({
      color: new Color('#fde047'),
      transparent: true,
      opacity: 0.82,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    const cystGeo = new SphereGeometry(0.0042, 8, 6);
    for (const side of [1, -1]) {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const c = new Mesh(cystGeo, cystMat);
        c.position.set(
          side * 0.060 + Math.cos(ang) * 0.015,
          0.008 + Math.sin(ang) * 0.010,
          -0.014 + Math.sin(ang * 2) * 0.005,
        );
        this.pcosGroup.add(c);
      }
    }
    this.pcosGroup.visible = false;
    this.uterusGroup.add(this.pcosGroup);

    // 5d. Left upper-outer quadrant breast carcinoma lesion marker
    this.breastTumorMat = new MeshBasicMaterial({
      color: new Color('#f43f5e'),
      transparent: true,
      opacity: 0.9,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.breastTumorMesh = new Mesh(new SphereGeometry(0.014, 14, 12), this.breastTumorMat);
    this.breastTumorMesh.position.copy(mamAnchorL).add(new Vector3(0.024, 0.018, 0.012));
    this.breastTumorMesh.visible = false;
    this.femaleGroup.add(this.breastTumorMesh);

    // 6. Pediatric VSD intracardiac left-to-right shunt pulse
    this.vsdShuntMat = new MeshBasicMaterial({
      color: new Color('#ec4899'),
      transparent: true,
      opacity: 0.35,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.vsdShuntMesh = new Mesh(new SphereGeometry(0.015, 14, 12), this.vsdShuntMat);
    const childHeart = morphBodyVec3(new Vector3(0.024, 1.28, 0.088), 'child');
    this.vsdShuntMesh.position.copy(childHeart);
    this.vsdShuntMesh.visible = false;
    this.group.add(this.vsdShuntMesh);

    markLayer(this.group, LAYER_EFFECTS);
  }

  update(
    dt: number,
    bodyProfile: BodyProfile,
    pathology: PathologySimModifiers = NORMAL_PATHOLOGY_MODIFIERS,
    endocrineActive = false,
  ): void {
    this.simTime += dt;
    const isFemale = bodyProfile === 'female';
    const isChild = bodyProfile === 'child';

    this.femaleGroup.visible = isFemale;
    this.vsdShuntMesh.visible = false;

    if (isFemale) {
      const pid = pathology.pathologyId;
      const sev = pathology.stage === 0 ? 0 : pathology.stage === 1 ? 0.35 : pathology.stage === 2 ? 0.72 : 1.0;

      // Default uterus baseline position & scale
      const baseAnchor = morphBodyVec3(new Vector3(0.0, 0.905, 0.062), 'female');
      let uScale = 1.0;
      let uLiftY = 0.0;
      let uShiftZ = 0.0;

      // Reset pathology sub-meshes
      this.fetalHeartGlow.visible = false;
      this.fibroidGroup.visible = false;
      this.pcosGroup.visible = false;
      this.breastTumorMesh.visible = false;
      this.uterusMat.uniforms.uGlowIntensity!.value = endocrineActive ? 0.22 + 0.16 * Math.sin(this.simTime * 2.8) : 0.08;
      this.ovaryMat.uniforms.uGlowIntensity!.value = endocrineActive ? 0.35 + 0.25 * Math.sin(this.simTime * 3.5) : 0.10;
      this.mammaryMat.uniforms.uGlowIntensity!.value = 0.08;
      this.ovaryL.scale.setScalar(1.0);
      this.ovaryR.scale.setScalar(1.0);

      if (pid === 'pregnancy-physiology' && sev > 0.05) {
        // Gravid uterus grows progressively & rises into the abdomen (1st -> 2nd -> 3rd trimester!)
        uScale = 1.0 + sev * 2.55;
        uLiftY = sev * 0.105;
        uShiftZ = sev * 0.048;
        this.uterusMat.uniforms.uGlowIntensity!.value = 0.32 + 0.18 * Math.sin(this.simTime * 3.0);
        // Fast fetal heartbeat (~145 BPM -> 2.42 Hz)
        this.fetalHeartGlow.visible = true;
        const fetalBeat = Math.pow(0.5 + 0.5 * Math.sin(this.simTime * 15.2), 4.0);
        this.fetalHeartGlow.scale.setScalar(0.75 + 0.65 * fetalBeat);
        this.fetalHeartMat.opacity = 0.28 + 0.58 * fetalBeat;
      } else if (pid === 'endometriosis-fibroids' && sev > 0.05) {
        uScale = 1.0 + sev * 0.28;
        this.fibroidGroup.visible = true;
        this.fibroidGroup.scale.setScalar(0.55 + sev * 0.85);
        this.uterusMat.uniforms.uGlowIntensity!.value = 0.45 + 0.30 * Math.sin(this.simTime * 6.0);
      } else if (pid === 'pcos' && sev > 0.05) {
        this.pcosGroup.visible = true;
        this.ovaryL.scale.setScalar(1.0 + sev * 0.48);
        this.ovaryR.scale.setScalar(1.0 + sev * 0.48);
        this.ovaryMat.uniforms.uGlowIntensity!.value = 0.55 + 0.35 * Math.sin(this.simTime * 5.0);
      } else if (pid === 'breast-cancer' && sev > 0.05) {
        this.breastTumorMesh.visible = true;
        const pulse = 0.88 + 0.24 * Math.sin(this.simTime * 6.5);
        this.breastTumorMesh.scale.setScalar((0.45 + sev * 1.15) * pulse);
        this.mammaryMat.uniforms.uGlowIntensity!.value = 0.28 * sev;
      }

      this.uterusGroup.position.set(baseAnchor.x, baseAnchor.y + uLiftY, baseAnchor.z + uShiftZ);
      this.uterusGroup.scale.setScalar(uScale);
    }

    if (isChild && pathology.pathologyId === 'pediatric-vsd' && pathology.stage > 0) {
      const sev = pathology.stage === 1 ? 0.35 : pathology.stage === 2 ? 0.72 : 1.0;
      this.vsdShuntMesh.visible = true;
      const shuntPulse = Math.pow(0.5 + 0.5 * Math.sin(this.simTime * 12.5), 2.5);
      this.vsdShuntMesh.scale.setScalar((0.62 + 0.72 * sev) * (0.82 + 0.36 * shuntPulse));
      this.vsdShuntMat.opacity = 0.16 + 0.32 * sev * shuntPulse;
    }
  }

  dispose(): void {
    this.uterusMesh.geometry.dispose();
    this.uterusMat.dispose();
    this.ovaryL.geometry.dispose();
    this.ovaryMat.dispose();
    this.mammaryL.geometry.dispose();
    this.mammaryMat.dispose();
    this.fetalHeartGlow.geometry.dispose();
    this.fetalHeartMat.dispose();
    this.breastTumorMesh.geometry.dispose();
    this.breastTumorMat.dispose();
    this.vsdShuntMesh.geometry.dispose();
    this.vsdShuntMat.dispose();
  }
}

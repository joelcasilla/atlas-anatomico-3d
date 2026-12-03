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
  col += vec3(0.10) * pow(max(dot(n, h), 0.0), 22.0);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  col += uGlowColor * uGlowIntensity * (0.38 + 0.62 * rim);
  float alpha = clamp(uOpacity * (0.60 + 0.55 * rim), 0.08, 1.0);
  fragColor = vec4(col, alpha);
}
`;

function createOrganMaterial(hex: string, opacity = 0.92, glowHex = '#f472b6', depthWrite?: boolean): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: organVert,
    fragmentShader: organFrag,
    transparent: opacity < 0.99,
    depthTest: true,
    depthWrite: depthWrite ?? opacity >= 0.85,
    side: DoubleSide,
    uniforms: {
      uBaseColor: { value: new Color(hex) },
      uGlowColor: { value: new Color(glowHex) },
      uGlowIntensity: { value: 0.06 },
      uOpacity: { value: opacity },
    },
  });
}

function markLayer(root: Object3D, layer: number): void {
  root.traverse((obj) => obj.layers.set(layer));
}

/**
 * Builds a chest-wall conforming, anatomically contoured teardrop geometry for the mammary adipose stroma:
 * - Concave posterior face hugging the curved anterior ribcage & pectoralis major
 * - Tapered natural upper slope extending gently toward the axillary tail of Spence
 * - Soft gravitational lower-pole fullness (never a round sphere)
 */
function buildTeardropStromaGeometry(side: 1 | -1): SphereGeometry {
  const geo = new SphereGeometry(1, 28, 22);
  const pos = geo.attributes.position!;
  const v = new Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x; // -1..1
    const ny = v.y; // -1..1
    const nz = v.z; // -1..1

    // Base anatomical dimensions (meters, canonical female scale)
    let x = nx * 0.047;
    let y = ny * 0.056;
    let z = nz >= 0 ? nz * 0.029 : nz * 0.004; // flattened posterior face

    // Teardrop profile: taper upper slope cleanly, gently round inferior pole
    if (ny > 0) {
      const tUp = ny;
      z *= 1.0 - 0.56 * tUp;
      // Subtle superolateral extension (Axillary tail of Spence)
      x += side * 0.011 * tUp * tUp;
      x *= 1.0 - 0.14 * tUp;
    } else {
      const tDown = -ny;
      z *= 1.0 + 0.16 * tDown * (1.0 - tDown * 0.65);
    }

    // Gentle gravitational drape of anterior peak
    if (nz > 0) {
      y -= 0.0075 * nz * (1.0 - ny * ny * 0.5);
    }

    // Concave curvature along chest wall (wraps naturally backward laterally)
    const latRatio = x / 0.047;
    z -= 0.0135 * latRatio * latRatio;
    // Slight oblique orientation matching anterior-lateral ribcage slope (~14 deg)
    z -= side * x * 0.24;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a complete anatomical mammary gland assembly (left or right):
 * - Translucent teardrop adipose stroma hugging the pectoral wall
 * - 14 sculpted glandular mammary lobules arranged radially
 * - 10 lactiferous ducts converging toward the central anterior-inferior areolar complex
 */
function buildMammaryAssembly(
  side: 1 | -1,
  stromaMat: ShaderMaterial,
  lobuleMat: ShaderMaterial,
  ductMat: ShaderMaterial,
  areolaMat: ShaderMaterial,
): Group {
  const g = new Group();
  g.name = side > 0 ? 'mammary-gland-left' : 'mammary-gland-right';

  // 1. Subtle teardrop adipose stroma envelope (non-occluding, soft anatomical veil)
  const stromaMesh = new Mesh(buildTeardropStromaGeometry(side), stromaMat);
  stromaMesh.renderOrder = 2;
  g.add(stromaMesh);

  // Anterior-inferior apex where lactiferous ducts converge (slightly lateral & inferior)
  const apex = new Vector3(side * 0.005, -0.009, 0.025);

  // 2. 14 radial glandular lobules (acini clusters) nestled inside the teardrop contour
  const lobuleGeo = new SphereGeometry(1, 12, 10);
  const innerCount = 6;
  const outerCount = 8;

  const addLobuleAndDuct = (ang: number, radX: number, radY: number, size: number, withDuct: boolean) => {
    const lx = Math.cos(ang) * radX + (Math.sin(ang) > 0 ? side * 0.004 * Math.sin(ang) : 0);
    const ly = Math.sin(ang) * radY - 0.004;
    // Curve backward along the ribcage wall
    const latR = lx / 0.047;
    const lz = 0.014 - 0.010 * latR * latR - side * lx * 0.22 - (ly > 0 ? ly * 0.16 : 0);

    const lob = new Mesh(lobuleGeo, lobuleMat);
    lob.position.set(lx, ly, lz);
    lob.scale.set(size * 1.18, size * 0.96, size * 0.68);
    lob.rotation.z = ang;
    g.add(lob);

    if (withDuct) {
      const mid = new Vector3(
        (lx + apex.x) * 0.5,
        (ly + apex.y) * 0.5,
        Math.max(lz, apex.z) * 0.78 + 0.003,
      );
      const ductCurve = new CatmullRomCurve3([new Vector3(lx, ly, lz), mid, apex]);
      const ductMesh = new Mesh(new TubeGeometry(ductCurve, 10, 0.00125, 6, false), ductMat);
      g.add(ductMesh);
    }
  };

  for (let i = 0; i < innerCount; i++) {
    const ang = (i / innerCount) * Math.PI * 2 + 0.25;
    addLobuleAndDuct(ang, 0.016, 0.018, 0.0062, true);
  }
  for (let i = 0; i < outerCount; i++) {
    const ang = (i / outerCount) * Math.PI * 2 + 0.12;
    addLobuleAndDuct(ang, 0.031, 0.034, 0.0074, i % 2 === 0);
  }

  // 3. Subtle anatomical areola & nipple complex flush at the anterior-inferior apex
  const areolaGeo = new SphereGeometry(0.0115, 16, 10);
  areolaGeo.scale(1.0, 0.96, 0.26);
  const areola = new Mesh(areolaGeo, areolaMat);
  areola.position.copy(apex).add(new Vector3(0, 0, 0.001));
  areola.rotation.y = side * 0.22;
  areola.rotation.x = 0.10;
  g.add(areola);

  return g;
}

/**
 * Dedicated 3D anatomical organ layer for:
 * - Adult Female: uterus, fallopian tubes, paired ovaries, realistic contoured mammary glands
 *   (teardrop chest-conforming adipose stroma + 14 glandular lobules + lactiferous ducts),
 *   plus dynamic 4D pathology meshes (pregnancy fetal heartbeat, uterine fibroids, ovarian PCOS cysts, breast lesion).
 * - Child / Pediatric: intracardiac VSD shunt jet glow for pediatric congenital heart simulation.
 */
export class BodyProfileOrgans {
  readonly group = new Group();
  private readonly femaleGroup = new Group();
  private readonly uterusGroup = new Group();
  private readonly uterusBodyGroup = new Group();
  private readonly adnexaGroup = new Group();
  private readonly mammaryGroup = new Group();

  private readonly uterusMat: ShaderMaterial;
  private readonly ovaryL: Mesh;
  private readonly ovaryR: Mesh;
  private readonly ovaryMat: ShaderMaterial;
  private readonly mammaryStromaMat: ShaderMaterial;
  private readonly mammaryLobuleMat: ShaderMaterial;
  private readonly mammaryDuctMat: ShaderMaterial;
  private readonly mammaryAreolaMat: ShaderMaterial;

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
    const uterusMesh = new Mesh(uterusGeo, this.uterusMat);
    this.uterusBodyGroup.add(uterusMesh);
    this.uterusGroup.add(this.uterusBodyGroup, this.adnexaGroup);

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
      this.adnexaGroup.add(tubeMesh);
    }

    // 3. Paired Ovaries cradled beneath fallopian fimbriae
    const ovaryGeo = new SphereGeometry(0.0135, 16, 12);
    ovaryGeo.scale(1.25, 0.85, 0.72);
    this.ovaryMat = createOrganMaterial('#e8c3a5', 0.95, '#fbbf24');
    this.ovaryL = new Mesh(ovaryGeo, this.ovaryMat);
    this.ovaryL.position.set(0.060, 0.008, -0.014);
    this.ovaryR = new Mesh(ovaryGeo, this.ovaryMat);
    this.ovaryR.position.set(-0.060, 0.008, -0.014);
    this.adnexaGroup.add(this.ovaryL, this.ovaryR);

    // 4. Realistic Bilateral Female Mammary Glands (chest-conforming teardrop stroma + 14 lobules + ducts)
    this.mammaryStromaMat = createOrganMaterial('#f0ccb6', 0.16, '#f5d0bc', false);
    this.mammaryLobuleMat = createOrganMaterial('#d46f84', 0.88, '#f472b6', true);
    this.mammaryDuctMat = createOrganMaterial('#f0b6c2', 0.84, '#fbcfe8', true);
    this.mammaryAreolaMat = createOrganMaterial('#b57276', 0.44, '#d8989c', false);

    // Anchored flush against anterior pectoralis major / 2nd-6th rib surface (strictly inside GPU female skin)
    const mamAnchorL = morphBodyVec3(new Vector3(0.076, 1.294, 0.156), 'female');
    const mamAnchorR = morphBodyVec3(new Vector3(-0.076, 1.294, 0.156), 'female');

    const mammaryL = buildMammaryAssembly(
      1,
      this.mammaryStromaMat,
      this.mammaryLobuleMat,
      this.mammaryDuctMat,
      this.mammaryAreolaMat,
    );
    mammaryL.position.copy(mamAnchorL);

    const mammaryR = buildMammaryAssembly(
      -1,
      this.mammaryStromaMat,
      this.mammaryLobuleMat,
      this.mammaryDuctMat,
      this.mammaryAreolaMat,
    );
    mammaryR.position.copy(mamAnchorR);

    this.mammaryGroup.name = 'female-mammary-glands';
    this.mammaryGroup.add(mammaryL, mammaryR);
    this.femaleGroup.add(this.mammaryGroup);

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
    this.uterusBodyGroup.add(this.fetalHeartGlow);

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
    this.uterusBodyGroup.add(this.fibroidGroup);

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
    this.adnexaGroup.add(this.pcosGroup);

    // 5d. Left upper-outer quadrant breast carcinoma lesion marker
    this.breastTumorMat = new MeshBasicMaterial({
      color: new Color('#f43f5e'),
      transparent: true,
      opacity: 0.9,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    });
    this.breastTumorMesh = new Mesh(new SphereGeometry(0.011, 14, 12), this.breastTumorMat);
    this.breastTumorMesh.position.copy(mamAnchorL).add(new Vector3(0.020, 0.015, 0.012));
    this.breastTumorMesh.visible = false;
    this.mammaryGroup.add(this.breastTumorMesh);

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
    showMammary = true,
  ): void {
    this.simTime += dt;
    const isFemale = bodyProfile === 'female';
    const isChild = bodyProfile === 'child';

    this.femaleGroup.visible = isFemale;
    this.vsdShuntMesh.visible = false;

    if (isFemale) {
      const pid = pathology.pathologyId;
      const sev = pathology.stage === 0 ? 0 : pathology.stage === 1 ? 0.35 : pathology.stage === 2 ? 0.72 : 1.0;

      // Only show internal mammary glands when chest wall/muscles/skin or breast-cancer is active
      this.mammaryGroup.visible = showMammary || pid === 'breast-cancer';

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
      this.uterusMat.uniforms.uGlowIntensity!.value = endocrineActive ? 0.22 + 0.16 * Math.sin(this.simTime * 2.8) : 0.06;
      this.ovaryMat.uniforms.uGlowIntensity!.value = endocrineActive ? 0.35 + 0.25 * Math.sin(this.simTime * 3.5) : 0.08;
      this.mammaryStromaMat.uniforms.uGlowIntensity!.value = 0.04;
      this.mammaryLobuleMat.uniforms.uGlowIntensity!.value = endocrineActive ? 0.18 + 0.12 * Math.sin(this.simTime * 2.6) : 0.06;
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
        this.mammaryLobuleMat.uniforms.uGlowIntensity!.value = 0.24 * sev;
      }

      this.uterusGroup.position.set(baseAnchor.x, baseAnchor.y + uLiftY, baseAnchor.z + uShiftZ);
      // Scale ONLY the uterus body during pregnancy/fibroids — ovaries & tubes stay natural physiological size!
      this.uterusBodyGroup.scale.setScalar(uScale);
      const isPreg = pid === 'pregnancy-physiology' && sev > 0.05;
      this.adnexaGroup.position.set(0, isPreg ? -0.02 * sev : 0, isPreg ? -0.018 * sev : 0);
      this.adnexaGroup.scale.setScalar(1.0);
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
    this.group.traverse((obj) => {
      if (obj instanceof Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          for (const m of obj.material) m.dispose();
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}

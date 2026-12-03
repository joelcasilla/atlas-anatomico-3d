/*!
 * SPDX-License-Identifier: CPAL-1.0
 *
 * The contents of this file are subject to the Common Public Attribution License
 * Version 1.0 (the "License"); you may not use this file except in compliance with
 * the License. You may obtain a copy of the License at
 * https://opensource.org/license/CPAL-1.0 and in the accompanying LICENSE.md.
 *
 * The Original Code is Svitylo 3D Anatomy Atlas.
 * Original Developer: authorOd (Copyright (c) 2026 authorOd).
 * Extended with GPU physiological deformation and cortical activation shaders.
 */
import {
  AddEquation,
  Color,
  CustomBlending,
  DataTexture,
  DoubleSide,
  GLSL3,
  LessEqualDepth,
  NearestFilter,
  OneFactor,
  OneMinusSrcAlphaFactor,
  RGBAFormat,
  ShaderMaterial,
  SrcAlphaFactor,
  UnsignedByteType,
  Vector3,
  type IUniform,
} from 'three';
import type { Quality } from '@authorod/svitylo-3d-anatomy-atlas/schema';
import { BODY_MORPH_GLSL } from '../../physiology/bodyMorph.js';

/** Width of the per-mesh state texture (mesh index -> mode, flags, animGroup). */
export const STATE_TEXTURE_WIDTH = 256;

export const FLAG_SELECTED = 1;
export const FLAG_HOVER = 2;

/**
 * Per-mesh physiological animation group packed into channel B of `stateTex`.
 * 0 = static, 1..11 = specialized GPU physiological deformations / cortical shading.
 */
export const ANIM_GROUP = {
  NONE: 0,
  HEART_ATRIA: 1,
  HEART_VENTRICLES: 2,
  LEFT_LUNG: 3,
  RIGHT_LUNG: 4,
  DIAPHRAGM: 5,
  RIBCAGE: 6,
  CEREBRUM: 7,
  CEREBELLUM: 8,
  BRAINSTEM_SPINAL: 9,
  ARTERIES: 10,
  VEINS: 11,
  // Phase 4 & 5 systems
  GI_TRACT: 12,
  GI_ACCESSORY: 13,
  KIDNEYS: 14,
  URETERS: 15,
  BLADDER: 16,
  ENDOCRINE_GLANDS: 17,
  LYMPHOID: 18,
  MUSCLES: 19,
  INSERTIONS: 20,
  SKELETAL_BONES: 21,
  MANDIBLE_OSSICLES: 22,
  JOINTS: 23,
  SKIN_REGIONS: 24,
  THYMUS: 25,
} as const;

export type AnimGroupId = (typeof ANIM_GROUP)[keyof typeof ANIM_GROUP];

export interface PhysiologyShaderState {
  time: number;
  circActive: boolean;
  heartAtria: number;
  heartVentricle: number;
  respActive: boolean;
  breathPhase: number;
  brainActive: boolean;
  brainMode: number;
  // Phase 3: Pathology-driven GPU modifiers (all default to healthy values)
  leftLungScale?: number;
  rightLungScale?: number;
  leftLungCollapse?: number;
  rightLungCollapse?: number;
  lungHyperinflation?: number;
  ischemicSeverity?: number;
  aorticStress?: number;
  neuralPathology?: number; // 0 normal, 1 stroke, 2 epilepsy, 3 alzheimer, 4 ms, 5 sciatica
  neuralSeverity?: number;
  // Phase 4 & 5: Digestive, Urinary, Endocrine, Lymphatic, Locomotor & Skin
  digestiveActive?: boolean;
  digestivePathology?: number; // 0 normal, 1 ulcer, 2 gallstones, 3 cirrhosis, 4 appendicitis, 5 crohns, 6 pancreatitis
  digestiveSeverity?: number;
  urinaryActive?: boolean;
  bladderFill?: number; // 0..1
  urinaryPathology?: number; // 0 normal, 1 kidney-stones, 2 ckd
  urinarySeverity?: number;
  endocrineActive?: boolean;
  endocrineAxis?: number; // 0 stress, 1 metabolic, 2 thyroid, 3 circadian
  endocrinePathology?: number; // 0 normal, 1 diabetes, 2 goiter
  endocrineSeverity?: number;
  lymphaticActive?: boolean;
  lymphPathology?: number; // 0 normal, 1 lymphoma
  lymphSeverity?: number;
  locomotorActive?: boolean;
  locomotorMode?: number; // 0 gait, 1 upper, 2 core, 3 marrow, 4 thermal
  locomotorPathology?: number; // 0 normal, 1 rotator-cuff, 2 osteoporosis, 3 osteoarthritis, 4 rheumatoid, 5 melanoma
  locomotorSeverity?: number;
  // Multi-body profile (0 = adult male, 1 = adult female, 2 = child/pediatric)
  bodyProfile?: number;
}

export interface PhysiologyAnchorsUniforms {
  heartCenter: [number, number, number];
  leftLungAnchor: [number, number, number];
  rightLungAnchor: [number, number, number];
  diaphragmCenter: [number, number, number];
  brainCenter: [number, number, number];
  bladderCenter?: [number, number, number];
  thyroidCenter?: [number, number, number];
  appendixCenter?: [number, number, number];
  stomachCenter?: [number, number, number];
  pancreasCenter?: [number, number, number];
  supraspinatusCenter?: [number, number, number];
  kneeCenter?: [number, number, number];
  mandibleCenter?: [number, number, number];
  thymusCenter?: [number, number, number];
}

const PASS_OPAQUE = 1;
const PASS_GHOST = 2;

const vertexShader = /* glsl */ `
precision highp float;
precision highp int;
in vec2 _id;
uniform highp sampler2D stateTex;
uniform highp sampler2D paletteTex;
uniform int stateWidth;

// Physiological simulation uniforms
uniform float uPhysTime;
uniform float uCircActive;
uniform float uHeartAtria;
uniform float uHeartVentricle;
uniform float uRespActive;
uniform float uBreathPhase;
uniform float uBrainActive;
uniform int uBrainMode;
// Pathology GPU modifiers
uniform float uLeftLungScale;
uniform float uRightLungScale;
uniform float uLeftLungCollapse;
uniform float uRightLungCollapse;
uniform float uLungHyperinflation;
uniform float uIschemicSeverity;
uniform float uAorticStress;
uniform int uNeuralPathology;
uniform float uNeuralSeverity;
// Phase 4 & 5 uniforms
uniform float uDigestiveActive;
uniform int uDigestivePathology;
uniform float uDigestiveSeverity;
uniform float uUrinaryActive;
uniform float uBladderFill;
uniform int uUrinaryPathology;
uniform float uUrinarySeverity;
uniform float uEndocrineActive;
uniform int uEndocrineAxis;
uniform int uEndocrinePathology;
uniform float uEndocrineSeverity;
uniform float uLymphaticActive;
uniform int uLymphPathology;
uniform float uLymphSeverity;
uniform float uLocomotorActive;
uniform int uLocomotorMode;
uniform int uLocomotorPathology;
uniform float uLocomotorSeverity;
uniform int uBodyProfile;
uniform int uGhostBucket;

// Anatomical world-space anchors (meters)
uniform vec3 uHeartCenter;
uniform vec3 uLeftLungAnchor;
uniform vec3 uRightLungAnchor;
uniform vec3 uDiaphragmCenter;
uniform vec3 uBrainCenter;
uniform vec3 uBladderCenter;
uniform vec3 uThyroidCenter;
uniform vec3 uAppendixCenter;
uniform vec3 uStomachCenter;
uniform vec3 uPancreasCenter;
uniform vec3 uSupraspinatusCenter;
uniform vec3 uKneeCenter;
uniform vec3 uMandibleCenter;
uniform vec3 uThymusCenter;

out vec3 vNormal;
out vec3 vViewPosition;
out vec3 vWorldPos;
flat out vec3 vColor;
flat out float vFlags;
flat out int vAnimGroup;
flat out float vMeshOpacity;

${BODY_MORPH_GLSL}

void main() {
  int idx = int(_id.x + 0.5);
  vec4 st = texelFetch(stateTex, ivec2(idx % stateWidth, idx / stateWidth), 0);
  int mode = int(st.r * 255.0 + 0.5);
  int flagsInt = int(st.g * 255.0 + 0.5);
  int bucket = (flagsInt >> 2) & 3;
  if (mode != PASS_MODE || (PASS_MODE == 2 && uGhostBucket >= 0 && bucket != uGhostBucket)) {
    gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
    vNormal = vec3(0.0, 0.0, 1.0);
    vViewPosition = vec3(0.0);
    vWorldPos = vec3(0.0);
    vColor = vec3(0.0);
    vFlags = 0.0;
    vAnimGroup = 0;
    vMeshOpacity = 0.0;
    return;
  }

  vFlags = float(flagsInt & 3);
  int animGroup = int(st.b * 255.0 + 0.5);
  vAnimGroup = animGroup;
  vMeshOpacity = st.a;
  vColor = texelFetch(paletteTex, ivec2(int(_id.y + 0.5), 0), 0).rgb;

  vec3 worldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  vec3 worldNormal = normalize(mat3(modelMatrix) * normal);

  // === CIRCULATORY GPU DEFORMATIONS ===
  if (uCircActive > 0.5) {
    if (animGroup == 1) {
      // Heart atria: early atrial contraction (P-wave)
      vec3 atriaPivot = uHeartCenter + vec3(0.0, 0.015, -0.012);
      vec3 d = worldPos - atriaPivot;
      float c = uHeartAtria * 0.11;
      worldPos -= vec3(d.x * c, d.y * (c * 0.65), d.z * c);
    } else if (animGroup == 2) {
      // Heart ventricles & valves: vigorous systolic squeeze + subtle longitudinal shortening & apical twist
      vec3 d = worldPos - uHeartCenter;
      float apexFactor = clamp((uHeartCenter.y + 0.04 - worldPos.y) / 0.10, 0.0, 1.0);
      float radial = uHeartVentricle * (0.09 + 0.075 * apexFactor);
      // Apical twist (~3.5 deg at peak systole)
      float twist = uHeartVentricle * 0.065 * apexFactor;
      float ct = cos(twist);
      float stw = sin(twist);
      vec2 xz = vec2(d.x * ct - d.z * stw, d.x * stw + d.z * ct);
      d.x = xz.x * (1.0 - radial);
      d.z = xz.y * (1.0 - radial);
      d.y = d.y * (1.0 - uHeartVentricle * 0.075) + uHeartVentricle * 0.0045 * apexFactor;
      worldPos = uHeartCenter + d;
    } else if (animGroup == 10) {
      // Arterial Windkessel pressure pulse wave radiating outward from heart
      float dist = length(worldPos - uHeartCenter);
      float wave = sin(uPhysTime * 7.5 - dist * 16.0);
      float pulse = max(0.0, wave) * (0.35 + 0.65 * uHeartVentricle);
      // Exaggerated abdominal/thoracic aortic bounding pulse when aortic aneurysm stress is active
      float isAbdominalAorta = smoothstep(0.06, 0.0, abs(worldPos.x)) * smoothstep(0.95, 1.06, worldPos.y) * smoothstep(1.30, 1.18, worldPos.y);
      float aneurysmBoost = 1.0 + uAorticStress * isAbdominalAorta * 4.5;
      worldPos += worldNormal * (0.00095 * pulse * aneurysmBoost);
    }
  }

  // === RESPIRATORY GPU DEFORMATIONS ===
  if (uRespActive > 0.5) {
    float b = uBreathPhase; // 0 = end-expiration, 1 = peak inspiration
    if (animGroup == 3 || animGroup == 4) {
      // Left (+X) and Right (-X) lung volumetric breathing strictly contained INSIDE the thoracic cage.
      // Centered around rest geometry (effB - 0.40) so expiration gently deflates inward and
      // peak inspiration never protrudes past the ribs, costal cartilages, or first-rib apex.
      vec3 anchor = animGroup == 3 ? uLeftLungAnchor : uRightLungAnchor;
      float lungScale = animGroup == 3 ? uLeftLungScale : uRightLungScale;
      float collapse = animGroup == 3 ? uLeftLungCollapse : uRightLungCollapse;
      float effB = clamp(uLungHyperinflation * 0.65 + b * lungScale, 0.0, 1.38);
      vec3 d = worldPos - anchor;
      float sideSign = animGroup == 3 ? 1.0 : -1.0;

      // Unilateral lung collapse (pneumothorax / pleural effusion): pull lobe inward toward hilum
      if (collapse > 0.01) {
        float cLat = collapse * 0.36;
        float cVert = collapse * 0.24;
        worldPos.x -= d.x * cLat;
        worldPos.z -= d.z * (cLat * 0.78);
        worldPos.y -= min(0.0, d.y) * cVert;
        d = worldPos - anchor;
      }

      // Bidirectional displacement around the rest mesh (-0.40 at end-expiration -> +0.60 at normal peak)
      float breathCentered = effB - 0.40;
      // Keep the lung apex (above Y ~ 1.38) completely inside the thoracic inlet / first rib
      float apexGuard = smoothstep(1.430, 1.335, worldPos.y);
      float lowerWeight = clamp((1.41 - worldPos.y) / 0.24, 0.0, 1.0);
      float latNorm = clamp((d.x * sideSign) / 0.105, 0.0, 1.0);
      float antNorm = clamp((worldPos.z + 0.028) / 0.185, 0.0, 1.0);

      // Lateral & anterior expansion stays strictly inside the ribcage cavity (< ribcage expansion)
      float lateralDisp = sideSign * 0.0085 * breathCentered * latNorm * apexGuard * (0.45 + 0.55 * lowerWeight);
      float anteriorDisp = 0.0100 * breathCentered * antNorm * apexGuard * (0.45 + 0.55 * lowerWeight);
      // Primary tidal volume change comes from diaphragmatic downward descent at the lung base
      float inferiorDisp = -0.021 * effB * lowerWeight * lowerWeight;

      worldPos.x += lateralDisp;
      worldPos.z += anteriorDisp;
      worldPos.y += inferiorDisp;
    } else if (animGroup == 5) {
      // Diaphragm dome descends smoothly on inspiration in lockstep with the lung bases
      float effB = clamp(uLungHyperinflation * 0.55 + b * (0.5 * (uLeftLungScale + uRightLungScale)), 0.0, 1.35);
      vec2 horiz = worldPos.xz - uDiaphragmCenter.xz;
      float r = length(horiz);
      float domeWeight = clamp(1.0 - r / 0.155, 0.12, 1.0);
      worldPos.y -= 0.024 * effB * domeWeight;
      worldPos.z += 0.004 * effB * domeWeight;
    } else if (animGroup == 6) {
      // Thoracic ribcage: bucket-handle (lateral) + pump-handle (anterior-superior) expansion
      // Anchored posteriorly at the thoracic spine (Z ~ -0.035) so lateral & anterior ribs always stay outside lungs
      float effB = clamp(uLungHyperinflation * 0.65 + b * (0.5 * (uLeftLungScale + uRightLungScale)), 0.0, 1.38);
      float antWeight = clamp((worldPos.z + 0.035) / 0.195, 0.0, 1.0);
      float latWeight = clamp((abs(worldPos.x) - 0.020) / 0.120, 0.0, 1.0);
      float lowerRib = clamp((1.435 - worldPos.y) / 0.34, 0.18, 1.0);
      float ribSide = worldPos.x >= 0.0 ? 1.0 : -1.0;

      // Lateral bucket-handle outward sweep (up to +1.3 cm) + anterior pump-handle forward lift (up to +1.6 cm)
      worldPos.x += ribSide * 0.013 * effB * latWeight * (0.45 + 0.55 * lowerRib) * (0.30 + 0.70 * antWeight);
      worldPos.z += 0.016 * effB * antWeight * (0.45 + 0.55 * lowerRib);
      worldPos.y += 0.005 * effB * antWeight;
    }
  }

  // === DIGESTIVE GPU DEFORMATIONS (PERISTALSIS & GALLBLADDER SQUEEZE) ===
  if (uDigestiveActive > 0.5) {
    if (animGroup == 12) {
      // Smooth traveling peristaltic contraction rings along oesophagus, stomach & intestines
      float peristalsis = sin(worldPos.y * 42.0 + worldPos.x * 22.0 + uPhysTime * 3.8);
      float amp = 0.0028 * (uDigestivePathology == 5 ? (1.0 + 0.65 * uDigestiveSeverity) : 1.0);
      worldPos += worldNormal * (peristalsis * amp);
    } else if (animGroup == 13) {
      // Gentle gallbladder contraction & appendicitis swelling
      float dApp = length(worldPos - uAppendixCenter);
      if (uDigestivePathology == 4 && dApp < 0.055) {
        float swell = exp(-dApp * 45.0) * uDigestiveSeverity * (0.0045 + 0.0015 * sin(uPhysTime * 5.0));
        worldPos += worldNormal * swell;
      } else {
        float squeeze = sin(uPhysTime * 1.9) * 0.0012;
        worldPos += worldNormal * squeeze;
      }
    }
  }

  // === URINARY GPU DEFORMATIONS (URETER PERISTALSIS & BLADDER FILLING/VOIDING) ===
  if (uUrinaryActive > 0.5) {
    if (animGroup == 15) {
      float uWave = pow(0.5 + 0.5 * sin(worldPos.y * 48.0 + uPhysTime * 5.5), 3.0);
      worldPos += worldNormal * (0.0014 * uWave);
    } else if (animGroup == 16) {
      // Bladder expands radially & upward as urine accumulates (uBladderFill 0..1)
      vec3 d = worldPos - uBladderCenter;
      float fillScale = (uBladderFill - 0.35) * 0.24;
      worldPos.x += d.x * fillScale;
      worldPos.z += d.z * fillScale;
      worldPos.y += max(0.0, d.y + 0.015) * (fillScale * 1.35);
    }
  }

  // === ENDOCRINE GPU DEFORMATIONS (THYROID GOITER HYPERTROPHY) ===
  if (uEndocrineActive > 0.5 && animGroup == 17) {
    float dThy = length(worldPos - uThyroidCenter);
    if (uEndocrinePathology == 2 && dThy < 0.07) {
      float goiter = exp(-dThy * 26.0) * uEndocrineSeverity * 0.012;
      worldPos += worldNormal * goiter;
    } else {
      float pulse = 0.5 + 0.5 * sin(uPhysTime * 2.6);
      worldPos += worldNormal * (0.0008 * pulse);
    }
  }

  // === LYMPHATIC GPU DEFORMATIONS (LYMPHOMA NODAL ENLARGEMENT) ===
  if (uLymphaticActive > 0.5 && animGroup == 18) {
    float immunePulse = 0.5 + 0.5 * sin(uPhysTime * 2.4 + worldPos.y * 10.0);
    float swell = 0.0009 * immunePulse + (uLymphPathology == 1 ? 0.0065 * uLymphSeverity : 0.0);
    worldPos += worldNormal * swell;
  }

  // === LOCOMOTOR GPU DEFORMATIONS (ISOMETRIC MUSCLE BELLY BULGE & MICRO-ARTICULATION) ===
  if (uLocomotorActive > 0.5) {
    if (animGroup == 19) {
      // Mode-specific rhythmic isometric muscle contraction (0 gait/legs, 1 upper, 2 core)
      float regionMask = 0.0;
      float phase = 0.0;
      if (uLocomotorMode == 0) {
        regionMask = smoothstep(1.02, 0.86, worldPos.y);
        phase = worldPos.x >= 0.0 ? uPhysTime * 3.8 : uPhysTime * 3.8 + 3.14159;
      } else if (uLocomotorMode == 1) {
        regionMask = smoothstep(0.95, 1.15, worldPos.y) * smoothstep(0.11, 0.22, abs(worldPos.x));
        phase = uPhysTime * 3.2;
      } else if (uLocomotorMode == 2) {
        regionMask = smoothstep(0.90, 1.05, worldPos.y) * smoothstep(1.38, 1.24, worldPos.y) * smoothstep(0.20, 0.12, abs(worldPos.x));
        phase = uPhysTime * 2.5;
      }
      float contract = pow(0.5 + 0.5 * sin(phase), 2.0) * regionMask;
      worldPos += worldNormal * (0.0038 * contract);
    } else if (animGroup == 22) {
      // Subtle TMJ mandible chewing & middle ear ossicle micro-vibration
      float dJaw = length(worldPos - uMandibleCenter);
      if (dJaw < 0.095) {
        float chew = 0.5 + 0.5 * sin(uPhysTime * 3.4);
        float chinWeight = smoothstep(0.03, 0.10, worldPos.z);
        worldPos.y -= 0.0075 * chew * chinWeight;
      } else {
        worldPos += worldNormal * (0.0006 * sin(uPhysTime * 24.0));
      }
    }
  }

  // === PEDIATRIC THYMUS PHYSIOLOGICAL ENLARGEMENT ===
  if (uBodyProfile == 2 && animGroup == 25) {
    vec3 dt = worldPos - uThymusCenter;
    worldPos = uThymusCenter + dt * 1.48;
  }

  // === FEMALE NATURAL ANATOMICAL THORACIC CONTOUR (CONTINUOUS SKIN SCULPT) ===
  if (uBodyProfile == 1 && animGroup == 24) {
    float frontMask = smoothstep(0.060, 0.130, worldPos.z);
    if (frontMask > 0.001 && worldPos.y > 1.17 && worldPos.y < 1.45) {
      float ax = abs(worldPos.x);
      // Slight lateral divergence toward inferior pole (anatomical teardrop)
      float xCenter = 0.074 + 0.015 * smoothstep(1.37, 1.23, worldPos.y);
      float dx = (ax - xCenter) / 0.064;
      float dy = (worldPos.y - 1.284) / 0.076;
      // Asymmetric vertical profile: gentle tapered upper slope, fuller rounded inferior pole
      float yDecay = dy > 0.0 ? 1.32 : 2.38;
      float xBell = exp(-dx * dx * 1.65);
      float yBell = exp(-dy * dy * yDecay);
      // Clean sternal midline recess + smooth lateral taper before axilla
      float sternumMask = smoothstep(0.005, 0.028, ax);
      float lateralTaper = smoothstep(0.178, 0.125, ax);
      float prof = xBell * yBell * sternumMask * lateralTaper * frontMask;

      float sgnX = worldPos.x >= 0.0 ? 1.0 : -1.0;
      worldPos.z += 0.058 * prof;
      worldPos.x += sgnX * 0.010 * prof;
      worldPos.y -= 0.014 * prof;

      // Analytical normal tilt for organic, continuous shading
      float dProfDx = prof * (-2.0 * 1.65 * dx / 0.064) * sgnX;
      float dProfDy = prof * (-2.0 * yDecay * dy / 0.076);
      worldNormal = normalize(worldNormal + vec3(-0.048 * dProfDx, -0.048 * dProfDy, 0.0));
    }
  }

  // Keep canonical adult worldPos for fragment shader region masks, then morph to active body profile!
  vWorldPos = worldPos;
  vec3 morphedPos = applyBodyProfile(worldPos, uBodyProfile);
  vec4 mvPosition = viewMatrix * vec4(morphedPos, 1.0);
  vViewPosition = -mvPosition.xyz;
  vNormal = normalize(mat3(viewMatrix) * worldNormal);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = /* glsl */ `
precision highp float;
precision highp int;
in vec3 vNormal;
in vec3 vViewPosition;
in vec3 vWorldPos;
flat in vec3 vColor;
flat in float vFlags;
flat in int vAnimGroup;
flat in float vMeshOpacity;

uniform vec3 highlightColor;
uniform vec3 hoverColor;
uniform vec3 ghostTint;
uniform float ghostOpacity;

// Physiological shading uniforms
uniform float uPhysTime;
uniform float uCircActive;
uniform float uHeartAtria;
uniform float uHeartVentricle;
uniform float uRespActive;
uniform float uBreathPhase;
uniform float uBrainActive;
uniform int uBrainMode;
// Pathology GPU modifiers
uniform float uLeftLungScale;
uniform float uRightLungScale;
uniform float uLeftLungCollapse;
uniform float uRightLungCollapse;
uniform float uLungHyperinflation;
uniform float uIschemicSeverity;
uniform float uAorticStress;
uniform int uNeuralPathology;
uniform float uNeuralSeverity;
// Phase 4 & 5 uniforms
uniform float uDigestiveActive;
uniform int uDigestivePathology;
uniform float uDigestiveSeverity;
uniform float uUrinaryActive;
uniform float uBladderFill;
uniform int uUrinaryPathology;
uniform float uUrinarySeverity;
uniform float uEndocrineActive;
uniform int uEndocrineAxis;
uniform int uEndocrinePathology;
uniform float uEndocrineSeverity;
uniform float uLymphaticActive;
uniform int uLymphPathology;
uniform float uLymphSeverity;
uniform float uLocomotorActive;
uniform int uLocomotorMode;
uniform int uLocomotorPathology;
uniform float uLocomotorSeverity;
uniform int uBodyProfile;

uniform vec3 uHeartCenter;
uniform vec3 uBrainCenter;
uniform vec3 uBladderCenter;
uniform vec3 uThyroidCenter;
uniform vec3 uAppendixCenter;
uniform vec3 uStomachCenter;
uniform vec3 uPancreasCenter;
uniform vec3 uSupraspinatusCenter;
uniform vec3 uKneeCenter;

layout(location = 0) out vec4 fragColor;

void main() {
  vec3 v = normalize(vViewPosition);
  vec3 n = normalize(vNormal);
  if (dot(n, v) < 0.0) n = -n;

  vec3 key = normalize(vec3(0.35, 0.55, 0.75));
  vec3 fill = normalize(vec3(-0.6, -0.25, 0.45));
  float hemi = 0.5 + 0.5 * n.y;
  vec3 color = vColor * (0.30 + 0.16 * hemi + 0.62 * max(dot(n, key), 0.0) + 0.16 * max(dot(n, fill), 0.0));
#ifndef ECONOMY
  vec3 h = normalize(key + v);
  color += vec3(0.10) * pow(max(dot(n, h), 0.0), 28.0);
#endif

  float rimView = pow(1.0 - max(dot(n, v), 0.0), 2.0);

  // === PHYSIOLOGICAL LIVE SHADING ===
  if (uCircActive > 0.5) {
    if (vAnimGroup == 1 || vAnimGroup == 2) {
      float beatGlow = vAnimGroup == 1 ? uHeartAtria : uHeartVentricle;
      color += vec3(0.45, 0.06, 0.08) * beatGlow * (0.35 + 0.65 * rimView);
      // Myocardial ischemia zone on anterior-left ventricle (coronary infarct)
      if (vAnimGroup == 2 && uIschemicSeverity > 0.05) {
        vec3 ischCenter = uHeartCenter + vec3(0.025, -0.015, 0.018);
        float ischMask = exp(-dot(vWorldPos - ischCenter, vWorldPos - ischCenter) * 650.0);
        float warnPulse = 0.5 + 0.5 * sin(uPhysTime * 6.0);
        color = mix(color, vec3(0.18, 0.05, 0.14), ischMask * uIschemicSeverity * 0.65);
        color += vec3(0.95, 0.18, 0.22) * ischMask * uIschemicSeverity * (0.25 + 0.55 * warnPulse) * (0.4 + 0.6 * rimView);
      }
    } else if (vAnimGroup == 10) {
      float dist = length(vWorldPos - uHeartCenter);
      float wave = pow(0.5 + 0.5 * sin(uPhysTime * 7.5 - dist * 20.0), 3.0);
      color += vec3(0.55, 0.07, 0.10) * wave * 0.42;
      if (uAorticStress > 0.05) {
        float isAbdominalAorta = smoothstep(0.06, 0.0, abs(vWorldPos.x)) * smoothstep(0.95, 1.06, vWorldPos.y) * smoothstep(1.30, 1.18, vWorldPos.y);
        float stressGlow = (0.45 + 0.55 * uHeartVentricle) * isAbdominalAorta * uAorticStress;
        color += vec3(1.0, 0.35, 0.08) * stressGlow * 0.85;
      }
    } else if (vAnimGroup == 11) {
      float dist = length(vWorldPos - uHeartCenter);
      float wave = pow(0.5 + 0.5 * sin(uPhysTime * 5.2 + dist * 16.0), 3.0);
      color += vec3(0.08, 0.22, 0.55) * wave * 0.36;
    }
  }

  if (uRespActive > 0.5 && (vAnimGroup == 3 || vAnimGroup == 4)) {
    float lungScale = vAnimGroup == 3 ? uLeftLungScale : uRightLungScale;
    float collapse = vAnimGroup == 3 ? uLeftLungCollapse : uRightLungCollapse;
    // Healthy oxygen perfusion tint vs hypoxic/inflamed dull crimson tint when restricted/collapsed
    vec3 o2Tint = vec3(0.18, 0.62, 0.92);
    color = mix(color, color + o2Tint * 0.28, uBreathPhase * clamp(lungScale, 0.0, 1.2) * (0.35 + 0.65 * rimView));
    if (collapse > 0.05 || lungScale < 0.65) {
      float deficit = max(collapse, clamp((0.75 - lungScale) * 1.4, 0.0, 1.0));
      float warn = 0.5 + 0.5 * sin(uPhysTime * 4.5);
      color = mix(color, vec3(0.28, 0.12, 0.22), deficit * 0.42);
      color += vec3(0.85, 0.22, 0.32) * deficit * (0.18 + 0.25 * warn) * rimView;
    }
  }

  if (uBrainActive > 0.5 && (vAnimGroup == 7 || vAnimGroup == 8 || vAnimGroup == 9)) {
    vec3 rel = vWorldPos - uBrainCenter;
    float t = uPhysTime;

    if (vAnimGroup == 7) {
      // Multi-frequency cortical EEG traveling waves (speed shifts with pathology: fast in epilepsy, slow in Alzheimer)
      float freqMult = uNeuralPathology == 2 ? (1.0 + 2.6 * uNeuralSeverity) : uNeuralPathology == 3 ? (1.0 - 0.55 * uNeuralSeverity) : 1.0;
      float w1 = 0.5 + 0.5 * sin(rel.z * 58.0 - t * 4.4 * freqMult + sin(rel.x * 42.0 + t * 2.1 * freqMult));
      float w2 = 0.5 + 0.5 * sin(rel.x * 65.0 + rel.y * 50.0 + t * 5.6 * freqMult);
      float corticalWave = pow(w1 * 0.6 + w2 * 0.4, 2.2);

      // Regional fMRI activation masks (coordinates relative to cerebrum center [0, 1.64, 0.036])
      float regionWeight = 0.0;
      vec3 activeColor = vec3(0.20, 0.85, 1.0);

      if (uNeuralPathology == 1 && uNeuralSeverity > 0.05) {
        // ISCHEMIC STROKE: Left hemisphere (+X) core silence + crimson hypoxic penumbra ring
        float leftCore = smoothstep(0.008, 0.036, rel.x) * smoothstep(-0.045, 0.01, rel.z);
        float penumbra = smoothstep(0.0, 0.018, rel.x) * (1.0 - smoothstep(0.025, 0.052, rel.x));
        float rightComp = smoothstep(0.005, -0.02, rel.x);
        // Darken ischemic core
        color = mix(color, vec3(0.09, 0.08, 0.14), leftCore * uNeuralSeverity * 0.72);
        // Pulsing hypoxic penumbra border
        float pPulse = 0.5 + 0.5 * sin(t * 5.2);
        color += vec3(0.98, 0.18, 0.25) * penumbra * uNeuralSeverity * (0.45 + 0.65 * pPulse) * (0.4 + 0.6 * rimView);
        regionWeight = 0.75 * rightComp * (1.0 - leftCore * uNeuralSeverity);
        activeColor = vec3(0.18, 0.84, 1.0);
      } else if (uNeuralPathology == 2 && uNeuralSeverity > 0.05) {
        // EPILEPSY: Hypersynchronous high-frequency seizure focus erupting from left fronto-temporal lobe
        vec3 focus = vec3(0.042, 0.004, 0.035);
        float dFocus = length(rel - focus);
        float spread = exp(-dFocus * (22.0 - 12.0 * uNeuralSeverity));
        float shockWave = pow(0.5 + 0.5 * sin(dFocus * 95.0 - t * 22.0), 3.0);
        float strobe = 0.45 + 0.55 * sin(t * 28.0);
        regionWeight = (0.25 + 1.45 * spread * (0.55 + 0.65 * shockWave)) * (0.65 + 0.35 * strobe) * uNeuralSeverity;
        activeColor = mix(vec3(1.0, 0.20, 0.78), vec3(1.0, 0.92, 0.25), shockWave);
      } else if (uNeuralPathology == 3 && uNeuralSeverity > 0.05) {
        // ALZHEIMER: Progressive dimming & slowed delta waves in temporal/limbic/prefrontal cortex
        float fade = 1.0 - 0.78 * uNeuralSeverity;
        float tempLimbic = exp(-dot(rel - vec3(0.0, -0.02, 0.01), rel - vec3(0.0, -0.02, 0.01)) * 220.0);
        color = mix(color, vec3(0.16, 0.17, 0.24), tempLimbic * uNeuralSeverity * 0.45);
        regionWeight = 0.42 * fade;
        activeColor = vec3(0.45, 0.62, 0.92);
      } else if (uBrainMode == 0) {
        float frontSpot = exp(-dot(rel - vec3(0.0, 0.012, 0.052), rel - vec3(0.0, 0.012, 0.052)) * 450.0);
        float parSpot = exp(-dot(rel - vec3(0.0, 0.025, -0.025), rel - vec3(0.0, 0.025, -0.025)) * 420.0);
        regionWeight = 0.35 + 0.65 * max(frontSpot, parSpot);
        activeColor = mix(vec3(0.16, 0.82, 1.0), vec3(1.0, 0.78, 0.18), w1);
      } else if (uBrainMode == 1) {
        float occ = exp(-dot(rel - vec3(0.0, -0.018, -0.062), rel - vec3(0.0, -0.018, -0.062)) * 320.0);
        float pulse = 0.6 + 0.4 * sin(t * 7.2 + rel.x * 35.0);
        regionWeight = 0.08 + 1.15 * occ * pulse;
        activeColor = mix(vec3(0.15, 0.90, 1.0), vec3(0.55, 0.40, 1.0), 0.35);
      } else if (uBrainMode == 2) {
        float broca = exp(-dot(rel - vec3(0.044, -0.005, 0.042), rel - vec3(0.044, -0.005, 0.042)) * 680.0);
        float wernicke = exp(-dot(rel - vec3(0.052, -0.010, -0.018), rel - vec3(0.052, -0.010, -0.018)) * 650.0);
        float arc = 0.55 + 0.45 * sin(t * 6.5 - rel.z * 48.0);
        regionWeight = 0.06 + 1.25 * max(broca, wernicke) * arc;
        activeColor = vec3(1.0, 0.68, 0.12);
      } else if (uBrainMode == 3) {
        float motorStrip = exp(-pow((rel.z - 0.012) * 38.0, 2.0)) * smoothstep(-0.01, 0.045, rel.y);
        float pulse = 0.55 + 0.45 * sin(t * 8.0 + abs(rel.x) * 40.0);
        regionWeight = 0.08 + 1.15 * motorStrip * pulse;
        activeColor = vec3(0.22, 1.0, 0.58);
      } else {
        float tempL = exp(-dot(rel - vec3(0.048, -0.025, 0.005), rel - vec3(0.048, -0.025, 0.005)) * 520.0);
        float tempR = exp(-dot(rel - vec3(-0.048, -0.025, 0.005), rel - vec3(-0.048, -0.025, 0.005)) * 520.0);
        float prefr = exp(-dot(rel - vec3(0.0, 0.008, 0.062), rel - vec3(0.0, 0.008, 0.062)) * 420.0);
        regionWeight = 0.10 + 1.10 * max(max(tempL, tempR), prefr);
        activeColor = vec3(1.0, 0.34, 0.72);
      }

      float intensity = clamp(regionWeight * (0.45 + 0.75 * corticalWave), 0.0, 1.45);
      color += activeColor * intensity * (0.42 + 0.58 * rimView);
    } else if (vAnimGroup == 8) {
      float cBoost = (uBrainMode == 3 || uBrainMode == 0) ? 0.95 : 0.30;
      if (uNeuralPathology == 3) cBoost *= (1.0 - 0.6 * uNeuralSeverity);
      float cWave = 0.5 + 0.5 * sin(vWorldPos.x * 70.0 + t * 6.4);
      color += vec3(0.22, 0.95, 0.70) * cBoost * (0.35 + 0.65 * cWave) * (0.35 + 0.65 * rimView);
    } else if (vAnimGroup == 9) {
      // Brainstem & spinal cord: MS demyelinating block OR lumbar sciatica flare OR normal bursts
      float speedScale = uNeuralPathology == 4 ? (1.0 - 0.62 * uNeuralSeverity) : uNeuralPathology == 2 ? (1.0 + 1.4 * uNeuralSeverity) : 1.0;
      float desc = pow(0.5 + 0.5 * sin(vWorldPos.y * 34.0 + t * 14.0 * speedScale), 4.0);
      float asc = pow(0.5 + 0.5 * sin(vWorldPos.y * 28.0 - t * 11.0 * speedScale), 5.0);
      if (uNeuralPathology == 4 && uNeuralSeverity > 0.05) {
        // Patchy demyelination dropout bands along the spinal cord
        float plaque = step(0.45, fract(vWorldPos.y * 14.0));
        float block = mix(1.0, plaque * (0.25 + 0.35 * sin(t * 9.0)), uNeuralSeverity);
        color += (vec3(0.25, 0.88, 1.0) * desc * 0.55 + vec3(0.75, 0.35, 1.0) * asc * 0.45) * block;
      } else if (uNeuralPathology == 5 && uNeuralSeverity > 0.05) {
        // Lumbar L4-L5 sciatic root irritation hotspot
        float lumbar = smoothstep(1.25, 1.08, vWorldPos.y);
        float flare = 0.5 + 0.5 * sin(t * 16.0 - vWorldPos.y * 40.0);
        color += vec3(0.25, 0.88, 1.0) * desc * 0.45 + vec3(1.0, 0.25, 0.12) * lumbar * uNeuralSeverity * (0.55 + 0.85 * flare);
      } else {
        color += vec3(0.25, 0.88, 1.0) * desc * 0.55 + vec3(1.0, 0.82, 0.24) * asc * 0.45;
      }
    }
  }

  // === DIGESTIVE SHADING ===
  if (uDigestiveActive > 0.5 && (vAnimGroup == 12 || vAnimGroup == 13)) {
    float pWave = pow(0.5 + 0.5 * sin(vWorldPos.y * 42.0 + vWorldPos.x * 22.0 + uPhysTime * 3.8), 2.5);
    if (vAnimGroup == 12) {
      color += vec3(0.95, 0.62, 0.16) * pWave * 0.24 * (0.35 + 0.65 * rimView);
      if (uDigestivePathology == 1 && uDigestiveSeverity > 0.05) {
        // Peptic ulcer focal mucosal erosion glow in stomach
        float uMask = exp(-dot(vWorldPos - uStomachCenter, vWorldPos - uStomachCenter) * 420.0);
        color += vec3(1.0, 0.16, 0.12) * uMask * uDigestiveSeverity * (0.55 + 0.45 * sin(uPhysTime * 6.0));
      } else if (uDigestivePathology == 5 && uDigestiveSeverity > 0.05) {
        // Crohn's patchy skip-lesion bowel inflammation
        float skipBand = step(0.55, fract(vWorldPos.x * 16.0 + vWorldPos.y * 12.0));
        color += vec3(1.0, 0.22, 0.16) * skipBand * uDigestiveSeverity * 0.42;
      }
    } else {
      // Accessory organs: liver, gallbladder, pancreas, appendix
      color += vec3(0.22, 0.82, 0.48) * (0.14 + 0.14 * sin(uPhysTime * 2.2)) * rimView;
      if (uDigestivePathology == 3 && uDigestiveSeverity > 0.05) {
        // Cirrhosis nodular fibrotic darkening in liver
        float nod = 0.5 + 0.5 * sin(vWorldPos.x * 110.0) * sin(vWorldPos.y * 110.0) * sin(vWorldPos.z * 110.0);
        color = mix(color, vec3(0.32, 0.20, 0.10) * (0.7 + 0.5 * nod), uDigestiveSeverity * 0.62);
      } else if (uDigestivePathology == 4 && uDigestiveSeverity > 0.05) {
        float appMask = exp(-dot(vWorldPos - uAppendixCenter, vWorldPos - uAppendixCenter) * 900.0);
        color += vec3(1.0, 0.14, 0.10) * appMask * uDigestiveSeverity * (0.75 + 0.45 * sin(uPhysTime * 8.0));
      } else if (uDigestivePathology == 6 && uDigestiveSeverity > 0.05) {
        float panMask = exp(-dot(vWorldPos - uPancreasCenter, vWorldPos - uPancreasCenter) * 320.0);
        color += vec3(1.0, 0.34, 0.10) * panMask * uDigestiveSeverity * (0.65 + 0.35 * sin(uPhysTime * 6.5));
      }
    }
  }

  // === URINARY SHADING ===
  if (uUrinaryActive > 0.5 && (vAnimGroup == 14 || vAnimGroup == 15 || vAnimGroup == 16)) {
    if (vAnimGroup == 14) {
      float filt = 0.5 + 0.5 * sin(vWorldPos.y * 65.0 + uPhysTime * 4.5);
      float gfrFactor = uUrinaryPathology == 2 ? (1.0 - 0.82 * uUrinarySeverity) : 1.0;
      color += vec3(0.25, 0.84, 0.96) * filt * 0.36 * gfrFactor * (0.4 + 0.6 * rimView);
      if (uUrinaryPathology == 2 && uUrinarySeverity > 0.05) {
        color = mix(color, vec3(0.24, 0.20, 0.28), uUrinarySeverity * 0.48);
      }
    } else if (vAnimGroup == 15) {
      float uPulse = pow(0.5 + 0.5 * sin(vWorldPos.y * 48.0 + uPhysTime * 5.5), 3.0);
      color += vec3(0.98, 0.82, 0.22) * uPulse * 0.52;
      if (uUrinaryPathology == 1 && uUrinarySeverity > 0.05) {
        float stoneBand = exp(-pow((vWorldPos.y - 0.98) * 35.0, 2.0));
        color += vec3(1.0, 0.22, 0.14) * stoneBand * uUrinarySeverity * 0.9;
      }
    } else if (vAnimGroup == 16) {
      color += vec3(0.98, 0.80, 0.20) * uBladderFill * 0.38 * (0.4 + 0.6 * rimView);
    }
  }

  // === ENDOCRINE SHADING ===
  if (uEndocrineActive > 0.5 && (vAnimGroup == 17 || vAnimGroup == 13)) {
    float sec = 0.5 + 0.5 * sin(uPhysTime * 4.2);
    vec3 hCol = uEndocrineAxis == 0 ? vec3(1.0, 0.42, 0.18) : uEndocrineAxis == 1 ? vec3(0.22, 0.92, 0.58) : uEndocrineAxis == 2 ? vec3(0.75, 0.38, 1.0) : vec3(0.32, 0.72, 1.0);
    if (vAnimGroup == 17) {
      color += hCol * (0.35 + 0.55 * sec) * (0.45 + 0.55 * rimView);
      if (uEndocrinePathology == 2 && uEndocrineSeverity > 0.05) {
        float dThy = exp(-dot(vWorldPos - uThyroidCenter, vWorldPos - uThyroidCenter) * 450.0);
        color += vec3(1.0, 0.32, 0.75) * dThy * uEndocrineSeverity * 0.85;
      }
    } else if (uEndocrineAxis == 1 || uEndocrinePathology == 1) {
      float panMask = exp(-dot(vWorldPos - uPancreasCenter, vWorldPos - uPancreasCenter) * 340.0);
      vec3 pCol = uEndocrinePathology == 1 ? vec3(1.0, 0.28, 0.22) : vec3(0.22, 0.95, 0.62);
      color += pCol * panMask * (0.45 + 0.55 * sec);
    }
  }

  // === LYMPHATIC SHADING ===
  if (uLymphaticActive > 0.5 && vAnimGroup == 18) {
    float flow = 0.5 + 0.5 * sin(vWorldPos.y * 26.0 - uPhysTime * 4.0);
    if (uLymphPathology == 1 && uLymphSeverity > 0.05) {
      color += mix(vec3(0.20, 0.92, 0.55), vec3(1.0, 0.25, 0.55), uLymphSeverity) * (0.42 + 0.55 * flow) * (0.4 + 0.6 * rimView);
    } else {
      color += vec3(0.18, 0.92, 0.58) * (0.28 + 0.45 * flow) * (0.4 + 0.6 * rimView);
    }
  }

  // === LOCOMOTOR, SKELETAL, JOINTS & SKIN THERMOREGULATION SHADING ===
  if (uLocomotorActive > 0.5) {
    if (vAnimGroup == 19) {
      // EMG heat-map glow on active muscle groups
      float regionMask = 0.0;
      float phase = 0.0;
      if (uLocomotorMode == 0) {
        regionMask = smoothstep(1.02, 0.86, vWorldPos.y);
        phase = vWorldPos.x >= 0.0 ? uPhysTime * 3.8 : uPhysTime * 3.8 + 3.14159;
      } else if (uLocomotorMode == 1) {
        regionMask = smoothstep(0.95, 1.15, vWorldPos.y) * smoothstep(0.11, 0.22, abs(vWorldPos.x));
        phase = uPhysTime * 3.2;
      } else if (uLocomotorMode == 2) {
        regionMask = smoothstep(0.90, 1.05, vWorldPos.y) * smoothstep(1.38, 1.24, vWorldPos.y) * smoothstep(0.20, 0.12, abs(vWorldPos.x));
        phase = uPhysTime * 2.5;
      }
      float emg = pow(0.5 + 0.5 * sin(phase), 2.0) * regionMask;
      color += mix(vec3(0.98, 0.72, 0.14), vec3(1.0, 0.24, 0.18), emg) * emg * 0.55 * (0.4 + 0.6 * rimView);
      if (uLocomotorPathology == 1 && uLocomotorSeverity > 0.05) {
        // Rotator cuff tear hotspot on right supraspinatus
        float rcMask = exp(-dot(vWorldPos - uSupraspinatusCenter, vWorldPos - uSupraspinatusCenter) * 420.0);
        color += vec3(1.0, 0.16, 0.12) * rcMask * uLocomotorSeverity * (0.75 + 0.45 * sin(uPhysTime * 8.0));
      }
    } else if (vAnimGroup == 20) {
      color += vec3(1.0, 0.82, 0.28) * (0.35 + 0.35 * sin(uPhysTime * 4.5)) * (0.4 + 0.6 * rimView);
    } else if (vAnimGroup == 21) {
      if (uLocomotorPathology == 2 && uLocomotorSeverity > 0.05) {
        // Osteoporosis trabecular porosity & bone density loss visual pattern
        float pores = 0.5 + 0.5 * sin(vWorldPos.x * 180.0) * sin(vWorldPos.y * 180.0) * sin(vWorldPos.z * 180.0);
        float loss = smoothstep(0.42, 0.85, pores) * uLocomotorSeverity;
        color = mix(color, vec3(0.22, 0.24, 0.32), loss * 0.75);
        color += vec3(0.95, 0.65, 0.18) * loss * 0.25 * rimView;
      } else if (uLocomotorMode == 3) {
        // Hematopoiesis warm red-marrow glow inside pelvis, sternum, vertebrae & proximal femurs
        float marrow = 0.5 + 0.5 * sin(vWorldPos.y * 18.0 - uPhysTime * 3.5);
        color += vec3(0.95, 0.24, 0.34) * marrow * 0.34 * rimView;
      }
    } else if (vAnimGroup == 23) {
      float loadGlow = 0.5 + 0.5 * sin(uPhysTime * 3.8);
      color += vec3(0.22, 0.78, 1.0) * loadGlow * 0.22 * rimView;
      if (uLocomotorPathology == 3 && uLocomotorSeverity > 0.05) {
        // Osteoarthritis crimson friction flare in knee joint
        float kMask = exp(-dot(vWorldPos - uKneeCenter, vWorldPos - uKneeCenter) * 140.0);
        color += vec3(1.0, 0.20, 0.14) * kMask * uLocomotorSeverity * (0.65 + 0.45 * sin(uPhysTime * 6.5));
      } else if (uLocomotorPathology == 4 && uLocomotorSeverity > 0.05) {
        // Rheumatoid arthritis bilateral upper-limb synovitis
        float upperJoint = smoothstep(0.12, 0.22, abs(vWorldPos.x)) * smoothstep(0.75, 0.95, vWorldPos.y);
        color += vec3(1.0, 0.18, 0.42) * upperJoint * uLocomotorSeverity * (0.65 + 0.45 * sin(uPhysTime * 7.0));
      }
    } else if (vAnimGroup == 24) {
      if (uLocomotorPathology == 5 && uLocomotorSeverity > 0.05) {
        // Melanoma focal asymmetric cutaneous lesion highlight on upper back/shoulder
        vec3 lesionPos = vec3(-0.08, 1.38, -0.04);
        float lMask = exp(-dot(vWorldPos - lesionPos, vWorldPos - lesionPos) * 850.0);
        color = mix(color, vec3(0.08, 0.05, 0.07), lMask * uLocomotorSeverity * 0.85);
        color += vec3(1.0, 0.24, 0.32) * smoothstep(0.15, 0.55, lMask) * (1.0 - smoothstep(0.55, 0.88, lMask)) * uLocomotorSeverity * 1.1;
      } else if (uLocomotorMode == 4) {
        // Thermoregulation infrared skin heat-map (core warmer than extremities)
        float coreTemp = clamp(1.0 - abs(vWorldPos.y - 1.25) * 0.85 - abs(vWorldPos.x) * 1.6, 0.0, 1.0);
        float wave = 0.08 * sin(uPhysTime * 2.5 + vWorldPos.y * 8.0);
        float heat = clamp(coreTemp + wave, 0.0, 1.0);
        vec3 irCol = mix(vec3(0.12, 0.35, 0.95), mix(vec3(0.95, 0.72, 0.12), vec3(1.0, 0.20, 0.15), smoothstep(0.45, 0.95, heat)), smoothstep(0.15, 0.75, heat));
        color = mix(color, irCol, 0.52);
      }
    }
  }

  // === PEDIATRIC EPIPHYSEAL GROWTH PLATES (PHYSIS) SHADING ===
  if (uBodyProfile == 2 && vAnimGroup == 21) {
    // Highlight cartilaginous growth plates near distal/proximal femur, tibia & humerus epiphyses
    float kneePlate = exp(-pow((vWorldPos.y - 0.51) * 55.0, 2.0)) + exp(-pow((vWorldPos.y - 0.43) * 55.0, 2.0));
    float hipPlate = exp(-pow((vWorldPos.y - 0.87) * 50.0, 2.0)) * smoothstep(0.05, 0.11, abs(vWorldPos.x));
    float shoulderPlate = exp(-pow((vWorldPos.y - 1.38) * 55.0, 2.0)) * smoothstep(0.14, 0.21, abs(vWorldPos.x));
    float wristPlate = exp(-pow((vWorldPos.y - 0.88) * 55.0, 2.0)) * smoothstep(0.22, 0.29, abs(vWorldPos.x));
    float plateMask = clamp(kneePlate + hipPlate + shoulderPlate + wristPlate, 0.0, 1.0);
    color += vec3(0.18, 0.88, 0.78) * plateMask * 0.42 * (0.45 + 0.55 * rimView);
  }

  int flags = int(vFlags + 0.5);
  if ((flags & 1) != 0) {
#ifdef ECONOMY
    color = mix(color, highlightColor, 0.3);
#else
    color = mix(color, highlightColor, 0.14);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.2);
    color += highlightColor * rim * 0.85;
#endif
  } else if ((flags & 2) != 0) {
    color = mix(color, hoverColor, 0.24);
  }
#if PASS_MODE == 2
  bool hasCustomOp = vMeshOpacity > 0.002;
  float effOp = hasCustomOp ? vMeshOpacity : ghostOpacity;
  #ifdef ECONOMY
  float alpha = effOp;
  #else
  float fresnel = pow(1.0 - abs(dot(n, v)), 1.55);
  float alpha = hasCustomOp
    ? clamp(effOp * (0.58 + 0.62 * fresnel), 0.03, 0.96)
    : clamp(ghostOpacity * (0.35 + 1.1 * fresnel), 0.02, 0.95);
  #endif
  float tintMix = hasCustomOp ? (1.0 - effOp) * 0.20 : 0.28;
  fragColor = vec4(mix(color, ghostTint, tintMix), alpha);
#else
  fragColor = vec4(color, 1.0);
#endif
}
`;

export interface MaterialColors {
  highlight: string;
  hover: string;
  ghostTint: string;
}

export const DEFAULT_MATERIAL_COLORS: MaterialColors = {
  highlight: '#3977ff',
  hover: '#a8c3ff',
  ghostTint: '#cfe0ea',
};

function hexToBytes(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return [128, 128, 128];
  return [parseInt(m[1]!, 16), parseInt(m[2]!, 16), parseInt(m[3]!, 16)];
}

function displayColor(hex: string): Color {
  const [r, g, b] = hexToBytes(hex);
  return new Color().setRGB(r / 255, g / 255, b / 255, 'srgb-linear');
}

export class AtlasMaterials {
  readonly stateData: Uint8Array;
  readonly stateTexture: DataTexture;
  readonly paletteTexture: DataTexture;
  readonly opaque: ShaderMaterial;
  readonly ghostDepth: ShaderMaterial;
  readonly ghostColor: ShaderMaterial;
  private readonly uniforms: Record<string, IUniform>;
  private quality: Quality = 'standard';

  constructor(meshCount: number, palette: readonly string[], colors: MaterialColors = DEFAULT_MATERIAL_COLORS) {
    const rows = Math.max(1, Math.ceil(Math.max(meshCount, 1) / STATE_TEXTURE_WIDTH));
    this.stateData = new Uint8Array(STATE_TEXTURE_WIDTH * rows * 4);
    this.stateTexture = new DataTexture(this.stateData, STATE_TEXTURE_WIDTH, rows, RGBAFormat, UnsignedByteType);
    this.stateTexture.minFilter = NearestFilter;
    this.stateTexture.magFilter = NearestFilter;
    this.stateTexture.generateMipmaps = false;
    this.stateTexture.needsUpdate = true;

    const paletteData = new Uint8Array(256 * 4);
    palette.forEach((hex, i) => {
      const [r, g, b] = hexToBytes(hex);
      paletteData[i * 4] = r;
      paletteData[i * 4 + 1] = g;
      paletteData[i * 4 + 2] = b;
      paletteData[i * 4 + 3] = 255;
    });
    this.paletteTexture = new DataTexture(paletteData, 256, 1, RGBAFormat, UnsignedByteType);
    this.paletteTexture.minFilter = NearestFilter;
    this.paletteTexture.magFilter = NearestFilter;
    this.paletteTexture.generateMipmaps = false;
    this.paletteTexture.needsUpdate = true;

    const hexToVec = displayColor;
    this.uniforms = {
      stateTex: { value: this.stateTexture },
      paletteTex: { value: this.paletteTexture },
      stateWidth: { value: STATE_TEXTURE_WIDTH },
      highlightColor: { value: hexToVec(colors.highlight) },
      hoverColor: { value: hexToVec(colors.hover) },
      ghostTint: { value: hexToVec(colors.ghostTint) },
      ghostOpacity: { value: 0.22 },
      // Physiological uniforms
      uPhysTime: { value: 0 },
      uCircActive: { value: 0 },
      uHeartAtria: { value: 0 },
      uHeartVentricle: { value: 0 },
      uRespActive: { value: 0 },
      uBreathPhase: { value: 0 },
      uBrainActive: { value: 0 },
      uBrainMode: { value: 0 },
      // Pathology GPU modifiers
      uLeftLungScale: { value: 1 },
      uRightLungScale: { value: 1 },
      uLeftLungCollapse: { value: 0 },
      uRightLungCollapse: { value: 0 },
      uLungHyperinflation: { value: 0 },
      uIschemicSeverity: { value: 0 },
      uAorticStress: { value: 0 },
      uNeuralPathology: { value: 0 },
      uNeuralSeverity: { value: 0 },
      // Phase 4 & 5 uniforms
      uDigestiveActive: { value: 0 },
      uDigestivePathology: { value: 0 },
      uDigestiveSeverity: { value: 0 },
      uUrinaryActive: { value: 0 },
      uBladderFill: { value: 0.35 },
      uUrinaryPathology: { value: 0 },
      uUrinarySeverity: { value: 0 },
      uEndocrineActive: { value: 0 },
      uEndocrineAxis: { value: 0 },
      uEndocrinePathology: { value: 0 },
      uEndocrineSeverity: { value: 0 },
      uLymphaticActive: { value: 0 },
      uLymphPathology: { value: 0 },
      uLymphSeverity: { value: 0 },
      uLocomotorActive: { value: 0 },
      uLocomotorMode: { value: 0 },
      uLocomotorPathology: { value: 0 },
      uLocomotorSeverity: { value: 0 },
      uBodyProfile: { value: 0 },
      uGhostBucket: { value: -1 },
      // Anatomical anchors (defaults overridden from physiologyAnchors.json)
      uHeartCenter: { value: new Vector3(0.0207, 1.2921, 0.0816) },
      uLeftLungAnchor: { value: new Vector3(0.032, 1.32, 0.045) },
      uRightLungAnchor: { value: new Vector3(-0.028, 1.32, 0.045) },
      uDiaphragmCenter: { value: new Vector3(-0.0025, 1.1815, 0.0601) },
      uBrainCenter: { value: new Vector3(0.0, 1.6397, 0.0359) },
      uBladderCenter: { value: new Vector3(0.0, 0.88, 0.08) },
      uThyroidCenter: { value: new Vector3(0.0, 1.46, 0.07) },
      uAppendixCenter: { value: new Vector3(-0.06, 0.95, 0.08) },
      uStomachCenter: { value: new Vector3(0.05, 1.14, 0.08) },
      uPancreasCenter: { value: new Vector3(0.01, 1.12, 0.05) },
      uSupraspinatusCenter: { value: new Vector3(-0.14, 1.43, 0.02) },
      uKneeCenter: { value: new Vector3(0.0, 0.48, 0.05) },
      uMandibleCenter: { value: new Vector3(0.0, 1.54, 0.08) },
      uThymusCenter: { value: new Vector3(0.0, 1.36, 0.11) },
    };

    this.opaque = this.create(PASS_OPAQUE, {});
    this.ghostDepth = this.create(PASS_GHOST, { colorWrite: false, depthWrite: true });
    this.ghostColor = this.create(PASS_GHOST, {
      transparent: false,
      depthWrite: false,
      depthFunc: LessEqualDepth,
      blending: CustomBlending,
      blendEquation: AddEquation,
      blendSrc: SrcAlphaFactor,
      blendDst: OneMinusSrcAlphaFactor,
      blendSrcAlpha: OneFactor,
      blendDstAlpha: OneMinusSrcAlphaFactor,
    });
  }

  private create(pass: number, extra: Partial<ShaderMaterial>): ShaderMaterial {
    const material = new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      defines: this.defines(pass),
      side: DoubleSide,
    });
    Object.assign(material, extra);
    material.userData.pass = pass;
    return material;
  }

  private defines(pass: number): Record<string, string | number> {
    return this.quality === 'economy' ? { PASS_MODE: pass, ECONOMY: 1 } : { PASS_MODE: pass };
  }

  setQuality(quality: Quality): void {
    if (quality === this.quality) return;
    this.quality = quality;
    for (const m of [this.opaque, this.ghostDepth, this.ghostColor]) {
      m.defines = this.defines(m.userData.pass as number);
      m.needsUpdate = true;
    }
  }

  setGhostOpacity(opacity: number): void {
    this.uniforms.ghostOpacity!.value = opacity;
  }

  setColors(colors: Partial<MaterialColors>): void {
    if (colors.highlight) (this.uniforms.highlightColor!.value as Color).copy(displayColor(colors.highlight));
    if (colors.hover) (this.uniforms.hoverColor!.value as Color).copy(displayColor(colors.hover));
    if (colors.ghostTint) (this.uniforms.ghostTint!.value as Color).copy(displayColor(colors.ghostTint));
  }

  setMeshState(mesh: number, mode: number, flags: number, opacityByte = 0): void {
    const o = mesh * 4;
    this.stateData[o] = mode;
    this.stateData[o + 1] = flags;
    this.stateData[o + 3] = opacityByte;
  }

  setGhostBucket(bucket: number): void {
    this.uniforms.uGhostBucket!.value = bucket;
  }

  /** Assigns a GPU physiological animation group (stored in channel B of stateTex). */
  setMeshAnimGroup(mesh: number, group: AnimGroupId): void {
    const o = mesh * 4;
    if (o + 2 < this.stateData.length) {
      this.stateData[o + 2] = group;
    }
  }

  setPhysiologyAnchors(anchors: PhysiologyAnchorsUniforms): void {
    (this.uniforms.uHeartCenter!.value as Vector3).set(...anchors.heartCenter);
    (this.uniforms.uLeftLungAnchor!.value as Vector3).set(...anchors.leftLungAnchor);
    (this.uniforms.uRightLungAnchor!.value as Vector3).set(...anchors.rightLungAnchor);
    (this.uniforms.uDiaphragmCenter!.value as Vector3).set(...anchors.diaphragmCenter);
    (this.uniforms.uBrainCenter!.value as Vector3).set(...anchors.brainCenter);
    if (anchors.bladderCenter) (this.uniforms.uBladderCenter!.value as Vector3).set(...anchors.bladderCenter);
    if (anchors.thyroidCenter) (this.uniforms.uThyroidCenter!.value as Vector3).set(...anchors.thyroidCenter);
    if (anchors.appendixCenter) (this.uniforms.uAppendixCenter!.value as Vector3).set(...anchors.appendixCenter);
    if (anchors.stomachCenter) (this.uniforms.uStomachCenter!.value as Vector3).set(...anchors.stomachCenter);
    if (anchors.pancreasCenter) (this.uniforms.uPancreasCenter!.value as Vector3).set(...anchors.pancreasCenter);
    if (anchors.supraspinatusCenter) (this.uniforms.uSupraspinatusCenter!.value as Vector3).set(...anchors.supraspinatusCenter);
    if (anchors.kneeCenter) (this.uniforms.uKneeCenter!.value as Vector3).set(...anchors.kneeCenter);
    if (anchors.mandibleCenter) (this.uniforms.uMandibleCenter!.value as Vector3).set(...anchors.mandibleCenter);
    if (anchors.thymusCenter) (this.uniforms.uThymusCenter!.value as Vector3).set(...anchors.thymusCenter);
  }

  setPhysiologyState(state: PhysiologyShaderState): void {
    this.uniforms.uPhysTime!.value = state.time;
    this.uniforms.uCircActive!.value = state.circActive ? 1 : 0;
    this.uniforms.uHeartAtria!.value = state.heartAtria;
    this.uniforms.uHeartVentricle!.value = state.heartVentricle;
    this.uniforms.uRespActive!.value = state.respActive ? 1 : 0;
    this.uniforms.uBreathPhase!.value = state.breathPhase;
    this.uniforms.uBrainActive!.value = state.brainActive ? 1 : 0;
    this.uniforms.uBrainMode!.value = state.brainMode;
    this.uniforms.uLeftLungScale!.value = state.leftLungScale ?? 1;
    this.uniforms.uRightLungScale!.value = state.rightLungScale ?? 1;
    this.uniforms.uLeftLungCollapse!.value = state.leftLungCollapse ?? 0;
    this.uniforms.uRightLungCollapse!.value = state.rightLungCollapse ?? 0;
    this.uniforms.uLungHyperinflation!.value = state.lungHyperinflation ?? 0;
    this.uniforms.uIschemicSeverity!.value = state.ischemicSeverity ?? 0;
    this.uniforms.uAorticStress!.value = state.aorticStress ?? 0;
    this.uniforms.uNeuralPathology!.value = state.neuralPathology ?? 0;
    this.uniforms.uNeuralSeverity!.value = state.neuralSeverity ?? 0;
    // Phase 4 & 5 uniforms
    this.uniforms.uDigestiveActive!.value = state.digestiveActive ? 1 : 0;
    this.uniforms.uDigestivePathology!.value = state.digestivePathology ?? 0;
    this.uniforms.uDigestiveSeverity!.value = state.digestiveSeverity ?? 0;
    this.uniforms.uUrinaryActive!.value = state.urinaryActive ? 1 : 0;
    this.uniforms.uBladderFill!.value = state.bladderFill ?? 0.35;
    this.uniforms.uUrinaryPathology!.value = state.urinaryPathology ?? 0;
    this.uniforms.uUrinarySeverity!.value = state.urinarySeverity ?? 0;
    this.uniforms.uEndocrineActive!.value = state.endocrineActive ? 1 : 0;
    this.uniforms.uEndocrineAxis!.value = state.endocrineAxis ?? 0;
    this.uniforms.uEndocrinePathology!.value = state.endocrinePathology ?? 0;
    this.uniforms.uEndocrineSeverity!.value = state.endocrineSeverity ?? 0;
    this.uniforms.uLymphaticActive!.value = state.lymphaticActive ? 1 : 0;
    this.uniforms.uLymphPathology!.value = state.lymphPathology ?? 0;
    this.uniforms.uLymphSeverity!.value = state.lymphSeverity ?? 0;
    this.uniforms.uLocomotorActive!.value = state.locomotorActive ? 1 : 0;
    this.uniforms.uLocomotorMode!.value = state.locomotorMode ?? 0;
    this.uniforms.uLocomotorPathology!.value = state.locomotorPathology ?? 0;
    this.uniforms.uLocomotorSeverity!.value = state.locomotorSeverity ?? 0;
    if (state.bodyProfile !== undefined) {
      this.uniforms.uBodyProfile!.value = state.bodyProfile;
    }
  }

  setBodyProfile(profileIndex: number): void {
    this.uniforms.uBodyProfile!.value = profileIndex;
  }

  commit(): void {
    this.stateTexture.needsUpdate = true;
  }

  dispose(): void {
    this.stateTexture.dispose();
    this.paletteTexture.dispose();
    this.opaque.dispose();
    this.ghostDepth.dispose();
    this.ghostColor.dispose();
  }
}

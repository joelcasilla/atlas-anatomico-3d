import type { AtlasViewer } from '../atlas/index.js';
import { buildMeshAnimGroups, buildShaderAnchors } from './assignAnimGroups.js';
import { BODY_PROFILE_INDEX } from './bodyMorph.js';
import { BodyProfileOrgans } from './BodyProfileOrgans.js';
import { CirculatoryEffect, evaluateCardiacCycle } from './CirculatoryEffect.js';
import { DigestiveEffect } from './DigestiveEffect.js';
import { EndocrineEffect } from './EndocrineEffect.js';
import { LocomotorEffect } from './LocomotorEffect.js';
import { LymphaticEffect } from './LymphaticEffect.js';
import { NervousEffect } from './NervousEffect.js';
import { evaluateBreathCycle, RespiratoryEffect } from './RespiratoryEffect.js';
import { evaluateBladderCycle, UrinaryEffect } from './UrinaryEffect.js';
import {
  BRAIN_MODE_INDEX,
  DEFAULT_PHYSIOLOGY_CONFIG,
  DIGESTIVE_PATHOLOGY_INDEX,
  ENDOCRINE_AXIS_INDEX,
  ENDOCRINE_PATHOLOGY_INDEX,
  LOCOMOTOR_MODE_INDEX,
  LOCOMOTOR_PATHOLOGY_INDEX,
  LYMPH_PATHOLOGY_INDEX,
  NEURAL_PATHOLOGY_INDEX,
  NORMAL_PATHOLOGY_MODIFIERS,
  URINARY_PATHOLOGY_INDEX,
  type PhysiologyConfig,
  type PhysiologyTelemetry,
} from './types.js';

export class PhysiologyController {
  private readonly viewer: AtlasViewer;
  private readonly circulatory = new CirculatoryEffect();
  private readonly respiratory = new RespiratoryEffect();
  private readonly nervous = new NervousEffect();
  private readonly digestive = new DigestiveEffect();
  private readonly urinary = new UrinaryEffect();
  private readonly endocrine = new EndocrineEffect();
  private readonly lymphatic = new LymphaticEffect();
  private readonly locomotor = new LocomotorEffect();
  private readonly bodyOrgans = new BodyProfileOrgans();

  private config: PhysiologyConfig = { ...DEFAULT_PHYSIOLOGY_CONFIG };
  private simTime = 0;
  private heartPhase = 0;
  private breathPhase = 0;
  private bladderPhase = 0.22;
  private lastTelemetryAt = 0;
  private telemetryListener: ((t: PhysiologyTelemetry) => void) | null = null;
  private unsubVisibility: (() => void) | null = null;
  private disposed = false;

  constructor(viewer: AtlasViewer) {
    this.viewer = viewer;

    const groups = buildMeshAnimGroups(viewer.catalog);
    viewer.setAnimGroups(groups);
    viewer.setPhysiologyAnchors(buildShaderAnchors());

    const fx = viewer.effectsGroup;
    if (fx) {
      fx.add(
        this.circulatory.group,
        this.respiratory.group,
        this.nervous.group,
        this.digestive.group,
        this.urinary.group,
        this.endocrine.group,
        this.lymphatic.group,
        this.locomotor.group,
        this.bodyOrgans.group,
      );
    }

    viewer.setAnimationHook(this.onFrame);
    this.unsubVisibility = viewer.on('visibility', () => {
      if (!this.disposed && !this.config.playing) {
        this.syncStaticFrame(0);
      }
    });
    this.syncStaticFrame(0);
  }

  onTelemetry(listener: ((t: PhysiologyTelemetry) => void) | null): void {
    this.telemetryListener = listener;
  }

  getConfig(): PhysiologyConfig {
    return { ...this.config };
  }

  setConfig(partial: Partial<PhysiologyConfig>): void {
    if (this.disposed) return;
    this.config = { ...this.config, ...partial };
    this.syncStaticFrame(0);
    this.viewer.requestRender();
  }

  private isVisibleOnScene(id: string): boolean {
    const mode = this.viewer.displayOf(id);
    return mode === 'opaque' || mode === 'ghost' || mode === 'mixed';
  }

  private hasActiveSystems(): boolean {
    const c = this.config;
    return (
      c.circulatory ||
      c.respiratory ||
      c.nervous ||
      c.digestive ||
      c.urinary ||
      c.endocrine ||
      c.lymphatic ||
      c.locomotor
    );
  }

  private readonly onFrame = (dtSec: number, nowMs: number): boolean => {
    if (this.disposed) return false;
    const anyActive = this.hasActiveSystems();
    if (!anyActive) {
      this.syncStaticFrame(0);
      return false;
    }

    const effDt = this.config.playing ? dtSec * this.config.speed : 0;
    this.syncStaticFrame(effDt, nowMs);
    return this.config.playing && anyActive;
  };

  private syncStaticFrame(effDt: number, nowMs = performance.now()): void {
    this.simTime += effDt;
    const patho = this.config.pathology ?? NORMAL_PATHOLOGY_MODIFIERS;

    if (this.config.circulatory) {
      this.heartPhase = (this.heartPhase + effDt * (this.config.bpm / 60)) % 1;
    }
    if (this.config.respiratory) {
      this.breathPhase = (this.breathPhase + effDt * (this.config.rpm / 60)) % 1;
    }
    if (this.config.urinary) {
      const gfrRate = patho.urinaryMode === 'ckd' ? Math.max(0.2, 1 - patho.urinarySeverity * 0.8) : 1;
      this.bladderPhase = (this.bladderPhase + effDt * 0.085 * gfrRate) % 1;
    }

    const cardiac = evaluateCardiacCycle(this.heartPhase, this.simTime, patho);
    const breath = evaluateBreathCycle(this.breathPhase, patho.inspRatio);
    const bladder = evaluateBladderCycle(this.bladderPhase);

    // 1. Update GPU Vertex & Fragment Shader physiological + pathological uniforms across all 8 systems
    const bodyProfile = this.config.bodyProfile ?? 'male';
    this.viewer.setBodyProfile(bodyProfile);
    this.viewer.setPhysiologyState({
      time: this.simTime,
      bodyProfile: BODY_PROFILE_INDEX[bodyProfile],
      circActive: this.config.circulatory,
      heartAtria: this.config.circulatory ? cardiac.atria : 0,
      heartVentricle: this.config.circulatory ? cardiac.ventricle : 0,
      respActive: this.config.respiratory,
      breathPhase: this.config.respiratory ? breath.inflation : 0,
      brainActive: this.config.nervous,
      brainMode: BRAIN_MODE_INDEX[this.config.brainMode],
      leftLungScale: patho.leftLungScale,
      rightLungScale: patho.rightLungScale,
      leftLungCollapse: patho.leftLungCollapse,
      rightLungCollapse: patho.rightLungCollapse,
      lungHyperinflation: patho.lungHyperinflation,
      ischemicSeverity: patho.ischemicSeverity,
      aorticStress: patho.aorticStress,
      neuralPathology: NEURAL_PATHOLOGY_INDEX[patho.neuralMode],
      neuralSeverity: patho.neuralSeverity,
      // Phase 4 & 5
      digestiveActive: this.config.digestive,
      digestivePathology: DIGESTIVE_PATHOLOGY_INDEX[patho.digestiveMode],
      digestiveSeverity: patho.digestiveSeverity,
      urinaryActive: this.config.urinary,
      bladderFill: this.config.urinary ? bladder.fill : 0.35,
      urinaryPathology: URINARY_PATHOLOGY_INDEX[patho.urinaryMode],
      urinarySeverity: patho.urinarySeverity,
      endocrineActive: this.config.endocrine,
      endocrineAxis: ENDOCRINE_AXIS_INDEX[this.config.endocrineAxis],
      endocrinePathology: ENDOCRINE_PATHOLOGY_INDEX[patho.endocrineMode],
      endocrineSeverity: patho.endocrineSeverity,
      lymphaticActive: this.config.lymphatic,
      lymphPathology: LYMPH_PATHOLOGY_INDEX[patho.lymphMode],
      lymphSeverity: patho.lymphSeverity,
      locomotorActive: this.config.locomotor,
      locomotorMode: LOCOMOTOR_MODE_INDEX[this.config.locomotorMode],
      locomotorPathology: LOCOMOTOR_PATHOLOGY_INDEX[patho.locomotorModePatho],
      locomotorSeverity: patho.locomotorSeverity,
    });

    // 2. Update all 8 3D scene particle & guide subsystems + profile-specific 3D organs
    const commonOpts = {
      showParticles: this.config.showParticles,
      showGuides: this.config.showVesselGuides,
      pathology: patho,
      bodyProfile,
    };

    this.circulatory.update(effDt, cardiac, this.config.bpm, {
      ...commonOpts,
      visible: this.config.circulatory,
    });
    this.respiratory.update(effDt, breath, this.config.rpm, {
      ...commonOpts,
      visible: this.config.respiratory,
    });
    this.nervous.update(effDt, this.config.brainMode, {
      ...commonOpts,
      visible: this.config.nervous,
    });
    this.digestive.update(effDt, {
      ...commonOpts,
      visible: this.config.digestive,
    });
    this.urinary.update(effDt, bladder, {
      ...commonOpts,
      visible: this.config.urinary,
    });
    this.endocrine.update(effDt, this.config.endocrineAxis, {
      ...commonOpts,
      visible: this.config.endocrine,
    });
    this.lymphatic.update(effDt, {
      ...commonOpts,
      visible: this.config.lymphatic,
    });
    this.locomotor.update(effDt, this.config.locomotorMode, {
      ...commonOpts,
      visible: this.config.locomotor,
    });
    const hasThoraxContext =
      this.isVisibleOnScene('skeletal.thoracic_skeleton') ||
      this.isVisibleOnScene('muscular') ||
      this.isVisibleOnScene('regions');
    this.bodyOrgans.update(effDt, bodyProfile, patho, this.config.endocrine, hasThoraxContext);

    // 3. Emit throttled telemetry (~20 Hz)
    if (this.telemetryListener && nowMs - this.lastTelemetryAt >= 48) {
      this.lastTelemetryAt = nowMs;
      let baseHz =
        this.config.brainMode === 'global'
          ? 10.5
          : this.config.brainMode === 'vision'
            ? 32.0
            : this.config.brainMode === 'language'
              ? 24.0
              : this.config.brainMode === 'motor'
                ? 21.0
                : 7.5;
      if (patho.neuralMode === 'epilepsy' && patho.neuralSeverity > 0.05) {
        baseHz = 14 + patho.neuralSeverity * 28;
      } else if (patho.neuralMode === 'alzheimer' && patho.neuralSeverity > 0.05) {
        baseHz = 10 - patho.neuralSeverity * 5.8;
      } else if (patho.neuralMode === 'stroke' && patho.neuralSeverity > 0.05) {
        baseHz = 10 - patho.neuralSeverity * 4.5;
      }

      const avgLung = 0.5 * (patho.leftLungScale + patho.rightLungScale);
      const volPct = Math.min(100, Math.round(patho.lungHyperinflation * 45 + breath.inflation * avgLung * 100));

      const giBase = patho.digestiveMode === 'crohns' ? 14 + patho.digestiveSeverity * 8 : 9;
      const gfrMlMin =
        patho.urinaryMode === 'ckd'
          ? Math.round(105 - patho.urinarySeverity * 88)
          : patho.urinaryMode === 'kidney-stones'
            ? Math.round(105 - patho.urinarySeverity * 38)
            : 105;
      const lymphDrainPct = patho.lymphMode === 'lymphoma' ? Math.round(100 - patho.lymphSeverity * 68) : 100;
      const emgLoadPct = Math.round(32 + 52 * Math.pow(0.5 + 0.5 * Math.sin(this.simTime * 3.5), 2));
      const skinTempC = Math.round((36.6 + (this.config.bpm - 72) * 0.012 + Math.sin(this.simTime) * 0.1) * 10) / 10;

      this.telemetryListener({
        heartPhase: cardiac.phaseLabel,
        ecgSample: this.config.circulatory ? cardiac.ecg : 0,
        breathPhase: breath.phaseLabel,
        lungVolumePct: volPct,
        brainWaveHz: Math.round((baseHz + Math.sin(this.simTime * 2.1) * 1.4) * 10) / 10,
        giMotilityCpm: Math.round(giBase),
        gfrMlMin,
        bladderFillPct: Math.round(bladder.fill * 100),
        bladderPhase: bladder.phase,
        lymphDrainPct,
        emgLoadPct,
        skinTempC,
      });
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.unsubVisibility?.();
    this.unsubVisibility = null;
    this.viewer.setAnimationHook(null);
    const fx = this.viewer.effectsGroup;
    if (fx) {
      fx.remove(
        this.circulatory.group,
        this.respiratory.group,
        this.nervous.group,
        this.digestive.group,
        this.urinary.group,
        this.endocrine.group,
        this.lymphatic.group,
        this.locomotor.group,
        this.bodyOrgans.group,
      );
    }
    this.circulatory.dispose();
    this.respiratory.dispose();
    this.nervous.dispose();
    this.digestive.dispose();
    this.urinary.dispose();
    this.endocrine.dispose();
    this.lymphatic.dispose();
    this.locomotor.dispose();
    this.bodyOrgans.dispose();
  }
}

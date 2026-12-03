export { createAtlasViewer, type CreateAtlasViewerOptions } from './create.js';
export { AtlasViewer, type AtlasViewerOptions, type OperationResult, type OperationStatus, type ResourceReport } from './viewer.js';
export { isWebGL2Available, LAYER_EFFECTS, LAYER_GHOST, LAYER_OPAQUE, type RenderStats } from './render/renderer.js';
export {
  ANIM_GROUP,
  DEFAULT_MATERIAL_COLORS,
  type AnimGroupId,
  type MaterialColors,
  type PhysiologyAnchorsUniforms,
  type PhysiologyShaderState,
} from './render/materials.js';
export { STANDARD_VIEWS, type StandardView } from './render/camera-rig.js';
export type {
  AtlasEventMap,
  AtlasEventName,
  CameraEvent,
  ChangeSource,
  ErrorEvent,
  HoverEvent,
  LangEvent,
  LoadPhase,
  ProgressEvent,
  QualityEvent,
  ReadyEvent,
  SelectEvent,
  StateChangeEvent,
  SurroundingsEvent,
  SurroundingsInfo,
  Unsubscribe,
  VisibilityEvent,
} from './events.js';
export type { AtlasCatalog, IndexedStructure } from '@authorod/svitylo-3d-anatomy-atlas/core';

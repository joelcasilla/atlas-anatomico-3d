import React, { useState } from 'react';
import {
  AlertCircle,
  Crosshair,
  Eye,
  ScanLine,
  Stethoscope,
  X,
} from 'lucide-react';
import type { PathologyEntry } from '../data/pathologies';
import { ANATOMY_SYSTEMS } from '../data/anatomySpanish';
import { PathologyDiagram } from './PathologyDiagram';

interface PathologyPanelProps {
  pathology: PathologyEntry;
  onClose: () => void;
  onFocusStructure: (id: string) => void;
  onRefocusPathology: (pathology: PathologyEntry) => void;
}

const SYSTEMS_BY_ID = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s]));

export const PathologyPanel: React.FC<PathologyPanelProps> = ({
  pathology,
  onClose,
  onFocusStructure,
  onRefocusPathology,
}) => {
  const [viewMode, setViewMode] = useState<'diseased' | 'healthy'>('diseased');
  const sysMeta = SYSTEMS_BY_ID.get(pathology.systemId);

  return (
    <aside className="atlas-inspector pathology-inspector" aria-label="Panel visual de patología">
      <div className="inspector-header">
        <div style={{ minWidth: 0 }}>
          <div className="inspector-badges">
            {sysMeta && (
              <span className="sys-pill">
                <span
                  className="system-dot"
                  style={{ width: 7, height: 7, backgroundColor: sysMeta.color }}
                />
                {sysMeta.shortEs}
              </span>
            )}
            <span className="pathology-sev-pill">{pathology.severity}</span>
            <span className="pathology-icd-pill">CIE-11: {pathology.icd11}</span>
          </div>
          <h2 className="inspector-title">{pathology.name}</h2>
          <p className="pathology-tagline">{pathology.tagline}</p>
        </div>

        <button
          type="button"
          className="btn-icon"
          onClick={onClose}
          aria-label="Cerrar panel de patología"
        >
          <X size={16} />
        </button>
      </div>

      <div className="inspector-scroll">
        {/* Interactive Sano vs Con Patología Visual Plate */}
        <div className="pathology-visual-card">
          <div className="pathology-visual-head">
            <span className="pathology-visual-label">
              <Eye size={13} />
              Cómo se ve el tejido
            </span>
            <div className="pathology-mode-switch" role="tablist" aria-label="Comparar sano vs afectado">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'healthy'}
                className={`mode-pill ${viewMode === 'healthy' ? 'active-healthy' : ''}`}
                onClick={() => setViewMode('healthy')}
              >
                Sano
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'diseased'}
                className={`mode-pill ${viewMode === 'diseased' ? 'active-sick' : ''}`}
                onClick={() => setViewMode('diseased')}
              >
                Afectado
              </button>
            </div>
          </div>

          <PathologyDiagram kind={pathology.diagramKind} mode={viewMode} />

          <div className="pathology-visual-caption">
            <strong>
              {viewMode === 'diseased'
                ? pathology.healthyVsDiseased.diseasedLabel
                : pathology.healthyVsDiseased.healthyLabel}
            </strong>
            <span>
              {viewMode === 'diseased'
                ? pathology.healthyVsDiseased.diseasedCaption
                : pathology.healthyVsDiseased.healthyCaption}
            </span>
          </div>
        </div>

        {/* 3D Affected Structures */}
        <div>
          <div className="inspector-section-label">
            Estructuras 3D afectadas (clic para enfocar)
          </div>
          <div className="organ-chips">
            {pathology.affectedStructures.map((st) => (
              <button
                key={st.id}
                type="button"
                className="organ-chip pathology-target-chip"
                onClick={() => onFocusStructure(st.id)}
              >
                <Crosshair size={11} />
                {st.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="action-tile"
            style={{ width: '100%', marginTop: 8 }}
            onClick={() => onRefocusPathology(pathology)}
          >
            <Crosshair size={14} />
            Recentrar vista 3D de la patología
          </button>
        </div>

        {/* Visual / Macroscopic changes */}
        <div className="clinical-box">
          <div>
            <div className="clinical-block-title">
              <AlertCircle size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: -1 }} />
              Signos visibles en el órgano
            </div>
            <ul className="pathology-bullets">
              {pathology.visualChanges.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="clinical-block-title">
              <ScanLine size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: -1 }} />
              Cómo se observa en imagen médica
            </div>
            <p className="clinical-block-text">{pathology.imagingAppearance}</p>
          </div>
        </div>

        {/* Key symptoms */}
        <div>
          <div className="inspector-section-label">
            <Stethoscope size={11} style={{ display: 'inline', marginRight: 5, verticalAlign: -1 }} />
            Síntomas frecuentes
          </div>
          <div className="symptom-tags">
            {pathology.symptoms.map((sym) => (
              <span key={sym} className="symptom-tag">
                {sym}
              </span>
            ))}
          </div>
        </div>

        <div className="inspector-id-footer">
          Contenido visual y clínico de referencia educativa. No sustituye evaluación ni diagnóstico médico profesional.
        </div>
      </div>
    </aside>
  );
};

import React from 'react';
import type { AtlasCatalog } from '@authorod/svitylo-3d-anatomy-atlas/core';
import {
  ChevronRight,
  Crosshair,
  EyeOff,
  Focus,
  Layers,
  Stethoscope,
  X,
} from 'lucide-react';
import { ANATOMY_SYSTEMS, resolveUiSystemId } from '../data/anatomySpanish';
import { PATHOLOGIES } from '../data/pathologies';
import { UI_STRINGS, type AppLang } from '../i18n/translations';
import {
  formatLocalizedLabel,
  getLocalizedClinicalNote,
  getLocalizedSystem,
} from '../i18n/helpers';

interface InspectorPanelProps {
  catalog: AtlasCatalog;
  lang: AppLang;
  structureId: string;
  isIsolated: boolean;
  xrayActive: boolean;
  onClose: () => void;
  onSelectStructure: (id: string) => void;
  onIsolate: (id: string) => void;
  onSurroundings: (id: string) => void;
  onHide: (id: string) => void;
  onFocus: (id: string) => void;
  onOpenSystemPathologies?: (systemId: string) => void;
}

const SYSTEMS_BY_ID = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s]));

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  catalog,
  lang,
  structureId,
  isIsolated,
  xrayActive,
  onClose,
  onSelectStructure,
  onIsolate,
  onSurroundings,
  onHide,
  onFocus,
  onOpenSystemPathologies,
}) => {
  const node = catalog.index.get(structureId);
  if (!node) return null;

  const ui = UI_STRINGS[lang];
  const enName = catalog.names.label(structureId, 'en');
  const laEntry = catalog.names.entry(structureId, 'la');
  const laName = laEntry?.name ?? null;
  const displayName = formatLocalizedLabel(structureId, lang, catalog, node.side, enName);

  const ancestors = catalog.index.ancestors(node).reverse();
  const ancestorIds = ancestors.map((a) => a.id);
  const uiSystemId = resolveUiSystemId(structureId, node.system, ancestorIds);
  const sysMeta = SYSTEMS_BY_ID.get(uiSystemId);
  const locSys = sysMeta ? getLocalizedSystem(sysMeta, lang) : null;
  const clinical = getLocalizedClinicalNote(structureId, node.system, ancestorIds, lang);

  const sideLabel =
    node.side === 'left'
      ? ui.sideLeft
      : node.side === 'right'
        ? ui.sideRight
        : null;

  const children = node.children.slice(0, 40);

  return (
    <aside className="atlas-inspector" aria-label={ui.anatomicalDesc}>
      <div className="inspector-header">
        <div style={{ minWidth: 0 }}>
          <div className="inspector-badges">
            {sysMeta && locSys && (
              <span className="sys-pill">
                <span
                  className="system-dot"
                  style={{ width: 7, height: 7, backgroundColor: sysMeta.color }}
                />
                {locSys.short}
              </span>
            )}
            {sideLabel && <span className="side-pill">{sideLabel}</span>}
          </div>
          <h2 className="inspector-title">{displayName}</h2>
          {laName && lang !== 'la' && <p className="inspector-latin">{laName}</p>}
          {enName !== displayName && lang !== 'en' && (
            <p className="inspector-en">EN: {enName}</p>
          )}
        </div>

        <button
          type="button"
          className="btn-icon"
          onClick={onClose}
          aria-label={ui.close}
        >
          <X size={16} />
        </button>
      </div>

      <div className="inspector-scroll">
        {/* Dissection actions */}
        <div className="inspector-actions-grid">
          <button
            type="button"
            className={`action-tile ${isIsolated ? 'active' : ''}`}
            onClick={() => onIsolate(structureId)}
          >
            <Focus size={14} />
            {isIsolated ? ui.exitIsolate : ui.isolate}
          </button>
          <button
            type="button"
            className={`action-tile ${xrayActive ? 'active' : ''}`}
            onClick={() => onSurroundings(structureId)}
          >
            <Layers size={14} />
            {xrayActive ? ui.exitXray : ui.xraySurroundings}
          </button>
          <button
            type="button"
            className="action-tile"
            onClick={() => onFocus(structureId)}
          >
            <Crosshair size={14} />
            {ui.focusCamera}
          </button>
          <button
            type="button"
            className="action-tile"
            onClick={() => onHide(structureId)}
          >
            <EyeOff size={14} />
            {ui.hideLayer}
          </button>
        </div>

        {/* Link to System Pathologies */}
        {onOpenSystemPathologies &&
          PATHOLOGIES.some((p) => p.systemId === uiSystemId) && (
            <button
              type="button"
              className="action-tile"
              style={{
                width: '100%',
                borderColor: 'rgba(244, 63, 94, 0.36)',
                background: 'rgba(244, 63, 94, 0.08)',
                color: '#fecdd3',
              }}
              onClick={() => onOpenSystemPathologies(uiSystemId)}
            >
              <Stethoscope size={14} />
              {ui.viewSystemPathologies(locSys?.short ?? '')}
            </button>
          )}

        {/* Hierarchy Breadcrumbs */}
        {ancestors.length > 0 && (
          <div>
            <div className="inspector-section-label">{ui.hierarchy}</div>
            <div className="breadcrumb-list">
              {ancestors.map((anc, idx) => {
                const ancLabel = formatLocalizedLabel(anc.id, lang, catalog, anc.side);
                return (
                  <React.Fragment key={anc.id}>
                    {idx > 0 && <ChevronRight size={12} color="#657489" />}
                    <button
                      type="button"
                      className="breadcrumb-btn"
                      onClick={() => onSelectStructure(anc.id)}
                    >
                      {ancLabel}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* Clinical card */}
        <div className="clinical-box">
          <div>
            <div className="clinical-block-title">{ui.anatomicalDesc}</div>
            <p className="clinical-block-text">{clinical.summary}</p>
          </div>
          <div>
            <div className="clinical-block-title">{ui.physiologicalFunc}</div>
            <p className="clinical-block-text">{clinical.function}</p>
          </div>
          <div>
            <div className="clinical-block-title">{ui.clinicalRelation}</div>
            <p className="clinical-block-text">{clinical.clinical}</p>
          </div>
        </div>

        {/* Sub-structures */}
        {children.length > 0 && (
          <div>
            <div className="inspector-section-label">
              {ui.substructures(node.children.length)}
            </div>
            <div className="children-list">
              {children.map((child) => {
                const cLabel = formatLocalizedLabel(child.id, lang, catalog, child.side);
                return (
                  <button
                    key={child.id}
                    type="button"
                    className="child-item"
                    onClick={() => onSelectStructure(child.id)}
                  >
                    <span
                      style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {cLabel}
                    </span>
                    <ChevronRight size={13} color="#657489" style={{ flexShrink: 0 }} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="inspector-id-footer">
          ID: {structureId} · {ui.meshesCount}: {catalog.index.subtreeUnits(node, 'default').length}
        </div>
      </div>
    </aside>
  );
};

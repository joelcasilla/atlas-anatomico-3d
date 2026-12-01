import React, { useState } from 'react';
import type { AtlasCatalog } from '@authorod/svitylo-3d-anatomy-atlas/core';
import { ChevronDown, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { ANATOMY_SYSTEMS, resolveUiSystemId } from '../data/anatomySpanish';
import { UI_STRINGS, type AppLang } from '../i18n/translations';
import { formatLocalizedLabel } from '../i18n/helpers';

interface AnatomyTreeProps {
  catalog: AtlasCatalog;
  lang: AppLang;
  selectedId: string | null;
  getDisplayMode: (id: string) => 'hidden' | 'opaque' | 'ghost' | 'mixed' | 'absent';
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

const SYSTEM_COLOR_MAP = new Map(ANATOMY_SYSTEMS.map((s) => [s.id, s.color]));

interface TreeNodeProps {
  id: string;
  depth: number;
  catalog: AtlasCatalog;
  lang: AppLang;
  selectedId: string | null;
  getDisplayMode: (id: string) => 'hidden' | 'opaque' | 'ghost' | 'mixed' | 'absent';
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  id,
  depth,
  catalog,
  lang,
  selectedId,
  getDisplayMode,
  onSelect,
  onToggleVisibility,
}) => {
  const node = catalog.index.get(id);
  const [expanded, setExpanded] = useState(
    depth === 0 && (id === 'nervous' || id === 'cardiovascular' || id === 'visceral'),
  );

  if (!node) return null;

  const hasChildren = node.children.length > 0;
  const enLabel = catalog.names.label(id, 'en');
  const label = formatLocalizedLabel(id, lang, catalog, node.side, enLabel);
  const mode = getDisplayMode(id);
  const isVisible = mode === 'opaque' || mode === 'ghost' || mode === 'mixed';
  const isSelected = selectedId === id;
  const uiSys = resolveUiSystemId(
    id,
    node.system,
    catalog.index.ancestors(node).map((a) => a.id),
  );
  const dotColor = SYSTEM_COLOR_MAP.get(uiSys) ?? '#94a3b8';

  return (
    <div>
      <div
        className={`tree-row ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
      >
        <button
          type="button"
          className="tree-expand"
          aria-label={expanded ? 'Collapse' : 'Expand'}
          onClick={() => hasChildren && setExpanded((e) => !e)}
          style={{ visibility: hasChildren ? 'visible' : 'hidden' }}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <button
          type="button"
          className="tree-label-btn"
          onClick={() => onSelect(id)}
          title={`${label} (${enLabel})`}
        >
          {depth <= 1 && (
            <span
              className="system-dot"
              style={{ width: 7, height: 7, backgroundColor: dotColor }}
            />
          )}
          <span className="tree-label-text">{label}</span>
          {hasChildren && <span className="tree-count">{node.children.length}</span>}
        </button>

        <button
          type="button"
          className={`sys-act-btn ${isVisible ? 'on' : ''}`}
          style={{ width: 24, height: 24 }}
          aria-label={label}
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisibility(id);
          }}
        >
          {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
        </button>
      </div>

      {hasChildren && expanded && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              id={child.id}
              depth={depth + 1}
              catalog={catalog}
              lang={lang}
              selectedId={selectedId}
              getDisplayMode={getDisplayMode}
              onSelect={onSelect}
              onToggleVisibility={onToggleVisibility}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const AnatomyTree: React.FC<AnatomyTreeProps> = ({
  catalog,
  lang,
  selectedId,
  getDisplayMode,
  onSelect,
  onToggleVisibility,
}) => {
  const roots = catalog.index.systems;
  const ui = UI_STRINGS[lang];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div className="sidebar-section-meta">
        <span>{ui.treeMeta(catalog.index.structures.length.toLocaleString())}</span>
      </div>
      {roots.map((root) => (
        <TreeNode
          key={root.id}
          id={root.id}
          depth={0}
          catalog={catalog}
          lang={lang}
          selectedId={selectedId}
          getDisplayMode={getDisplayMode}
          onSelect={onSelect}
          onToggleVisibility={onToggleVisibility}
        />
      ))}
    </div>
  );
};

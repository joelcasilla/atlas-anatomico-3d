import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { UI_STRINGS, type AppLang } from '../i18n/translations';

interface AttributionDialogProps {
  open: boolean;
  lang: AppLang;
  onClose: () => void;
}

export const AttributionDialog: React.FC<AttributionDialogProps> = ({ open, lang, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const ui = UI_STRINGS[lang];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="atlas-dialog"
      aria-label={ui.helpTitle}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-head">
          <h2 className="dialog-title">{ui.dialogTitle}</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label={ui.close}
          >
            <X size={18} />
          </button>
        </div>

        <div>
          <div className="inspector-section-label">{ui.controlsHeading}</div>
          <div className="shortcut-grid">
            <div className="shortcut-row">
              <span>{ui.ctrlRotate}</span>
              <span className="shortcut-key">{ui.ctrlRotateKey}</span>
            </div>
            <div className="shortcut-row">
              <span>{ui.ctrlPan}</span>
              <span className="shortcut-key">{ui.ctrlPanKey}</span>
            </div>
            <div className="shortcut-row">
              <span>{ui.ctrlZoom}</span>
              <span className="shortcut-key">{ui.ctrlZoomKey}</span>
            </div>
            <div className="shortcut-row">
              <span>{ui.ctrlSelect}</span>
              <span className="shortcut-key">{ui.ctrlSelectKey}</span>
            </div>
            <div className="shortcut-row">
              <span>{ui.ctrlSearch}</span>
              <span className="shortcut-key">/</span>
            </div>
            <div className="shortcut-row">
              <span>{ui.ctrlClear}</span>
              <span className="shortcut-key">Esc</span>
            </div>
          </div>
        </div>

        <div className="attribution-note">
          <strong>{ui.openSourcesHeading}</strong>
          <br />
          {ui.openSourcesBody}{' '}
          <a href="https://github.com/authorOd/3d-anatomy-atlas" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </dialog>
  );
};

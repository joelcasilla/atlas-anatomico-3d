import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface AttributionDialogProps {
  open: boolean;
  onClose: () => void;
}

export const AttributionDialog: React.FC<AttributionDialogProps> = ({ open, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);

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
      aria-label="Créditos, licencias y atajos de teclado"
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
          <h2 className="dialog-title">Atlas Anatómico Humano 3D</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Cerrar diálogo"
          >
            <X size={18} />
          </button>
        </div>

        <div>
          <div className="inspector-section-label">Controles 3D y atajos</div>
          <div className="shortcut-grid">
            <div className="shortcut-row">
              <span>Rotar cuerpo</span>
              <span className="shortcut-key">Arrastrar izq.</span>
            </div>
            <div className="shortcut-row">
              <span>Desplazar (Pan)</span>
              <span className="shortcut-key">Arrastrar der.</span>
            </div>
            <div className="shortcut-row">
              <span>Zoom</span>
              <span className="shortcut-key">Rueda / Pellizco</span>
            </div>
            <div className="shortcut-row">
              <span>Seleccionar órgano</span>
              <span className="shortcut-key">Clic izquierdo</span>
            </div>
            <div className="shortcut-row">
              <span>Buscar estructura</span>
              <span className="shortcut-key">/</span>
            </div>
            <div className="shortcut-row">
              <span>Limpiar selección</span>
              <span className="shortcut-key">Esc</span>
            </div>
          </div>
        </div>

        <div className="attribution-note">
          <strong>Fuentes abiertas y licencias:</strong>
          <br />
          Motor WebGL2 y catálogo de estructuras basados en{' '}
          <a href="https://github.com/authorOd/3d-anatomy-atlas" target="_blank" rel="noreferrer">
            Svitylo 3D Anatomy Atlas
          </a>{' '}
          (CPAL-1.0, © authorOd). Geometría 3D derivada del proyecto abierto{' '}
          <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noreferrer">
            Z-Anatomy
          </a>{' '}
          (CC BY-SA 4.0) y <strong>BodyParts3D / Anatomography</strong> (© The Database Center for
          Life Science, CC BY-SA 2.1 Japan). Uso educativo e informativo; no sustituye diagnóstico
          médico.
        </div>
      </div>
    </dialog>
  );
};

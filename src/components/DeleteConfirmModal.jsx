import { useEffect } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function DeleteConfirmModal({ medicine, onCancel, onConfirm }) {
  useEffect(() => {
    if (!medicine) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [medicine, onCancel]);

  if (!medicine) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="modal-dialog modal-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-medicine-title"
      >
        <div className="modal-header">
          <div className="delete-title-wrap">
            <span className="section-icon tone-rose" aria-hidden="true">
              <AlertTriangle size={20} />
            </span>
            <h2 id="delete-medicine-title">Delete Medicine?</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            <X size={22} />
          </button>
        </div>

        <div className="modal-body">
          <p>
            Are you sure you want to delete{' '}
            <strong>{medicine.name}</strong>?
          </p>
          <p className="delete-note">
            This will remove the medicine, all of its scheduled reminders, and
            its saved dose-history entries from this browser. This action cannot
            be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(medicine)}
          >
            <Trash2 size={16} aria-hidden="true" />
            <span>Delete Medicine</span>
          </button>
        </div>
      </div>
    </div>
  );
}

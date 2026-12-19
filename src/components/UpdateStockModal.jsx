import { useEffect, useState } from 'react';
import { Package, RefreshCw, X } from 'lucide-react';

export default function UpdateStockModal({ medicine, onClose, onSave }) {
  const [stock, setStock] = useState('0');
  const [threshold, setThreshold] = useState('5');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!medicine) return;
    setStock(String(medicine.stock));
    setThreshold(String(medicine.lowStockThreshold));
    setError('');
  }, [medicine]);

  useEffect(() => {
    if (!medicine) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [medicine, onClose]);

  if (!medicine) return null;

  const adjustStock = (delta) => {
    const current = Number(stock);
    const base = Number.isFinite(current) ? Math.floor(current) : 0;
    const next = Math.min(10000, Math.max(0, base + delta));
    setStock(String(next));
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const stockNum = Number(String(stock).trim());
    const thresholdNum = Number(String(threshold).trim());

    if (
      String(stock).trim() === '' ||
      !Number.isInteger(stockNum) ||
      stockNum < 0 ||
      stockNum > 10000
    ) {
      setError('Please enter a whole number between 0 and 10,000 for stock.');
      return;
    }

    if (
      String(threshold).trim() === '' ||
      !Number.isInteger(thresholdNum) ||
      thresholdNum < 0 ||
      thresholdNum > 1000
    ) {
      setError(
        'Please enter a whole number between 0 and 1,000 for the alert threshold.'
      );
      return;
    }

    onSave(medicine.id, stockNum, thresholdNum);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog modal-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-stock-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="update-stock-title">Update Stock</h2>
            <p className="modal-subtitle">{medicine.name}</p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close update stock dialog"
          >
            <X size={22} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="stock-current-banner">
            <Package size={20} aria-hidden="true" />
            <span>
              Current remaining stock: <strong>{medicine.stock}</strong>
            </span>
          </div>

          <div className="form-field">
            <label htmlFor="stock-qty">New Stock Quantity</label>
            <input
              id="stock-qty"
              type="number"
              min="0"
              max="10000"
              step="1"
              value={stock}
              onChange={(e) => {
                setStock(e.target.value);
                setError('');
              }}
              autoFocus
            />
          </div>

          <div className="quick-adjust-row" aria-label="Quick stock adjustments">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => adjustStock(-1)}
            >
              -1
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => adjustStock(10)}
            >
              +10
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => adjustStock(30)}
            >
              +30
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => adjustStock(60)}
            >
              +60
            </button>
          </div>

          <div className="form-field">
            <label htmlFor="stock-threshold">Low-Stock Alert At</label>
            <input
              id="stock-threshold"
              type="number"
              min="0"
              max="1000"
              step="1"
              value={threshold}
              onChange={(e) => {
                setThreshold(e.target.value);
                setError('');
              }}
            />
          </div>

          {error && <p className="field-error">{error}</p>}

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <RefreshCw size={16} aria-hidden="true" />
              <span>Save Stock</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

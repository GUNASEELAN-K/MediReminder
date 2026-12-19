import { useEffect, useState } from 'react';
import { Moon, Plus, Sun, Sunset, X } from 'lucide-react';
import {
  addDays,
  getLocalDateString,
  isValidTime,
  parseLocalDate,
  PERIOD_OPTIONS,
} from '../utils/dateUtils';

const PERIOD_ICONS = {
  morning: Sun,
  afternoon: Sunset,
  evening: Moon,
};

function createInitialState() {
  const today = getLocalDateString();
  return {
    name: '',
    dosage: '',
    startDate: today,
    endDate: addDays(today, 30),
    stock: '30',
    lowStockThreshold: '5',
    slots: {
      morning: { enabled: true, time: '08:00' },
      afternoon: { enabled: false, time: '13:00' },
      evening: { enabled: false, time: '20:00' },
    },
  };
}

export default function MedicineFormModal({ isOpen, onClose, onSave }) {
  const [form, setForm] = useState(createInitialState);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setForm(createInitialState());
    setErrors({});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const togglePeriod = (periodId) => {
    setForm((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [periodId]: {
          ...prev.slots[periodId],
          enabled: !prev.slots[periodId].enabled,
        },
      },
    }));
    if (errors.reminders) {
      setErrors((prev) => ({ ...prev, reminders: '' }));
    }
  };

  const updateSlotTime = (periodId, value) => {
    setForm((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [periodId]: {
          ...prev.slots[periodId],
          time: value,
        },
      },
    }));
    if (errors.reminders) {
      setErrors((prev) => ({ ...prev, reminders: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const trimmedDosage = form.dosage.trim();

    if (!trimmedName) {
      nextErrors.name = 'Please enter the medicine name.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Medicine name must be at least 2 characters.';
    } else if (trimmedName.length > 80) {
      nextErrors.name = 'Medicine name must be 80 characters or fewer.';
    }

    if (!trimmedDosage) {
      nextErrors.dosage =
        'Please enter the dosage instructions provided by your doctor or label.';
    } else if (trimmedDosage.length > 140) {
      nextErrors.dosage = 'Dosage instructions must be 140 characters or fewer.';
    }

    const validStart = parseLocalDate(form.startDate);
    const validEnd = parseLocalDate(form.endDate);

    if (!validStart) {
      nextErrors.startDate = 'Please choose a valid start date.';
    }
    if (!validEnd) {
      nextErrors.endDate = 'Please choose a valid end date.';
    } else if (validStart && form.endDate < form.startDate) {
      nextErrors.endDate = 'End date cannot be earlier than the start date.';
    }

    const selectedReminders = PERIOD_OPTIONS.filter(
      (p) => form.slots[p.id].enabled
    ).map((p) => ({
      period: p.id,
      time: form.slots[p.id].time,
    }));

    if (selectedReminders.length === 0) {
      nextErrors.reminders =
        'Please select at least one reminder time (Morning, Afternoon, or Evening).';
    } else if (selectedReminders.some((r) => !isValidTime(r.time))) {
      nextErrors.reminders = 'Please enter a valid time for each selected slot.';
    } else {
      const seenTimes = new Set();
      for (const reminder of selectedReminders) {
        if (seenTimes.has(reminder.time)) {
          nextErrors.reminders =
            'Each selected reminder slot must have a different time.';
          break;
        }
        seenTimes.add(reminder.time);
      }
    }

    const stockStr = String(form.stock).trim();
    const stockNum = Number(stockStr);
    if (
      stockStr === '' ||
      !Number.isInteger(stockNum) ||
      stockNum < 0 ||
      stockNum > 10000
    ) {
      nextErrors.stock =
        'Please enter a whole number between 0 and 10,000 for stock.';
    }

    const thresholdStr = String(form.lowStockThreshold).trim();
    const thresholdNum = Number(thresholdStr);
    if (
      thresholdStr === '' ||
      !Number.isInteger(thresholdNum) ||
      thresholdNum < 0 ||
      thresholdNum > 1000
    ) {
      nextErrors.lowStockThreshold =
        'Please enter a whole number between 0 and 1,000.';
    }

    return {
      isValid: Object.keys(nextErrors).length === 0,
      nextErrors,
      selectedReminders,
    };
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { isValid, nextErrors, selectedReminders } = validate();
    if (!isValid) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      reminders: selectedReminders.sort((a, b) => a.time.localeCompare(b.time)),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold),
    });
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
        className="modal-dialog modal-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-medicine-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="add-medicine-title">Add Medicine</h2>
            <p className="modal-subtitle">
              Enter details exactly as listed on your prescription or bottle.
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close add medicine form"
          >
            <X size={22} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-span-2">
              <label htmlFor="med-name">
                Medicine Name <span className="req">*</span>
              </label>
              <input
                id="med-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Example: Morning Vitamin D"
                autoFocus
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field form-span-2">
              <label htmlFor="med-dosage">
                Dosage Instructions <span className="req">*</span>
              </label>
              <input
                id="med-dosage"
                type="text"
                value={form.dosage}
                onChange={(e) => updateField('dosage', e.target.value)}
                placeholder="Example: 1 tablet after breakfast with water"
                aria-invalid={Boolean(errors.dosage)}
              />
              <span className="field-help">
                MediReminder stores your own instructions and does not recommend
                or calculate dosages.
              </span>
              {errors.dosage && (
                <span className="field-error">{errors.dosage}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="med-start">
                Start Date <span className="req">*</span>
              </label>
              <input
                id="med-start"
                type="date"
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                aria-invalid={Boolean(errors.startDate)}
              />
              {errors.startDate && (
                <span className="field-error">{errors.startDate}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="med-end">
                End Date <span className="req">*</span>
              </label>
              <input
                id="med-end"
                type="date"
                value={form.endDate}
                min={form.startDate || undefined}
                onChange={(e) => updateField('endDate', e.target.value)}
                aria-invalid={Boolean(errors.endDate)}
              />
              {errors.endDate && (
                <span className="field-error">{errors.endDate}</span>
              )}
            </div>

            <fieldset className="form-fieldset form-span-2">
              <legend>
                Reminder Times <span className="req">*</span>
              </legend>
              <p className="field-help">
                Choose one or more times of day and adjust each clock time.
              </p>

              <div className="slots-grid">
                {PERIOD_OPTIONS.map((period) => {
                  const Icon = PERIOD_ICONS[period.id];
                  const slot = form.slots[period.id];
                  return (
                    <div
                      key={period.id}
                      className={`slot-card ${slot.enabled ? 'is-enabled' : ''}`}
                    >
                      <label className="slot-toggle">
                        <input
                          type="checkbox"
                          checked={slot.enabled}
                          onChange={() => togglePeriod(period.id)}
                        />
                        <Icon size={18} aria-hidden="true" />
                        <span>{period.label}</span>
                      </label>
                      <div className="slot-time-wrap">
                        <label
                          htmlFor={`time-${period.id}`}
                          className="sr-only"
                        >
                          {period.label} reminder time
                        </label>
                        <input
                          id={`time-${period.id}`}
                          type="time"
                          value={slot.time}
                          disabled={!slot.enabled}
                          onChange={(e) =>
                            updateSlotTime(period.id, e.target.value)
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {errors.reminders && (
                <span className="field-error">{errors.reminders}</span>
              )}
            </fieldset>

            <div className="form-field">
              <label htmlFor="med-stock">
                Remaining Stock Quantity <span className="req">*</span>
              </label>
              <input
                id="med-stock"
                type="number"
                min="0"
                max="10000"
                step="1"
                value={form.stock}
                onChange={(e) => updateField('stock', e.target.value)}
                aria-invalid={Boolean(errors.stock)}
              />
              {errors.stock && (
                <span className="field-error">{errors.stock}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="med-threshold">
                Low-Stock Alert Threshold <span className="req">*</span>
              </label>
              <input
                id="med-threshold"
                type="number"
                min="0"
                max="1000"
                step="1"
                value={form.lowStockThreshold}
                onChange={(e) =>
                  updateField('lowStockThreshold', e.target.value)
                }
                aria-invalid={Boolean(errors.lowStockThreshold)}
              />
              <span className="field-help">
                Show a warning when stock reaches this number or lower.
              </span>
              {errors.lowStockThreshold && (
                <span className="field-error">{errors.lowStockThreshold}</span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Plus size={18} aria-hidden="true" />
              <span>Save Medicine</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

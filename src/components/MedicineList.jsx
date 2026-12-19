import {
  AlertTriangle,
  CalendarRange,
  Package,
  Pill,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  formatShortDate,
  formatTime12Hour,
  getScheduleDateStatus,
  PERIOD_LABELS,
} from '../utils/dateUtils';

export default function MedicineList({
  medicines,
  todayDate,
  onOpenAddModal,
  onUpdateStock,
  onRequestDelete,
}) {
  return (
    <section
      id="medicines"
      className="card section-anchor"
      aria-label="Medicine list"
    >
      <div className="card-header">
        <div className="card-title-group">
          <span className="section-icon tone-blue" aria-hidden="true">
            <Pill size={20} />
          </span>
          <div>
            <h2 className="card-title">Medicine List</h2>
            <p className="card-subtitle">
              Saved medicines, schedules, and remaining stock
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onOpenAddModal}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add Medicine</span>
        </button>
      </div>

      {medicines.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <Pill size={32} />
          </div>
          <h3>No medicines added yet</h3>
          <p>
            Use <strong>Add Medicine</strong> to save a medicine name, dosage
            instructions, dates, reminder times, and stock quantity.
          </p>
        </div>
      ) : (
        <div className="medicine-list">
          {medicines.map((med) => {
            const isOut = med.stock === 0;
            const isLow = med.stock > 0 && med.stock <= med.lowStockThreshold;
            const rangeStatus = getScheduleDateStatus(
              todayDate,
              med.startDate,
              med.endDate
            );

            return (
              <article
                key={med.id}
                className={`medicine-card ${
                  isOut ? 'stock-out' : isLow ? 'stock-low' : ''
                }`}
              >
                <div className="medicine-card-header">
                  <div>
                    <h3 className="medicine-name">{med.name}</h3>
                    <p className="medicine-dosage">{med.dosage}</p>
                  </div>
                  <div className="medicine-badges">
                    {rangeStatus === 'upcoming' && (
                      <span className="status-pill pill-blue">Starts Soon</span>
                    )}
                    {rangeStatus === 'completed' && (
                      <span className="status-pill pill-neutral">
                        Course Ended
                      </span>
                    )}
                    <span
                      className={`status-pill ${
                        isOut
                          ? 'pill-missed'
                          : isLow
                          ? 'pill-warn'
                          : 'pill-taken'
                      }`}
                    >
                      <Package size={14} aria-hidden="true" />
                      {isOut
                        ? 'Out of Stock'
                        : isLow
                        ? `Low Stock: ${med.stock}`
                        : `Stock: ${med.stock}`}
                    </span>
                  </div>
                </div>

                <div className="medicine-meta-row">
                  <span className="meta-item">
                    <CalendarRange size={15} aria-hidden="true" />
                    <span>
                      {formatShortDate(med.startDate)} –{' '}
                      {formatShortDate(med.endDate)}
                    </span>
                  </span>
                  {(isOut || isLow) && (
                    <span className="meta-warn">
                      <AlertTriangle size={15} aria-hidden="true" />
                      <span>
                        {isOut
                          ? 'Refill needed'
                          : `Low stock alert at ${med.lowStockThreshold}`}
                      </span>
                    </span>
                  )}
                </div>

                <div className="reminder-chips" aria-label="Reminder times">
                  {med.reminders.map((r) => (
                    <span
                      key={`${r.period}-${r.time}`}
                      className={`reminder-chip period-${r.period}`}
                    >
                      {PERIOD_LABELS[r.period]} · {formatTime12Hour(r.time)}
                    </span>
                  ))}
                </div>

                <div className="medicine-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onUpdateStock(med)}
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>Update Stock</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => onRequestDelete(med)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

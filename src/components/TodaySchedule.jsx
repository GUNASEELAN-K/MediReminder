import {
  Calendar,
  Check,
  Clock,
  Moon,
  Plus,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatRecordedTime,
  formatTime12Hour,
  PERIOD_LABELS,
} from '../utils/dateUtils';

const PERIOD_ICONS = {
  morning: Sun,
  afternoon: Sunset,
  evening: Moon,
};

export default function TodaySchedule({
  todayDate,
  scheduleItems,
  onMarkDose,
  onOpenAddModal,
  onLoadSampleData,
  hasAnyMedicines,
}) {
  return (
    <section id="schedule" className="card section-anchor" aria-label="Today's medicine schedule">
      <div className="card-header">
        <div className="card-title-group">
          <span className="section-icon tone-green" aria-hidden="true">
            <Calendar size={20} />
          </span>
          <div>
            <h2 className="card-title">Today&apos;s Schedule</h2>
            <p className="card-subtitle">{formatDisplayDate(todayDate)}</p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onOpenAddModal}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add Medicine</span>
        </button>
      </div>

      {scheduleItems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <Clock size={32} />
          </div>
          <h3>
            {hasAnyMedicines
              ? 'No doses scheduled for today'
              : 'Your schedule is empty'}
          </h3>
          <p>
            {hasAnyMedicines
              ? 'Your saved medicines do not include today in their start and end dates.'
              : 'Add your first medicine to see morning, afternoon, and evening reminders right here.'}
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onOpenAddModal}
            >
              <Plus size={18} aria-hidden="true" />
              <span>Add Medicine</span>
            </button>
            {!hasAnyMedicines && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={onLoadSampleData}
              >
                Load Example Data
              </button>
            )}
          </div>
        </div>
      ) : (
        <ul className="schedule-list">
          {scheduleItems.map((item) => {
            const PeriodIcon = PERIOD_ICONS[item.period] || Clock;
            const isTaken = item.status === 'taken';
            const isMissed = item.status === 'missed';

            return (
              <li
                key={item.doseKey}
                className={`schedule-item status-${item.status}`}
              >
                <div className="schedule-time-block">
                  <span className={`period-badge period-${item.period}`}>
                    <PeriodIcon size={15} aria-hidden="true" />
                    <span>{PERIOD_LABELS[item.period]}</span>
                  </span>
                  <span className="schedule-time">
                    {formatTime12Hour(item.time)}
                  </span>
                </div>

                <div className="schedule-details">
                  <div className="schedule-name-row">
                    <h3 className="schedule-med-name">{item.medicineName}</h3>
                    <span className={`status-pill pill-${item.status}`}>
                      {isTaken
                        ? 'Taken'
                        : isMissed
                        ? 'Missed'
                        : 'Pending'}
                    </span>
                  </div>
                  <p className="schedule-dosage">{item.dosage}</p>
                  <p className="schedule-meta">
                    <span>Stock: {item.stock}</span>
                    {item.recordedAt && (
                      <span>
                        {' '}
                        · Recorded at {formatRecordedTime(item.recordedAt)}
                      </span>
                    )}
                  </p>
                </div>

                <div className="schedule-actions">
                  <button
                    type="button"
                    className={`btn btn-taken ${isTaken ? 'is-selected' : ''}`}
                    onClick={() => onMarkDose(item, 'taken')}
                    aria-pressed={isTaken}
                  >
                    <Check size={18} strokeWidth={2.4} aria-hidden="true" />
                    <span>{isTaken ? 'Taken' : 'Mark Taken'}</span>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-missed ${isMissed ? 'is-selected' : ''}`}
                    onClick={() => onMarkDose(item, 'missed')}
                    aria-pressed={isMissed}
                  >
                    <X size={18} strokeWidth={2.4} aria-hidden="true" />
                    <span>{isMissed ? 'Missed' : 'Mark Missed'}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

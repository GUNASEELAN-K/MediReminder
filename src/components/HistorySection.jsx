import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Filter,
  XCircle,
} from 'lucide-react';
import {
  formatRecordedTime,
  formatTime12Hour,
  getFriendlyDateHeading,
  PERIOD_LABELS,
} from '../utils/dateUtils';

export default function HistorySection({ history }) {
  const [selectedDate, setSelectedDate] = useState('all');

  const availableDates = useMemo(() => {
    const unique = new Set(history.map((item) => item.date));
    return Array.from(unique).sort((a, b) => b.localeCompare(a));
  }, [history]);

  const effectiveFilter =
    selectedDate !== 'all' && availableDates.includes(selectedDate)
      ? selectedDate
      : 'all';

  const groupedHistory = useMemo(() => {
    const filtered =
      effectiveFilter === 'all'
        ? history
        : history.filter((item) => item.date === effectiveFilter);

    const groups = new Map();
    for (const entry of filtered) {
      if (!groups.has(entry.date)) {
        groups.set(entry.date, []);
      }
      groups.get(entry.date).push(entry);
    }

    return Array.from(groups.entries())
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
      .map(([date, entries]) => ({
        date,
        entries: [...entries].sort((a, b) => a.time.localeCompare(b.time)),
        takenCount: entries.filter((e) => e.status === 'taken').length,
        missedCount: entries.filter((e) => e.status === 'missed').length,
      }));
  }, [history, effectiveFilter]);

  return (
    <section
      id="history"
      className="card section-anchor"
      aria-label="Daily medicine-taking history"
    >
      <div className="card-header">
        <div className="card-title-group">
          <span className="section-icon tone-teal" aria-hidden="true">
            <ClipboardList size={20} />
          </span>
          <div>
            <h2 className="card-title">Daily Medicine History</h2>
            <p className="card-subtitle">
              Record of every taken and missed dose (duplicates prevented automatically)
            </p>
          </div>
        </div>

        {availableDates.length > 0 && (
          <div className="history-filter">
            <Filter size={16} aria-hidden="true" />
            <label htmlFor="history-date-filter" className="sr-only">
              Filter history by date
            </label>
            <select
              id="history-date-filter"
              value={effectiveFilter}
              onChange={(e) => setSelectedDate(e.target.value)}
            >
              <option value="all">All Recorded Days</option>
              {availableDates.map((date) => (
                <option key={date} value={date}>
                  {getFriendlyDateHeading(date)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {groupedHistory.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <ClipboardList size={32} />
          </div>
          <h3>No history recorded yet</h3>
          <p>
            When you mark a dose as <strong>Taken</strong> or{' '}
            <strong>Missed</strong> in Today&apos;s Schedule, it will appear
            here grouped by day.
          </p>
        </div>
      ) : (
        <div className="history-groups">
          {groupedHistory.map((group) => (
            <div key={group.date} className="history-day-group">
              <div className="history-day-header">
                <h3>{getFriendlyDateHeading(group.date)}</h3>
                <div className="history-day-stats">
                  <span className="status-pill pill-taken">
                    {group.takenCount} Taken
                  </span>
                  <span className="status-pill pill-missed">
                    {group.missedCount} Missed
                  </span>
                </div>
              </div>

              <div className="history-table-wrap">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th scope="col">Time</th>
                      <th scope="col">Medicine</th>
                      <th scope="col">Dosage Instructions</th>
                      <th scope="col">Status</th>
                      <th scope="col">Recorded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.entries.map((entry) => {
                      const isTaken = entry.status === 'taken';
                      return (
                        <tr key={entry.doseKey}>
                          <td data-label="Time" className="cell-time">
                            <strong>{formatTime12Hour(entry.time)}</strong>
                            <span className="cell-sub">
                              {PERIOD_LABELS[entry.period]}
                            </span>
                          </td>
                          <td data-label="Medicine" className="cell-med">
                            {entry.medicineName}
                          </td>
                          <td data-label="Dosage Instructions">
                            {entry.dosage}
                          </td>
                          <td data-label="Status">
                            <span
                              className={`status-pill ${
                                isTaken ? 'pill-taken' : 'pill-missed'
                              }`}
                            >
                              {isTaken ? (
                                <CheckCircle2 size={14} aria-hidden="true" />
                              ) : (
                                <XCircle size={14} aria-hidden="true" />
                              )}
                              <span>{isTaken ? 'Taken' : 'Missed'}</span>
                            </span>
                          </td>
                          <td data-label="Recorded" className="cell-sub-only">
                            {formatRecordedTime(entry.recordedAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

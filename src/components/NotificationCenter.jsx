import {
  AlertTriangle,
  Bell,
  BellRing,
  Clock,
  Package,
  RefreshCw,
} from 'lucide-react';
import {
  formatTime12Hour,
  getTimeUntilLabel,
  PERIOD_LABELS,
} from '../utils/dateUtils';

export default function NotificationCenter({
  upcomingReminders,
  lowStockMedicines,
  notificationPermission,
  now,
  onEnableNotifications,
  onUpdateStock,
}) {
  return (
    <section className="card notification-panel" aria-label="Notifications and alerts">
      <div className="card-header">
        <div className="card-title-group">
          <span className="section-icon tone-blue" aria-hidden="true">
            <BellRing size={20} />
          </span>
          <div>
            <h2 className="card-title">Reminders & Alerts</h2>
            <p className="card-subtitle">
              Upcoming doses for today and low-stock warnings
            </p>
          </div>
        </div>

        {notificationPermission !== 'granted' && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onEnableNotifications}
          >
            <Bell size={16} aria-hidden="true" />
            <span>
              {notificationPermission === 'denied'
                ? 'Blocked — View Help'
                : 'Enable Browser Alerts'}
            </span>
          </button>
        )}
      </div>

      <div className="notification-grid">
        <div className="notif-column">
          <h3 className="notif-heading">
            <Clock size={17} aria-hidden="true" />
            <span>Upcoming Reminders</span>
            <span className="count-pill">{upcomingReminders.length}</span>
          </h3>

          {upcomingReminders.length === 0 ? (
            <div className="mini-empty">
              <p>No upcoming pending doses left for today.</p>
            </div>
          ) : (
            <ul className="notif-list">
              {upcomingReminders.slice(0, 5).map((item) => {
                const timeLabel = getTimeUntilLabel(item.time, now);
                const isDueNow = timeLabel === 'Due now';
                return (
                  <li
                    key={item.doseKey}
                    className={`notif-item ${isDueNow ? 'notif-item-due' : ''}`}
                  >
                    <div className="notif-item-main">
                      <strong>{item.medicineName}</strong>
                      <span className="notif-meta">
                        {formatTime12Hour(item.time)} · {PERIOD_LABELS[item.period]}
                      </span>
                    </div>
                    <span
                      className={`status-pill ${
                        isDueNow ? 'pill-due' : 'pill-blue'
                      }`}
                    >
                      {timeLabel || 'Later today'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="notif-column">
          <h3 className="notif-heading">
            <AlertTriangle size={17} aria-hidden="true" />
            <span>Low-Stock Warnings</span>
            <span
              className={`count-pill ${
                lowStockMedicines.length > 0 ? 'count-pill-warn' : ''
              }`}
            >
              {lowStockMedicines.length}
            </span>
          </h3>

          {lowStockMedicines.length === 0 ? (
            <div className="mini-empty mini-empty-good">
              <p>All saved medicines have enough stock.</p>
            </div>
          ) : (
            <ul className="notif-list">
              {lowStockMedicines.map((med) => {
                const isOut = med.stock === 0;
                return (
                  <li
                    key={med.id}
                    className={`notif-item ${
                      isOut ? 'notif-item-danger' : 'notif-item-warn'
                    }`}
                  >
                    <div className="notif-item-main">
                      <strong>{med.name}</strong>
                      <span className="notif-meta">
                        <Package size={14} aria-hidden="true" />
                        {isOut
                          ? 'Out of stock (0 remaining)'
                          : `Only ${med.stock} remaining (alert at ${med.lowStockThreshold})`}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onUpdateStock(med)}
                    >
                      <RefreshCw size={14} aria-hidden="true" />
                      <span>Update Stock</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {notificationPermission === 'default' && (
        <p className="notif-footnote">
          Tip: Turn on browser notifications so MediReminder can alert you at
          reminder times while this page is open.
        </p>
      )}
      {notificationPermission === 'denied' && (
        <p className="notif-footnote notif-footnote-warn">
          Browser notifications are currently blocked. You can allow them in your
          browser&apos;s site settings next to the address bar. In-app reminders
          will still appear here.
        </p>
      )}
    </section>
  );
}

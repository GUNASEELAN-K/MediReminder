import { Bell, BellOff, BellRing, HeartPulse, Plus } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'schedule', label: "Today's Schedule" },
  { id: 'medicines', label: 'Medicines' },
  { id: 'history', label: 'History' },
];

export default function Header({
  activeSection,
  onNavigate,
  notificationPermission,
  onEnableNotifications,
  onOpenAddModal,
}) {
  const renderNotificationButton = () => {
    if (notificationPermission === 'granted') {
      return (
        <button
          type="button"
          className="btn btn-notify btn-notify-enabled"
          onClick={onEnableNotifications}
          title="Browser reminders are enabled"
        >
          <BellRing size={18} aria-hidden="true" />
          <span>Notifications On</span>
        </button>
      );
    }

    if (notificationPermission === 'denied') {
      return (
        <button
          type="button"
          className="btn btn-notify btn-notify-denied"
          onClick={onEnableNotifications}
          title="Notifications are blocked in your browser settings"
        >
          <BellOff size={18} aria-hidden="true" />
          <span>Notifications Blocked</span>
        </button>
      );
    }

    if (notificationPermission === 'unsupported') {
      return (
        <button
          type="button"
          className="btn btn-notify btn-notify-denied"
          onClick={onEnableNotifications}
        >
          <BellOff size={18} aria-hidden="true" />
          <span>No Browser Alerts</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        className="btn btn-notify"
        onClick={onEnableNotifications}
      >
        <Bell size={18} aria-hidden="true" />
        <span>Enable Notifications</span>
      </button>
    );
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#overview"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('overview');
          }}
        >
          <span className="brand-icon" aria-hidden="true">
            <HeartPulse size={26} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-name">MediReminder</span>
            <span className="brand-tagline">Simple Daily Medicine Tracker</span>
          </span>
        </a>

        <nav className="main-nav" aria-label="Dashboard sections">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {renderNotificationButton()}
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenAddModal}
          >
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
            <span>Add Medicine</span>
          </button>
        </div>
      </div>
    </header>
  );
}

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      className={`toast-banner toast-${toast.type}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon size={20} aria-hidden="true" />
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Dismiss message"
      >
        <X size={18} />
      </button>
    </div>
  );
}

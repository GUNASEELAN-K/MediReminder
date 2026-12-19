export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  return window.Notification.permission;
}

export async function requestNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';

  try {
    const result = window.Notification.requestPermission();
    if (result && typeof result.then === 'function') {
      return await result;
    }
    return await new Promise((resolve) => {
      window.Notification.requestPermission(resolve);
    });
  } catch {
    return 'denied';
  }
}

export function sendBrowserNotification(title, body, tag) {
  if (!isNotificationSupported()) return false;
  if (window.Notification.permission !== 'granted') return false;

  try {
    new window.Notification(title, {
      body,
      tag,
      requireInteraction: false,
    });
    return true;
  } catch {
    return false;
  }
}

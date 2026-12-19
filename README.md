# MediReminder

A simple, clean, elderly-friendly medicine reminder web application built with **Vite + React** (JavaScript), **CSS**, and **Lucide React**. All data is stored locally in your browser using `localStorage` — no backend, accounts, or external APIs required.

## Features

- **Add Medicines**: Save medicine name, dosage instructions, start date, end date, stock quantity, low-stock threshold, and multiple daily reminder times (**Morning**, **Afternoon**, **Evening**).
- **Today's Schedule**: View all doses scheduled for today sorted by time, with clear **Mark Taken** and **Mark Missed** actions.
- **Reminders & Low-Stock Alerts**: See upcoming pending reminders with time-until labels, low-stock / out-of-stock warnings, and optional browser notifications via the Web Notifications API.
- **Medicine List & Stock Tracking**: View saved medicines, active date ranges, reminder times, and remaining stock. Update stock quickly (`-1`, `+10`, `+30`, `+60`, or exact quantity).
- **Daily Medicine History**: Review recorded Taken and Missed doses grouped by day, with date filtering and automatic duplicate prevention per scheduled dose.
- **Safe Deletion**: Delete a medicine and its scheduled reminders only after confirming in a clear confirmation dialog.
- **Local Persistence**: Everything persists across page refreshes in browser `localStorage`.
- **Responsive & Accessible**: Large readable text, high-contrast white/blue/green palette, generous touch targets, keyboard-friendly modals, and mobile-responsive layouts.

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in the terminal (default: `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

## Browser Notifications

Click **Enable Notifications** in the header to grant browser notification permission. While the MediReminder tab is open, it checks for due reminders and displays both browser alerts (when permitted) and in-app notifications.

## Safety & Privacy Notes

- **Local-only storage**: All data stays in your browser's `localStorage` on this device.
- **No dosage advice**: MediReminder only displays the dosage instructions you enter; it does not recommend or calculate dosages.
- **Missed doses**: Do not double or change a missed dose without checking with your doctor or pharmacist.

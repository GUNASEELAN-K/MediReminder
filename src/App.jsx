import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import NotificationCenter from './components/NotificationCenter';
import TodaySchedule from './components/TodaySchedule';
import MedicineList from './components/MedicineList';
import HistorySection from './components/HistorySection';
import MedicineFormModal from './components/MedicineFormModal';
import UpdateStockModal from './components/UpdateStockModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ToastBanner from './components/ToastBanner';
import {
  createDoseKey,
  formatTime12Hour,
  getLocalDateString,
  getLocalTimeString,
  isDateInRange,
} from './utils/dateUtils';
import {
  deduplicateHistory,
  loadHistory,
  loadMedicines,
  loadNotifiedKeys,
  saveHistory,
  saveMedicines,
  saveNotifiedKeys,
} from './utils/storage';
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendBrowserNotification,
} from './utils/notifications';
import { buildSampleData } from './utils/sampleData';
import './App.css';

function createMedicineId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `med-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [medicines, setMedicines] = useState(() => loadMedicines().data);
  const [history, setHistory] = useState(() => loadHistory().data);
  const [activeSection, setActiveSection] = useState('overview');
  const [now, setNow] = useState(() => new Date());
  const [notificationPermission, setNotificationPermission] = useState(() =>
    getNotificationPermission()
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [stockModalMedicineId, setStockModalMedicineId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const notifiedRef = useRef(loadNotifiedKeys());

  const showToast = useCallback((type, message) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5500);
  }, []);

  useEffect(() => {
    const medLoadError = loadMedicines().error;
    const histLoadError = loadHistory().error;
    if (medLoadError || histLoadError) {
      showToast('error', medLoadError || histLoadError);
    }
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [showToast]);

  // Persist medicines and history to localStorage whenever they change.
  useEffect(() => {
    const result = saveMedicines(medicines);
    if (!result.ok) showToast('error', result.error);
  }, [medicines, showToast]);

  useEffect(() => {
    const result = saveHistory(history);
    if (!result.ok) showToast('error', result.error);
  }, [history, showToast]);

  // Keep clock updated so today's date, countdowns, and reminders stay accurate.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 20000);
    return () => window.clearInterval(timer);
  }, []);

  const todayDate = getLocalDateString(now);

  const historyByDoseKey = useMemo(() => {
    const map = new Map();
    for (const entry of history) {
      map.set(entry.doseKey, entry);
    }
    return map;
  }, [history]);

  // Build today's flat, sorted schedule from active medicines.
  const todaySchedule = useMemo(() => {
    const items = [];
    for (const med of medicines) {
      if (!isDateInRange(todayDate, med.startDate, med.endDate)) continue;
      for (const reminder of med.reminders) {
        const doseKey = createDoseKey(med.id, todayDate, reminder.time);
        const entry = historyByDoseKey.get(doseKey);
        items.push({
          doseKey,
          medicineId: med.id,
          medicineName: med.name,
          dosage: med.dosage,
          date: todayDate,
          time: reminder.time,
          period: reminder.period,
          stock: med.stock,
          lowStockThreshold: med.lowStockThreshold,
          status: entry ? entry.status : 'pending',
          recordedAt: entry ? entry.recordedAt : null,
        });
      }
    }
    return items.sort((a, b) => a.time.localeCompare(b.time));
  }, [medicines, todayDate, historyByDoseKey]);

  const takenCount = useMemo(
    () => todaySchedule.filter((d) => d.status === 'taken').length,
    [todaySchedule]
  );

  const missedCount = useMemo(
    () => todaySchedule.filter((d) => d.status === 'missed').length,
    [todaySchedule]
  );

  const upcomingReminders = useMemo(() => {
    const currentTime = getLocalTimeString(now);
    return todaySchedule.filter(
      (item) => item.status === 'pending' && item.time >= currentTime
    );
  }, [todaySchedule, now]);

  const lowStockMedicines = useMemo(
    () =>
      medicines
        .filter((med) => med.stock <= med.lowStockThreshold)
        .sort((a, b) => a.stock - b.stock),
    [medicines]
  );

  const stockModalMedicine = useMemo(
    () => medicines.find((m) => m.id === stockModalMedicineId) || null,
    [medicines, stockModalMedicineId]
  );

  // Trigger due reminders once per scheduled dose per day.
  useEffect(() => {
    const currentTime = getLocalTimeString(now);
    let updated = false;

    for (const item of todaySchedule) {
      if (item.status !== 'pending') continue;
      if (item.time !== currentTime) continue;
      if (notifiedRef.current[item.doseKey]) continue;

      notifiedRef.current[item.doseKey] = true;
      updated = true;

      const title = `MediReminder: ${item.medicineName}`;
      const body = `${formatTime12Hour(item.time)} — ${item.dosage}`;
      sendBrowserNotification(title, body, item.doseKey);
      showToast('info', `Reminder due now: ${item.medicineName} (${formatTime12Hour(item.time)})`);
    }

    if (updated) {
      saveNotifiedKeys(notifiedRef.current);
    }
  }, [now, todaySchedule, showToast]);

  const handleNavigate = (sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnableNotifications = async () => {
    if (notificationPermission === 'granted') {
      showToast('success', 'Browser notifications are already enabled.');
      return;
    }

    if (notificationPermission === 'unsupported') {
      showToast(
        'info',
        'Your browser does not support Web Notifications. In-app reminders will still appear.'
      );
      return;
    }

    const permission = await requestNotificationPermission();
    setNotificationPermission(permission);

    if (permission === 'granted') {
      showToast(
        'success',
        'Browser notifications enabled. Keep this page open to receive timed alerts.'
      );
    } else if (permission === 'denied') {
      showToast(
        'error',
        'Notifications are blocked in your browser settings. In-app reminders remain active.'
      );
    } else {
      showToast('info', 'Notification permission was not changed.');
    }
  };

  const handleSaveMedicine = (formData) => {
    const newMedicine = {
      id: createMedicineId(),
      name: formData.name,
      dosage: formData.dosage,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reminders: formData.reminders,
      stock: formData.stock,
      lowStockThreshold: formData.lowStockThreshold,
      createdAt: new Date().toISOString(),
    };

    setMedicines((prev) => [newMedicine, ...prev]);
    setIsAddModalOpen(false);
    showToast('success', `${newMedicine.name} was added with ${newMedicine.reminders.length} reminder(s).`);
  };

  const handleMarkDose = (scheduleItem, nextStatus) => {
    const existing = historyByDoseKey.get(scheduleItem.doseKey);
    const previousStatus = existing ? existing.status : 'pending';

    if (previousStatus === nextStatus) {
      showToast(
        'info',
        `${scheduleItem.medicineName} (${formatTime12Hour(scheduleItem.time)}) is already marked ${nextStatus}.`
      );
      return;
    }

    const targetMedicine = medicines.find(
      (m) => m.id === scheduleItem.medicineId
    );
    const wasTaken = previousStatus === 'taken';
    const willBeTaken = nextStatus === 'taken';

    let stockNote = '';
    if (targetMedicine) {
      if (!wasTaken && willBeTaken) {
        if (targetMedicine.stock > 0) {
          const updatedStock = targetMedicine.stock - 1;
          setMedicines((prev) =>
            prev.map((m) =>
              m.id === targetMedicine.id ? { ...m, stock: updatedStock } : m
            )
          );
          if (updatedStock <= targetMedicine.lowStockThreshold) {
            stockNote = ` Stock is now ${updatedStock} (low stock).`;
          }
        } else {
          stockNote = ' Stock is at 0 — please update stock when refilled.';
        }
      } else if (wasTaken && !willBeTaken) {
        setMedicines((prev) =>
          prev.map((m) =>
            m.id === targetMedicine.id ? { ...m, stock: m.stock + 1 } : m
          )
        );
      }
    }

    const nextEntry = {
      doseKey: scheduleItem.doseKey,
      medicineId: scheduleItem.medicineId,
      medicineName: scheduleItem.medicineName,
      dosage: scheduleItem.dosage,
      date: scheduleItem.date,
      time: scheduleItem.time,
      period: scheduleItem.period,
      status: nextStatus,
      recordedAt: new Date().toISOString(),
    };

    // Strict deduplication by deterministic doseKey.
    setHistory((prev) => deduplicateHistory([...prev, nextEntry]));

    if (nextStatus === 'taken') {
      showToast(
        'success',
        `Marked ${scheduleItem.medicineName} (${formatTime12Hour(scheduleItem.time)}) as Taken.${stockNote}`
      );
    } else {
      showToast(
        'info',
        `Marked ${scheduleItem.medicineName} (${formatTime12Hour(scheduleItem.time)}) as Missed. Do not double or change a dose without asking your doctor or pharmacist.`
      );
    }
  };

  const handleUpdateStock = (medicineId, newStock, newThreshold) => {
    const target = medicines.find((m) => m.id === medicineId);
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === medicineId
          ? { ...m, stock: newStock, lowStockThreshold: newThreshold }
          : m
      )
    );
    setStockModalMedicineId(null);
    if (target) {
      showToast(
        'success',
        `Updated stock for ${target.name} to ${newStock}.`
      );
    }
  };

  const handleConfirmDelete = (medicine) => {
    setMedicines((prev) => prev.filter((m) => m.id !== medicine.id));
    setHistory((prev) => prev.filter((h) => h.medicineId !== medicine.id));

    const cleanedNotified = { ...notifiedRef.current };
    for (const key of Object.keys(cleanedNotified)) {
      if (key.startsWith(`${medicine.id}::`)) {
        delete cleanedNotified[key];
      }
    }
    notifiedRef.current = cleanedNotified;
    saveNotifiedKeys(cleanedNotified);

    setDeleteTarget(null);
    showToast(
      'success',
      `Deleted ${medicine.name} and its scheduled reminders.`
    );
  };

  const handleLoadSampleData = () => {
    const sample = buildSampleData();
    setMedicines(sample.medicines);
    setHistory(sample.history);
    showToast(
      'success',
      'Example medicines loaded. You can edit stock, mark doses, or delete them anytime.'
    );
  };

  return (
    <div className="app-shell">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        notificationPermission={notificationPermission}
        onEnableNotifications={handleEnableNotifications}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      <main className="container main-content">
        <section id="overview" className="section-anchor">
          <div className="page-intro">
            <div>
              <h1>Daily Medicine Dashboard</h1>
              <p>
                Keep track of today&apos;s reminders, dose history, and
                remaining stock in one clear view.
              </p>
            </div>
            <span className="privacy-badge">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Stored locally in this browser</span>
            </span>
          </div>

          <SummaryCards
            totalMedicines={medicines.length}
            todaysDoses={todaySchedule.length}
            takenDoses={takenCount}
            missedDoses={missedCount}
          />
        </section>

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <NotificationCenter
          upcomingReminders={upcomingReminders}
          lowStockMedicines={lowStockMedicines}
          notificationPermission={notificationPermission}
          now={now}
          onEnableNotifications={handleEnableNotifications}
          onUpdateStock={(med) => setStockModalMedicineId(med.id)}
        />

        <div className="dashboard-grid">
          <TodaySchedule
            todayDate={todayDate}
            scheduleItems={todaySchedule}
            onMarkDose={handleMarkDose}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onLoadSampleData={handleLoadSampleData}
            hasAnyMedicines={medicines.length > 0}
          />

          <MedicineList
            medicines={medicines}
            todayDate={todayDate}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onUpdateStock={(med) => setStockModalMedicineId(med.id)}
            onRequestDelete={(med) => setDeleteTarget(med)}
          />
        </div>

        <HistorySection history={history} />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            <strong>Safety Notice:</strong> MediReminder only organizes the
            schedule you enter. It does not recommend or calculate dosages. If
            you miss a dose, do not double or change it without consulting your
            doctor or pharmacist.
          </p>
          <p className="footer-sub">
            All data stays on this device using browser localStorage — no
            accounts, servers, or external APIs.
          </p>
        </div>
      </footer>

      <MedicineFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveMedicine}
      />

      <UpdateStockModal
        medicine={stockModalMedicine}
        onClose={() => setStockModalMedicineId(null)}
        onSave={handleUpdateStock}
      />

      <DeleteConfirmModal
        medicine={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

import { addDays, createDoseKey, getLocalDateString } from './dateUtils';

export function buildSampleData() {
  const today = getLocalDateString();
  const yesterday = addDays(today, -1);

  const medicines = [
    {
      id: 'sample-vit-d',
      name: 'Vitamin D3 (Example)',
      dosage: '1 tablet with morning meal',
      startDate: addDays(today, -7),
      endDate: addDays(today, 23),
      reminders: [{ period: 'morning', time: '08:00' }],
      stock: 18,
      lowStockThreshold: 5,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-bp',
      name: 'Daily Heart Tablet (Example)',
      dosage: '1 capsule with a full glass of water',
      startDate: addDays(today, -10),
      endDate: addDays(today, 20),
      reminders: [
        { period: 'morning', time: '09:00' },
        { period: 'evening', time: '20:00' },
      ],
      stock: 4,
      lowStockThreshold: 6,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-calcium',
      name: 'Calcium Supplement (Example)',
      dosage: '1 tablet after lunch',
      startDate: addDays(today, -3),
      endDate: addDays(today, 14),
      reminders: [{ period: 'afternoon', time: '13:30' }],
      stock: 12,
      lowStockThreshold: 5,
      createdAt: new Date().toISOString(),
    },
  ];

  const history = [
    {
      doseKey: createDoseKey('sample-vit-d', yesterday, '08:00'),
      medicineId: 'sample-vit-d',
      medicineName: 'Vitamin D3 (Example)',
      dosage: '1 tablet with morning meal',
      date: yesterday,
      time: '08:00',
      period: 'morning',
      status: 'taken',
      recordedAt: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
    },
    {
      doseKey: createDoseKey('sample-bp', yesterday, '09:00'),
      medicineId: 'sample-bp',
      medicineName: 'Daily Heart Tablet (Example)',
      dosage: '1 capsule with a full glass of water',
      date: yesterday,
      time: '09:00',
      period: 'morning',
      status: 'taken',
      recordedAt: new Date(Date.now() - 27 * 60 * 60 * 1000).toISOString(),
    },
    {
      doseKey: createDoseKey('sample-bp', yesterday, '20:00'),
      medicineId: 'sample-bp',
      medicineName: 'Daily Heart Tablet (Example)',
      dosage: '1 capsule with a full glass of water',
      date: yesterday,
      time: '20:00',
      period: 'evening',
      status: 'missed',
      recordedAt: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
    },
  ];

  return { medicines, history };
}

import { CalendarCheck2, CheckCircle2, Pill, XCircle } from 'lucide-react';

export default function SummaryCards({
  totalMedicines,
  todaysDoses,
  takenDoses,
  missedDoses,
}) {
  const pendingDoses = Math.max(0, todaysDoses - takenDoses - missedDoses);

  const cards = [
    {
      label: 'Total Medicines',
      value: totalMedicines,
      hint: totalMedicines === 1 ? '1 medicine saved' : `${totalMedicines} medicines saved`,
      icon: Pill,
      tone: 'blue',
    },
    {
      label: "Today's Doses",
      value: todaysDoses,
      hint:
        todaysDoses === 0
          ? 'No doses scheduled today'
          : pendingDoses === 0
          ? 'All doses recorded'
          : `${pendingDoses} still pending`,
      icon: CalendarCheck2,
      tone: 'teal',
    },
    {
      label: 'Taken Doses',
      value: takenDoses,
      hint: 'Completed today',
      icon: CheckCircle2,
      tone: 'green',
    },
    {
      label: 'Missed Doses',
      value: missedDoses,
      hint: 'Recorded missed today',
      icon: XCircle,
      tone: 'rose',
    },
  ];

  return (
    <section
      className="summary-grid"
      aria-label="Daily medicine summary"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.label} className={`summary-card tone-${card.tone}`}>
            <div className="summary-card-top">
              <span className="summary-label">{card.label}</span>
              <span className="summary-icon" aria-hidden="true">
                <Icon size={22} strokeWidth={2.2} />
              </span>
            </div>
            <div className="summary-value">{card.value}</div>
            <div className="summary-hint">{card.hint}</div>
          </article>
        );
      })}
    </section>
  );
}

import React from 'react';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function SummaryCards({ payments }) {
  const totalRevenue = payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );

  const successfulCount = payments.filter(
    (payment) => payment.status === 'Successful'
  ).length;

  const pendingCount = payments.filter(
    (payment) => payment.status === 'Pending'
  ).length;

  const failedCount = payments.filter(
    (payment) => payment.status === 'Failed'
  ).length;

  const cards = [
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      subtext: 'From completed transactions',
      accent: 'card-revenue',
    },
    {
      id: 'successful',
      label: 'Successful Payments',
      value: successfulCount,
      subtext: 'Settled & verified',
      accent: 'card-success',
    },
    {
      id: 'pending',
      label: 'Pending Payments',
      value: pendingCount,
      subtext: 'Awaiting confirmation',
      accent: 'card-pending',
    },
    {
      id: 'failed',
      label: 'Failed Payments',
      value: failedCount,
      subtext: 'Requires follow-up',
      accent: 'card-failed',
    },
  ];

  return (
    <section className="summary-grid" aria-label="Payment Summary">
      {cards.map((card) => (
        <article key={card.id} className={`summary-card ${card.accent}`}>
          <span className="summary-label">{card.label}</span>
          <strong className="summary-value">{card.value}</strong>
          <span className="summary-subtext">{card.subtext}</span>
        </article>
      ))}
    </section>
  );
}

export default SummaryCards;

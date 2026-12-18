import React, { useMemo, useState } from 'react';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import FilterBar from './components/FilterBar';
import TransactionTable from './components/TransactionTable';
import AddPaymentModal from './components/AddPaymentModal';
import { initialPayments } from './data/mockPayments';
import './App.css';

function App() {
  const [payments, setPayments] = useState(initialPayments);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStatus, setActiveStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredPayments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus =
        activeStatus === 'All' || payment.status === activeStatus;

      const matchesSearch =
        query === '' ||
        payment.customerName.toLowerCase().includes(query) ||
        payment.id.includes(searchQuery.trim());

      return matchesStatus && matchesSearch;
    });
  }, [payments, searchQuery, activeStatus]);

  const handleAddPayment = ({ customerName, email, amount, method }) => {
    const nextNumber = 1001 + payments.length;
    const today = new Date().toISOString().split('T')[0];

    const newPayment = {
      id: `TXN-${nextNumber}`,
      customerName,
      email,
      amount,
      method,
      date: today,
      status: 'Successful',
    };

    setPayments((prev) => [newPayment, ...prev]);
  };

  return (
    <div className="dashboard-shell">
      <div className="dashboard-container">
        <Header onOpenModal={() => setIsModalOpen(true)} />

        <main className="dashboard-main">
          <SummaryCards payments={payments} />

          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeStatus={activeStatus}
            onStatusChange={setActiveStatus}
          />

          <TransactionTable transactions={filteredPayments} />
        </main>
      </div>

      {isModalOpen && (
        <AddPaymentModal
          onClose={() => setIsModalOpen(false)}
          onAddPayment={handleAddPayment}
        />
      )}
    </div>
  );
}

export default App;

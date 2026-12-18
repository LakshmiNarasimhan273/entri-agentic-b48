import React from 'react';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function getStatusClass(status) {
  switch (status) {
    case 'Successful':
      return 'badge-success';
    case 'Pending':
      return 'badge-pending';
    case 'Failed':
      return 'badge-failed';
    default:
      return '';
  }
}

function TransactionTable({ transactions }) {
  return (
    <section className="table-section" aria-label="Transactions List">
      <div className="table-header-bar">
        <h2>Recent Transactions</h2>
        <span className="record-count">
          Showing {transactions.length}{' '}
          {transactions.length === 1 ? 'transaction' : 'transactions'}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions match your current search or filter criteria.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Payment Amount</th>
                <th>Payment Method</th>
                <th>Payment Date</th>
                <th>Payment Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((txn) => (
                <tr key={txn.id}>
                  <td className="txn-id">{txn.id}</td>
                  <td className="customer-name">{txn.customerName}</td>
                  <td className="customer-email">{txn.email}</td>
                  <td className="txn-amount">{formatCurrency(txn.amount)}</td>
                  <td>{txn.method}</td>
                  <td>{txn.date}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(txn.status)}`}>
                      {txn.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default TransactionTable;

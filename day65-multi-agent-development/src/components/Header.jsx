import React from 'react';

function Header({ onOpenModal }) {
  return (
    <header className="dashboard-header">
      <div className="header-brand">
        <div className="brand-logo" aria-hidden="true">
          $
        </div>
        <div>
          <h1>PayFlow Dashboard</h1>
          <p>Monitor transactions, track revenue, and manage payment records</p>
        </div>
      </div>

      <button type="button" className="btn-primary" onClick={onOpenModal}>
        + Add Payment
      </button>
    </header>
  );
}

export default Header;

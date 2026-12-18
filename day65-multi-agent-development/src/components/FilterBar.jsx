import React from 'react';
import { STATUS_FILTERS } from '../data/mockPayments';

function FilterBar({ searchQuery, onSearchChange, activeStatus, onStatusChange }) {
  return (
    <section className="filter-bar" aria-label="Search and Filter Transactions">
      <div className="search-wrapper">
        <label htmlFor="transaction-search" className="sr-only">
          Search by customer name or transaction ID
        </label>
        <input
          id="transaction-search"
          type="text"
          className="search-input"
          placeholder="Search by customer name or transaction ID..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            &times;
          </button>
        )}
      </div>

      <div className="status-tabs" role="tablist" aria-label="Filter by payment status">
        {STATUS_FILTERS.map((status) => {
          const label = status === 'All' ? 'All Transactions' : status;
          const isActive = activeStatus === status;

          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`filter-tab ${isActive ? 'active' : ''}`}
              onClick={() => onStatusChange(status)}
            >
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default FilterBar;

"use strict";

const STORAGE_KEY = "payflow_transactions_v1";
const COUNTER_STORAGE_KEY = "payflow_last_txn_number_v1";
const VALID_STATUSES = ["Successful", "Pending", "Failed"];

const DEFAULT_TRANSACTIONS = [
  {
    id: "TXN-1048",
    customerName: "Sophia Martinez",
    email: "sophia.martinez@novatech.io",
    amount: 2450.0,
    paymentMethod: "Credit Card",
    date: "2026-12-07",
    status: "Successful"
  },
  {
    id: "TXN-1047",
    customerName: "Liam Chen",
    email: "liam.chen@cloudscale.dev",
    amount: 890.5,
    paymentMethod: "Bank Transfer",
    date: "2026-12-06",
    status: "Pending"
  },
  {
    id: "TXN-1046",
    customerName: "Ava Patel",
    email: "ava.patel@brightcommerce.com",
    amount: 1340.0,
    paymentMethod: "UPI",
    date: "2026-12-06",
    status: "Successful"
  },
  {
    id: "TXN-1045",
    customerName: "Noah Williams",
    email: "noah.w@apexstudios.co",
    amount: 420.75,
    paymentMethod: "Debit Card",
    date: "2026-12-05",
    status: "Failed"
  },
  {
    id: "TXN-1044",
    customerName: "Emma Johnson",
    email: "emma.j@finbridge.org",
    amount: 3180.0,
    paymentMethod: "Credit Card",
    date: "2026-12-05",
    status: "Successful"
  },
  {
    id: "TXN-1043",
    customerName: "Oliver Brooks",
    email: "oliver.brooks@verveapp.io",
    amount: 615.0,
    paymentMethod: "PayPal",
    date: "2026-12-04",
    status: "Pending"
  },
  {
    id: "TXN-1042",
    customerName: "Mia Fernandez",
    email: "mia.fernandez@lumina.design",
    amount: 175.25,
    paymentMethod: "Debit Card",
    date: "2026-12-03",
    status: "Failed"
  },
  {
    id: "TXN-1041",
    customerName: "Ethan Kim",
    email: "ethan.kim@quantumlattice.ai",
    amount: 4920.0,
    paymentMethod: "Bank Transfer",
    date: "2026-12-02",
    status: "Successful"
  }
];

// Single source of truth for application state
let transactions = loadTransactions();
let activeView = "dashboard";
let searchQuery = "";
let statusFilter = "All";
let sortOption = "date-desc";
let selectedTransactionId = null;
let pendingDeleteId = null;
let lastFocusedElement = null;
let toastTimer = null;

// DOM References
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const openSidebarBtn = document.getElementById("openSidebarBtn");
const closeSidebarBtn = document.getElementById("closeSidebarBtn");
const navItems = document.querySelectorAll(".nav-item");
const pageTitle = document.getElementById("pageTitle");
const overviewSection = document.getElementById("overviewSection");

const totalRevenueValue = document.getElementById("totalRevenueValue");
const totalRevenueSub = document.getElementById("totalRevenueSub");
const successfulCountValue = document.getElementById("successfulCountValue");
const successfulSub = document.getElementById("successfulSub");
const pendingCountValue = document.getElementById("pendingCountValue");
const pendingSub = document.getElementById("pendingSub");
const failedCountValue = document.getElementById("failedCountValue");
const failedSub = document.getElementById("failedSub");
const totalTransactionsBadge = document.getElementById("totalTransactionsBadge");
const recentTransactionsList = document.getElementById("recentTransactionsList");

const searchInput = document.getElementById("searchInput");
const statusFilterSelect = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");
const tableResultCount = document.getElementById("tableResultCount");
const transactionsTableBody = document.getElementById("transactionsTableBody");
const emptyState = document.getElementById("emptyState");

const openAddModalBtn = document.getElementById("openAddModalBtn");
const resetDataBtn = document.getElementById("resetDataBtn");

const addTransactionForm = document.getElementById("addTransactionForm");
const customerNameInput = document.getElementById("customerNameInput");
const customerEmailInput = document.getElementById("customerEmailInput");
const amountInput = document.getElementById("amountInput");
const paymentMethodInput = document.getElementById("paymentMethodInput");
const transactionDateInput = document.getElementById("transactionDateInput");
const paymentStatusInput = document.getElementById("paymentStatusInput");

const detailsTransactionId = document.getElementById("detailsTransactionId");
const detailsAmount = document.getElementById("detailsAmount");
const detailsStatusBadge = document.getElementById("detailsStatusBadge");
const detailsCustomerName = document.getElementById("detailsCustomerName");
const detailsEmail = document.getElementById("detailsEmail");
const detailsMethod = document.getElementById("detailsMethod");
const detailsDate = document.getElementById("detailsDate");
const detailsStatusSelect = document.getElementById("detailsStatusSelect");
const saveStatusBtn = document.getElementById("saveStatusBtn");
const detailsDeleteBtn = document.getElementById("detailsDeleteBtn");

const deleteTargetId = document.getElementById("deleteTargetId");
const deleteTargetName = document.getElementById("deleteTargetName");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const toastEl = document.getElementById("toast");

// Storage Helpers
function isValidTransaction(txn) {
  return (
    txn !== null &&
    typeof txn === "object" &&
    typeof txn.id === "string" &&
    txn.id.trim() !== "" &&
    typeof txn.customerName === "string" &&
    txn.customerName.trim() !== "" &&
    typeof txn.email === "string" &&
    typeof txn.amount === "number" &&
    Number.isFinite(txn.amount) &&
    txn.amount >= 0.01 &&
    typeof txn.paymentMethod === "string" &&
    typeof txn.date === "string" &&
    VALID_STATUSES.includes(txn.status)
  );
}

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      saveTransactions(DEFAULT_TRANSACTIONS);
      return [...DEFAULT_TRANSACTIONS];
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [...DEFAULT_TRANSACTIONS];
    }
    return parsed.filter(isValidTransaction);
  } catch (error) {
    return [...DEFAULT_TRANSACTIONS];
  }
}

function saveTransactions(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    return false;
  }
}

// Formatting & Utility Helpers
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function getStatusBadgeClass(status) {
  if (status === "Successful") return "status-successful";
  if (status === "Pending") return "status-pending";
  return "status-failed";
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createTransactionId() {
  let maxNumber = 1000;
  transactions.forEach((txn) => {
    const match = /^TXN-(\d+)$/.exec(txn.id);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  });

  try {
    const storedCounter = parseInt(localStorage.getItem(COUNTER_STORAGE_KEY), 10);
    if (Number.isFinite(storedCounter) && storedCounter > maxNumber) {
      maxNumber = storedCounter;
    }
    const nextNumber = maxNumber + 1;
    localStorage.setItem(COUNTER_STORAGE_KEY, String(nextNumber));
    return `TXN-${nextNumber}`;
  } catch (error) {
    return `TXN-${maxNumber + 1}`;
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 3000);
}

// Calculations & Rendering
function calculateDashboardStats(data) {
  return data.reduce(
    (stats, txn) => {
      if (txn.status === "Successful") {
        stats.totalRevenue += txn.amount;
        stats.successfulCount += 1;
      } else if (txn.status === "Pending") {
        stats.pendingCount += 1;
        stats.pendingAmount += txn.amount;
      } else if (txn.status === "Failed") {
        stats.failedCount += 1;
        stats.failedAmount += txn.amount;
      }
      return stats;
    },
    {
      totalRevenue: 0,
      successfulCount: 0,
      pendingCount: 0,
      pendingAmount: 0,
      failedCount: 0,
      failedAmount: 0
    }
  );
}

function renderDashboardStats() {
  const stats = calculateDashboardStats(transactions);
  const totalCount = transactions.length;
  const successRate = totalCount > 0 ? Math.round((stats.successfulCount / totalCount) * 100) : 0;

  totalRevenueValue.textContent = formatCurrency(stats.totalRevenue);
  totalRevenueSub.textContent = `From ${stats.successfulCount} successful payment${stats.successfulCount === 1 ? "" : "s"}`;

  successfulCountValue.textContent = String(stats.successfulCount);
  successfulSub.textContent = `${successRate}% of total transactions`;

  pendingCountValue.textContent = String(stats.pendingCount);
  pendingSub.textContent = `${formatCurrency(stats.pendingAmount)} awaiting settlement`;

  failedCountValue.textContent = String(stats.failedCount);
  failedSub.textContent = `${formatCurrency(stats.failedAmount)} unsuccessful volume`;

  totalTransactionsBadge.textContent = `${totalCount} Total`;
}

function renderRecentTransactions() {
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (recent.length === 0) {
    recentTransactionsList.innerHTML = `<p class="panel-subtitle">No recent transactions available.</p>`;
    return;
  }

  recentTransactionsList.innerHTML = recent
    .map(
      (txn) => `
      <article class="recent-item" data-view-id="${escapeHtml(txn.id)}" tabindex="0" role="button" aria-label="View transaction ${escapeHtml(txn.id)}">
        <div class="recent-item-top">
          <span class="recent-id">${escapeHtml(txn.id)}</span>
          <span class="status-badge ${getStatusBadgeClass(txn.status)}">${escapeHtml(txn.status)}</span>
        </div>
        <div class="recent-amount">${formatCurrency(txn.amount)}</div>
        <div class="recent-customer">${escapeHtml(txn.customerName)}</div>
        <div class="recent-meta">
          <span>${escapeHtml(txn.paymentMethod)}</span>
          <span>${formatDate(txn.date)}</span>
        </div>
      </article>
    `
    )
    .join("");
}

function getFilteredAndSortedTransactions() {
  const query = searchQuery.trim().toLowerCase();

  const filtered = transactions.filter((txn) => {
    const matchesStatus = statusFilter === "All" || txn.status === statusFilter;
    const matchesQuery =
      query === "" ||
      txn.customerName.toLowerCase().includes(query) ||
      txn.id.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  return filtered.sort((a, b) => {
    if (sortOption === "amount-asc") {
      return a.amount - b.amount;
    }
    if (sortOption === "amount-desc") {
      return b.amount - a.amount;
    }
    return new Date(b.date) - new Date(a.date);
  });
}

function renderTransactionsTable() {
  const visibleTransactions = getFilteredAndSortedTransactions();
  tableResultCount.textContent = `Showing ${visibleTransactions.length} of ${transactions.length} transaction${transactions.length === 1 ? "" : "s"}`;

  if (visibleTransactions.length === 0) {
    transactionsTableBody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  transactionsTableBody.innerHTML = visibleTransactions
    .map(
      (txn) => `
      <tr>
        <td class="txn-id-cell">${escapeHtml(txn.id)}</td>
        <td class="customer-name-cell">${escapeHtml(txn.customerName)}</td>
        <td>${escapeHtml(txn.email)}</td>
        <td class="amount-cell">${formatCurrency(txn.amount)}</td>
        <td>${escapeHtml(txn.paymentMethod)}</td>
        <td>${formatDate(txn.date)}</td>
        <td>
          <span class="status-badge ${getStatusBadgeClass(txn.status)}">${escapeHtml(txn.status)}</span>
        </td>
        <td class="actions-cell">
          <div class="actions-group">
            <select
              class="inline-status-select"
              data-status-id="${escapeHtml(txn.id)}"
              aria-label="Update status for ${escapeHtml(txn.id)}"
            >
              <option value="Successful" ${txn.status === "Successful" ? "selected" : ""}>Successful</option>
              <option value="Pending" ${txn.status === "Pending" ? "selected" : ""}>Pending</option>
              <option value="Failed" ${txn.status === "Failed" ? "selected" : ""}>Failed</option>
            </select>
            <button class="action-btn" data-action="view" data-id="${escapeHtml(txn.id)}" type="button">View</button>
            <button class="action-btn action-btn-delete" data-action="delete" data-id="${escapeHtml(txn.id)}" type="button">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderApp() {
  renderDashboardStats();
  renderRecentTransactions();
  renderTransactionsTable();
}

// Transaction Mutations
function addTransaction(newTransaction) {
  transactions = [newTransaction, ...transactions];
  const saved = saveTransactions(transactions);
  renderApp();
  showToast(
    saved
      ? `Transaction ${newTransaction.id} created.`
      : `Transaction ${newTransaction.id} created (not persisted: storage unavailable).`
  );
}

function updateTransactionStatus(transactionId, newStatus) {
  const target = transactions.find((txn) => txn.id === transactionId);
  if (!target || target.status === newStatus) {
    return;
  }

  transactions = transactions.map((txn) =>
    txn.id === transactionId ? { ...txn, status: newStatus } : txn
  );
  const saved = saveTransactions(transactions);
  renderApp();
  showToast(
    saved
      ? `Updated ${transactionId} status to ${newStatus}.`
      : `Updated ${transactionId} status to ${newStatus} (not persisted: storage unavailable).`
  );
}

function deleteTransaction(transactionId) {
  transactions = transactions.filter((txn) => txn.id !== transactionId);
  const saved = saveTransactions(transactions);
  renderApp();
  showToast(
    saved
      ? `Deleted transaction ${transactionId}.`
      : `Deleted transaction ${transactionId} (not persisted: storage unavailable).`
  );
}

// Modal Controls
function getFocusableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.classList.contains("hidden"));
}

function openModal(modalId, initialFocusEl = null) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  lastFocusedElement = document.activeElement;
  modal.classList.remove("hidden");

  const targetFocus = initialFocusEl || getFocusableElements(modal)[0];
  if (targetFocus && typeof targetFocus.focus === "function") {
    targetFocus.focus();
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal || modal.classList.contains("hidden")) return;

  modal.classList.add("hidden");
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function openDetailsModal(transactionId) {
  const txn = transactions.find((item) => item.id === transactionId);
  if (!txn) return;

  selectedTransactionId = txn.id;
  detailsTransactionId.textContent = txn.id;
  detailsAmount.textContent = formatCurrency(txn.amount);
  detailsStatusBadge.textContent = txn.status;
  detailsStatusBadge.className = `status-badge ${getStatusBadgeClass(txn.status)}`;
  detailsCustomerName.textContent = txn.customerName;
  detailsEmail.textContent = txn.email;
  detailsMethod.textContent = txn.paymentMethod;
  detailsDate.textContent = formatDate(txn.date);
  detailsStatusSelect.value = txn.status;

  openModal("detailsModal");
}

function openDeleteConfirmModal(transactionId) {
  const txn = transactions.find((item) => item.id === transactionId);
  if (!txn) return;

  pendingDeleteId = txn.id;
  deleteTargetId.textContent = txn.id;
  deleteTargetName.textContent = txn.customerName;
  openModal("deleteConfirmModal");
}

// Form Validation
function clearFormErrors() {
  const errorIds = [
    "customerNameError",
    "customerEmailError",
    "amountError",
    "paymentMethodError",
    "transactionDateError",
    "paymentStatusError"
  ];
  errorIds.forEach((id) => {
    document.getElementById(id).textContent = "";
  });

  addTransactionForm.querySelectorAll(".input-invalid").forEach((el) => {
    el.classList.remove("input-invalid");
  });
}

function setFieldError(inputEl, errorId, message) {
  inputEl.classList.add("input-invalid");
  document.getElementById(errorId).textContent = message;
}

function validateTransactionForm() {
  clearFormErrors();
  let isValid = true;

  const customerName = customerNameInput.value.trim();
  const email = customerEmailInput.value.trim();
  const rawAmount = parseFloat(amountInput.value);
  const roundedAmount = Number.isFinite(rawAmount) ? Math.round(rawAmount * 100) / 100 : NaN;
  const paymentMethod = paymentMethodInput.value;
  const date = transactionDateInput.value;
  const status = paymentStatusInput.value;

  if (customerName.length < 2) {
    setFieldError(customerNameInput, "customerNameError", "Enter a valid customer name (at least 2 characters).");
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    setFieldError(customerEmailInput, "customerEmailError", "Enter a valid email address.");
    isValid = false;
  }

  if (!Number.isFinite(rawAmount) || roundedAmount < 0.01) {
    setFieldError(amountInput, "amountError", "Enter a valid amount of at least $0.01.");
    isValid = false;
  }

  if (!paymentMethod) {
    setFieldError(paymentMethodInput, "paymentMethodError", "Select a payment method.");
    isValid = false;
  }

  if (!date) {
    setFieldError(transactionDateInput, "transactionDateError", "Select a transaction date.");
    isValid = false;
  }

  if (!status) {
    setFieldError(paymentStatusInput, "paymentStatusError", "Select a payment status.");
    isValid = false;
  }

  if (!isValid) {
    return null;
  }

  return {
    id: createTransactionId(),
    customerName,
    email,
    amount: roundedAmount,
    paymentMethod,
    date,
    status
  };
}

// Navigation & Sidebar
function setActiveNavItem(clickedButton) {
  navItems.forEach((btn) => btn.classList.remove("active"));
  clickedButton.classList.add("active");
}

function closeMobileSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("open");
}

function switchView(viewName) {
  activeView = viewName;
  if (viewName === "dashboard") {
    overviewSection.classList.remove("hidden");
  } else {
    overviewSection.classList.add("hidden");
  }
  syncNavigationState();
}

function syncNavigationState() {
  if (activeView === "dashboard") {
    pageTitle.textContent = "Payment Overview";
  } else if (statusFilter === "All") {
    pageTitle.textContent = "All Transactions";
  } else {
    pageTitle.textContent = `${statusFilter} Payments`;
  }

  let targetBtn = null;
  if (activeView === "dashboard") {
    targetBtn = document.querySelector('.nav-item[data-view="dashboard"]');
  } else if (statusFilter === "All") {
    targetBtn = document.querySelector('.nav-item[data-view="transactions"]');
  } else {
    targetBtn = document.querySelector(`.nav-item[data-status-shortcut="${statusFilter}"]`);
  }

  if (targetBtn) {
    setActiveNavItem(targetBtn);
  }
}

// Event Listeners
searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderTransactionsTable();
});

statusFilterSelect.addEventListener("change", (event) => {
  statusFilter = event.target.value;
  syncNavigationState();
  renderTransactionsTable();
});

sortSelect.addEventListener("change", (event) => {
  sortOption = event.target.value;
  renderTransactionsTable();
});

openAddModalBtn.addEventListener("click", () => {
  addTransactionForm.reset();
  clearFormErrors();
  transactionDateInput.value = getLocalDateString();
  openModal("addTransactionModal", customerNameInput);
});

addTransactionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const validated = validateTransactionForm();
  if (!validated) return;

  addTransaction(validated);
  closeModal("addTransactionModal");
});

transactionsTableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === "view") {
    openDetailsModal(id);
  } else if (action === "delete") {
    openDeleteConfirmModal(id);
  }
});

transactionsTableBody.addEventListener("change", (event) => {
  const select = event.target.closest("select[data-status-id]");
  if (!select) return;

  updateTransactionStatus(select.dataset.statusId, select.value);
});

recentTransactionsList.addEventListener("click", (event) => {
  const card = event.target.closest("[data-view-id]");
  if (!card) return;
  openDetailsModal(card.dataset.viewId);
});

recentTransactionsList.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest("[data-view-id]");
  if (!card) return;
  event.preventDefault();
  openDetailsModal(card.dataset.viewId);
});

saveStatusBtn.addEventListener("click", () => {
  if (!selectedTransactionId) return;
  const newStatus = detailsStatusSelect.value;
  updateTransactionStatus(selectedTransactionId, newStatus);
  openDetailsModal(selectedTransactionId);
});

detailsDeleteBtn.addEventListener("click", () => {
  if (!selectedTransactionId) return;
  const targetId = selectedTransactionId;
  closeModal("detailsModal");
  openDeleteConfirmModal(targetId);
});

confirmDeleteBtn.addEventListener("click", () => {
  if (!pendingDeleteId) return;
  deleteTransaction(pendingDeleteId);
  pendingDeleteId = null;
  closeModal("deleteConfirmModal");
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    closeModal(btn.dataset.closeModal);
  });
});

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeModal(overlay.id);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal("addTransactionModal");
    closeModal("detailsModal");
    closeModal("deleteConfirmModal");
    closeMobileSidebar();
    return;
  }

  if (event.key === "Tab") {
    const openOverlay = document.querySelector(".modal-overlay:not(.hidden)");
    if (!openOverlay) return;
    const focusable = getFocusableElements(openOverlay);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;
    const statusShortcut = btn.dataset.statusShortcut;

    if (view) {
      statusFilter = "All";
      statusFilterSelect.value = "All";
      switchView(view);
      renderTransactionsTable();
    } else if (statusShortcut) {
      statusFilter = statusShortcut;
      statusFilterSelect.value = statusShortcut;
      switchView("transactions");
      renderTransactionsTable();
    }

    closeMobileSidebar();
  });
});

openSidebarBtn.addEventListener("click", () => {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.add("open");
});

closeSidebarBtn.addEventListener("click", closeMobileSidebar);
sidebarBackdrop.addEventListener("click", closeMobileSidebar);

resetDataBtn.addEventListener("click", () => {
  transactions = [...DEFAULT_TRANSACTIONS];
  const saved = saveTransactions(transactions);
  searchQuery = "";
  searchInput.value = "";
  statusFilter = "All";
  statusFilterSelect.value = "All";
  sortOption = "date-desc";
  sortSelect.value = "date-desc";
  syncNavigationState();
  renderApp();
  showToast(
    saved
      ? "Sample transaction data restored."
      : "Sample transaction data restored (not persisted: storage unavailable)."
  );
  closeMobileSidebar();
});

// Initial Render
renderApp();

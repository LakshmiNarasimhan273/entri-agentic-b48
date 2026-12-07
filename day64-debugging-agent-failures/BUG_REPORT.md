# Bug Investigation Report — PayFlow Payment Management Dashboard

**Investigation Date:** 2026-12-07  
**Investigator Role:** Senior Software QA Engineer & Bug Investigator  
**Inspected Files:**
- `index.html` (426 lines)
- `styles.css` (1054 lines)
- `app.js` (706 lines)

> **Testing Environment Note:** Live browser execution via Chrome DevTools MCP was unavailable during this investigation (`DevToolsActivePort` was not active). All findings below are grounded in full static inspection of `index.html`, `styles.css`, and `app.js`, supplemented by Node.js verification for numeric parsing and rounding edge cases.

---

## Part 1: Confirmed Bugs

### BUG-001: Sub-Cent Positive Amounts Bypass Validation and Are Stored as `$0.00`

- **Bug ID:** BUG-001
- **Bug Title:** Sub-cent positive amounts (e.g., `0.001`) pass form validation and round to `0` (`$0.00`)
- **Affected Feature:** New Transaction Creation / Input Validation
- **Severity:** High
- **Description:**  
  When creating a new transaction, `validateTransactionForm()` validates that `amount` is greater than `0` before rounding. Values strictly between `0` and `0.005` (such as `0.001` or `0.004`) pass validation, and are then rounded to two decimal places (`0`), resulting in a `$0.00` transaction being saved and rendered.
- **Expected Behaviour:**  
  Any amount that rounds to less than `$0.01` (or has more than two decimal places below `0.01`) should be rejected with a validation error (e.g., `"Enter an amount of at least $0.01."`).
- **Actual Behaviour:**  
  `amount = 0.001` passes `amount <= 0` (`false`), and `Math.round(0.001 * 100) / 100` evaluates to `0`, creating a transaction with `amount: 0` (`$0.00`). *(Verified in Node.js: `0.001 > 0` is `true`, `Math.round(0.001 * 100) / 100` is `0`.)*
- **Steps to Reproduce:**
  1. Click **New Transaction** to open the Add Transaction modal.
  2. Fill in a valid Customer Name, Email, Payment Method, Date, and Status.
  3. Enter `0.001` in the **Amount (USD)** field.
  4. Click **Create Transaction**.
  5. Observe that the form submits (note: `<form novalidate>` disables native `min="0.01"` browser blocking) and adds a `$0.00` transaction to the table and `localStorage`.
- **Root Cause:**  
  `validateTransactionForm()` checks `amount <= 0` on the raw parsed float instead of checking `amount < 0.01` or validating the rounded cent value (`Math.round(amount * 100) < 1`). Because `<form id="addTransactionForm" novalidate>` is used, the HTML `min="0.01"` attribute does not block submission.
- **Affected File and Function:**  
  - `app.js` — `validateTransactionForm()` (lines 475, 491–494, 519)
  - `index.html` — `#addTransactionForm` (line 272)
- **Suggested Fix:**  
  Round the parsed amount to cents first (or check `Math.round(amount * 100) < 1` / `amount < 0.01`) in `validateTransactionForm()` before accepting the submission, and update the error message to state the minimum valid amount (`$0.01`).
- **Verification Criteria:**  
  Submitting `0.001`, `0.004`, or `0` in the Amount field displays the inline validation error and prevents transaction creation; submitting `0.01` succeeds and stores `0.01`.

---

### BUG-002: Overflow Numeric Input (`Infinity`) Passes Validation and Corrupts `localStorage` to `null`

- **Bug ID:** BUG-002
- **Bug Title:** Extremely large numeric input evaluates to `Infinity`, passes validation, and serializes as `null` in `localStorage`
- **Affected Feature:** New Transaction Creation / `localStorage` Persistence / Dashboard Statistics
- **Severity:** High
- **Description:**  
  `validateTransactionForm()` uses `Number.isNaN(amount) || amount <= 0` to validate the transaction amount. If a user enters an overflow value such as `1e309`, `parseFloat("1e309")` returns `Infinity`. Because `Number.isNaN(Infinity)` is `false` and `Infinity <= 0` is `false`, the transaction is accepted with `amount: Infinity`. When persisted via `JSON.stringify()`, `Infinity` is serialized as `null`, corrupting stored data on reload.
- **Expected Behaviour:**  
  Non-finite numbers (`Infinity`, `-Infinity`, `NaN`) should be rejected during form validation with a clear error message.
- **Actual Behaviour:**  
  `1e309` passes validation, renders as `$∞` in the current session, and is saved as `"amount": null` in `localStorage`. *(Verified in Node.js: `parseFloat('1e309')` is `Infinity`, `JSON.stringify({ amount: Infinity })` produces `'{"amount":null}'`.)*
- **Steps to Reproduce:**
  1. Open the **Add New Transaction** modal.
  2. Fill in valid Customer Name, Email, Payment Method, Date, and Status.
  3. Enter `1e309` in the **Amount (USD)** field and submit.
  4. Observe `$∞` in the table/stats, then reload the page and observe `"$0.00"` (`null` amount).
- **Root Cause:**  
  `validateTransactionForm()` checks `Number.isNaN(amount)` instead of `!Number.isFinite(amount)`.
- **Affected File and Function:**  
  - `app.js` — `validateTransactionForm()` (lines 475, 491–494, 519)
  - `app.js` — `saveTransactions()` (line 161)
- **Suggested Fix:**  
  Replace `Number.isNaN(amount)` with `!Number.isFinite(amount)` (and optionally enforce a reasonable maximum transaction limit) in `validateTransactionForm()`.
- **Verification Criteria:**  
  Entering `1e309` or any non-finite value triggers the amount validation error; `localStorage` never contains `null` for `amount`.

---

### BUG-003: Default Transaction Date Uses UTC Date Instead of Local Calendar Date

- **Bug ID:** BUG-003
- **Bug Title:** Add Transaction modal pre-fills Transaction Date using UTC (`toISOString()`) instead of local date
- **Affected Feature:** New Transaction Creation
- **Severity:** Medium
- **Description:**  
  When the **New Transaction** button is clicked, `transactionDateInput.value` is initialized using `new Date().toISOString().split("T")[0]`. Because `toISOString()` converts the timestamp to UTC, users in non-UTC timezones during evening or early morning hours receive yesterday's or tomorrow's date by default.
- **Expected Behaviour:**  
  The date input should default to the user's current **local** calendar date in `YYYY-MM-DD` format.
- **Actual Behaviour:**  
  In timezones ahead of UTC (e.g., UTC+5:30 before 05:30 AM) or behind UTC (e.g., UTC-5 after 7:00 PM), `toISOString().split("T")[0]` produces the wrong calendar date relative to the user's local clock.
- **Steps to Reproduce:**
  1. Set the system timezone to `UTC-05:00` and local time to `20:00` (8:00 PM).
  2. Click **New Transaction**.
  3. Inspect the pre-filled value in **Transaction Date**; it shows tomorrow's UTC date instead of today's local date.
- **Root Cause:**  
  `new Date().toISOString()` always formats in UTC (`Z`) rather than local year, month, and day components.
- **Affected File and Function:**  
  - `app.js` — `openAddModalBtn` click event listener (line 567)
- **Suggested Fix:**  
  Compute the local `YYYY-MM-DD` string using `getFullYear()`, `getMonth() + 1`, and `getDate()` padded to 2 digits.
- **Verification Criteria:**  
  At any local time of day across positive and negative UTC offsets, opening the Add Transaction modal pre-fills the exact local calendar date.

---

### BUG-004: Sidebar Active State, Page Title, and Status Filter Desynchronize Across Navigation and Reset Actions

- **Bug ID:** BUG-004
- **Bug Title:** `#pageTitle`, sidebar `active` highlight, and `#statusFilter` fall out of sync when switching views, changing the table filter, or resetting data
- **Affected Feature:** Sidebar Navigation / Payment Status Filtering / Reset Sample Data
- **Severity:** Medium
- **Description:**  
  Three related state-synchronization defects occur between the sidebar quick-filter shortcuts, the main view switcher, the table status dropdown, and the reset button:
  1. Clicking a sidebar status shortcut (e.g., **Pending Payments**) sets `#pageTitle` to `"Pending Payments"` and marks that sidebar button `active`. If the user then changes the `#statusFilter` dropdown in the table header to `"All"` or `"Successful"`, `#pageTitle` and the sidebar active item still indicate `"Pending Payments"`.
  2. Clicking a sidebar status shortcut sets `statusFilter` to that status (e.g., `"Pending"`). Clicking **Dashboard Overview** (`data-view="dashboard"`) afterward shows the overview section but does **not** reset `statusFilter` to `"All"` (unlike **All Transactions**, which does reset `statusFilter` to `"All"`).
  3. Clicking **Reset Sample Data** while on a status shortcut view resets `statusFilter` to `"All"` and re-renders the table with all transactions, but leaves `#pageTitle` as `"Pending Payments"` and the `"Pending Payments"` sidebar item highlighted.
- **Expected Behaviour:**  
  `#pageTitle`, the active sidebar nav item, and `#statusFilter` should always accurately reflect the currently displayed dataset.
- **Actual Behaviour:**  
  The header title and active sidebar indicator can display `"Pending Payments"` while the table displays `"All"` or `"Successful"` transactions, and returning to **Dashboard Overview** retains a stale status filter from a previous shortcut click.
- **Steps to Reproduce:**
  1. Click **Pending Payments** in the sidebar (`#pageTitle` becomes `"Pending Payments"`, table shows Pending rows).
  2. Change the table's `#statusFilter` dropdown to **Successful** -> `#pageTitle` still reads `"Pending Payments"`.
  3. Or click **Reset Sample Data** -> table shows all 8 transactions, but `#pageTitle` still reads `"Pending Payments"` and **Pending Payments** stays active in the sidebar.
  4. Or click **Pending Payments**, then click **Dashboard Overview** -> overview cards appear, but the table below remains filtered to `Pending` only.
- **Root Cause:**  
  - `statusFilterSelect` change listener (lines 554–557) updates `statusFilter` and re-renders the table without updating `#pageTitle` or sidebar `active` state.
  - `navItems` click listener (lines 664–670) only resets `statusFilter` when `view === "transactions"`, omitting `view === "dashboard"`.
  - `resetDataBtn` click listener (lines 691–703) resets `statusFilter` without syncing `#pageTitle` or sidebar `active` state.
- **Affected File and Function:**  
  - `app.js` — `statusFilterSelect` `"change"` listener (lines 554–557), `navItems` `"click"` listener (lines 658–681), `resetDataBtn` `"click"` listener (lines 691–703)
- **Suggested Fix:**  
  Centralize view/filter synchronization in a helper (e.g., `syncNavigationWithFilter()`):
  - When `#statusFilter` changes, update `#pageTitle` (if in transactions view) and highlight the matching sidebar item (`All Transactions` for `"All"`, or the matching status shortcut).
  - When `view === "dashboard"` is clicked, reset `statusFilter = "All"` and `statusFilterSelect.value = "All"` (or clearly preserve/sync state) and re-render the table.
  - When **Reset Sample Data** is clicked, reset `#pageTitle` and sidebar active state to match `"All"` (or return to `dashboard` view).
- **Verification Criteria:**  
  Changing `#statusFilter`, switching between **Dashboard Overview** / **All Transactions** / status shortcuts, and clicking **Reset Sample Data** always keep `#pageTitle`, sidebar `active` highlight, `#statusFilter`, and displayed rows consistent.

---

### BUG-005: Deleted Transaction IDs Are Reused When Creating New Transactions

- **Bug ID:** BUG-005
- **Bug Title:** `createTransactionId()` reuses the highest deleted `TXN-XXXX` ID
- **Affected Feature:** New Transaction Creation / Transaction ID Generation
- **Severity:** Low
- **Description:**  
  `createTransactionId()` determines the next ID by scanning the currently active `transactions` array for the highest `TXN-<number>` and adding `1`. If the most recent transaction (e.g., `TXN-1048`) is deleted and a new transaction is created, `createTransactionId()` generates `TXN-1048` again.
- **Expected Behaviour:**  
  Newly created transactions should receive a monotonically increasing or unique ID that is not reused after deletion.
- **Actual Behaviour:**  
  Deleting `TXN-1048` and adding a new transaction assigns `TXN-1048` to the new transaction.
- **Steps to Reproduce:**
  1. Delete `TXN-1048` (Sophia Martinez) via the Delete confirmation modal.
  2. Click **New Transaction** and create a new transaction.
  3. Observe that the new transaction is assigned ID `TXN-1048`.
- **Root Cause:**  
  `createTransactionId()` derives the counter solely from the current `transactions` array rather than persisting a monotonic `lastTransactionNumber` counter.
- **Affected File and Function:**  
  - `app.js` — `createTransactionId()` (lines 199–211)
- **Suggested Fix:**  
  Track and persist a monotonic `nextTransactionNumber` in `localStorage` (initialized from `max(DEFAULT_TRANSACTIONS)`), incrementing it on each creation.
- **Verification Criteria:**  
  Deleting `TXN-1048` and creating a new transaction produces `TXN-1049` (never `TXN-1048`).

---

## Part 2: Potential Issues (Require Runtime / Edge-Case Verification)

### POT-001: Unvalidated `localStorage` Item Schema Can Crash Rendering or Corrupt Totals

- **Bug ID:** POT-001
- **Bug Title:** `loadTransactions()` only checks `Array.isArray(parsed)` without validating item fields
- **Affected Feature:** `localStorage` Data Persistence / Dashboard Statistics / Search & Filtering
- **Severity:** Medium
- **Description:**  
  `loadTransactions()` parses JSON from `localStorage` and returns it as long as `Array.isArray(parsed)` is `true`. If stored data contains malformed entries (e.g., `amount` stored as a string `"100"`, missing `customerName`, or `null` items), `calculateDashboardStats()` performs string concatenation (`stats.totalRevenue += "100"`), and `getFilteredAndSortedTransactions()` throws a `TypeError` when calling `txn.customerName.toLowerCase()`.
- **Expected Behaviour:**  
  Invalid or corrupted entries in `localStorage` should be sanitized or filtered out, or fall back safely to `DEFAULT_TRANSACTIONS`.
- **Actual Behaviour:**  
  Based on static inspection, malformed array elements in `localStorage` are accepted verbatim and can cause runtime exceptions or incorrect numeric totals.
- **Steps to Reproduce:**
  1. In browser DevTools, set `localStorage.setItem("payflow_transactions_v1", '[{"id":"TXN-1","amount":"100","status":"Successful"}]')`.
  2. Reload the page.
  3. Observe `TypeError` on `txn.customerName.toLowerCase()` when `renderTransactionsTable()` executes.
- **Root Cause:**  
  Missing per-item schema validation in `loadTransactions()`.
- **Affected File and Function:**  
  - `app.js` — `loadTransactions()` (lines 145–157), `calculateDashboardStats()` (lines 223–247), `getFilteredAndSortedTransactions()` (lines 299–320)
- **Suggested Fix:**  
  Validate each loaded item (`id`, `customerName`, `email`, finite positive `amount`, `paymentMethod`, `date`, valid `status`) in `loadTransactions()`, coercing or filtering invalid entries.
- **Verification Criteria:**  
  Malformed arrays in `localStorage` do not throw uncaught exceptions or produce string-concatenated revenue values.

---

### POT-002: `saveTransactions()` Silently Ignores `localStorage` Write Errors

- **Bug ID:** POT-002
- **Bug Title:** Storage quota or restricted-mode write failures are swallowed without user feedback
- **Affected Feature:** `localStorage` Data Persistence
- **Severity:** Low
- **Description:**  
  `saveTransactions()` wraps `localStorage.setItem()` in a `try/catch` block with an empty `catch` body. If `localStorage` is full or disabled, the app updates in-memory state and shows a success toast (e.g., `"Transaction TXN-1049 created."`) even though changes will be lost on page reload.
- **Expected Behaviour:**  
  The user should be notified (e.g., via a warning toast) if persistence to `localStorage` fails.
- **Actual Behaviour:**  
  Write failures are silently ignored.
- **Steps to Reproduce:**
  1. Disable `localStorage` or fill quota in browser storage.
  2. Add or update a transaction.
  3. Observe success toast, then reload and observe that the change was not persisted.
- **Root Cause:**  
  Empty `catch (error)` block in `saveTransactions()`.
- **Affected File and Function:**  
  - `app.js` — `saveTransactions()` (lines 159–165)
- **Suggested Fix:**  
  Return a boolean from `saveTransactions()` and display a warning toast if persistence fails.
- **Verification Criteria:**  
  When `localStorage.setItem` throws, the user sees a clear warning that changes could not be saved locally.

---

### POT-003: Long Unbroken Customer Names May Stretch Recent Transactions Grid Cards

- **Bug ID:** POT-003
- **Bug Title:** `.recent-customer` lacks word-wrapping rules for long unbroken strings
- **Affected Feature:** Dashboard Overview — Recent Transactions Panel (UI / Responsiveness)
- **Severity:** Low
- **Description:**  
  In `styles.css`, `.detail-item dd` includes `word-break: break-word;`, but `.recent-customer` inside `.recent-item` has no `overflow-wrap: anywhere` or `word-break: break-word`. A long customer name without spaces could expand a grid column beyond the viewport width on narrow screens.
- **Expected Behaviour:**  
  Long customer names should wrap cleanly inside `.recent-item` cards without causing horizontal overflow.
- **Actual Behaviour:**  
  Based on CSS inspection, unbroken strings in `.recent-customer` are not wrapped.
- **Steps to Reproduce:**
  1. Create a transaction with a 60-character customer name containing no spaces.
  2. View the **Recent Transactions** panel on a mobile viewport (`< 600px`).
- **Root Cause:**  
  Missing `overflow-wrap: anywhere;` (or `word-break: break-word;`) on `.recent-customer`.
- **Affected File and Function:**  
  - `styles.css` — `.recent-customer` (lines 508–512)
- **Suggested Fix:**  
  Add `overflow-wrap: anywhere;` to `.recent-customer`.
- **Verification Criteria:**  
  Long unbroken customer names wrap inside `.recent-item` without horizontal page scroll on mobile viewports.

---

### POT-004: Details and Delete Modals Do Not Manage Focus or Trap Keyboard Tabbing

- **Bug ID:** POT-004
- **Bug Title:** Opening `detailsModal` or `deleteConfirmModal` does not move focus into the modal or trap `Tab` navigation
- **Affected Feature:** Transaction Details Modal / Delete Confirmation Modal (Accessibility & Usability)
- **Severity:** Low
- **Description:**  
  While `openAddModalBtn` focuses `customerNameInput` on open, `openDetailsModal()` and `openDeleteConfirmModal()` do not move focus into the opened dialog, and none of the three modals trap `Tab` focus within the dialog overlay.
- **Expected Behaviour:**  
  Opening any modal should move focus to an interactive element inside the modal, keep `Tab` cycling within the modal, and restore focus to the triggering element on close.
- **Actual Behaviour:**  
  Based on static inspection of `app.js`, keyboard focus remains on the background trigger button when opening `detailsModal` or `deleteConfirmModal`.
- **Steps to Reproduce:**
  1. Navigate to a table row's **View** or **Delete** button using `Tab` and press `Enter`.
  2. Press `Tab` repeatedly and observe focus moving behind the modal backdrop.
- **Root Cause:**  
  `openModal()`, `openDetailsModal()`, and `openDeleteConfirmModal()` only toggle the `.hidden` class without managing focus.
- **Affected File and Function:**  
  - `app.js` — `openModal()` (lines 403–408), `openDetailsModal()` (lines 417–433), `openDeleteConfirmModal()` (lines 435–443)
- **Suggested Fix:**  
  Store `document.activeElement` before opening a modal, focus the first focusable element inside the modal, trap `Tab`/`Shift+Tab` inside the active modal, and restore focus on close.
- **Verification Criteria:**  
  Keyboard users can open, navigate, and close all modals without focus escaping to background elements.

---

## Part 3: Final Investigation Summary

- **Total Confirmed Bugs Identified:** `5` (`BUG-001` through `BUG-005`)
- **Total Potential Issues Identified:** `4` (`POT-001` through `POT-004`)

### Issues Grouped by Severity
| Severity | Confirmed Bugs | Potential Issues | Total |
| :--- | :--- | :--- | :--- |
| **Critical** | 0 | 0 | 0 |
| **High** | 2 (`BUG-001`, `BUG-002`) | 0 | 2 |
| **Medium** | 2 (`BUG-003`, `BUG-004`) | 1 (`POT-001`) | 3 |
| **Low** | 1 (`BUG-005`) | 3 (`POT-002`, `POT-003`, `POT-004`) | 4 |

### Affected Application Features
- **New Transaction Creation & Validation:** `BUG-001`, `BUG-002`, `BUG-003`, `BUG-005`
- **Sidebar Navigation, Status Filtering & Reset:** `BUG-004`
- **`localStorage` Persistence & Data Integrity:** `BUG-002`, `POT-001`, `POT-002`
- **Dashboard UI / Accessibility / Responsiveness:** `POT-003`, `POT-004`

### Features That Could Not Be Tested Live
Because Chrome DevTools remote debugging (`DevToolsActivePort`) was unavailable, **live browser DOM rendering, mouse/keyboard interactions, CSS responsive breakpoints, and browser `localStorage` persistence across page reloads** could not be executed in a live browser. All findings were established via complete static code inspection of `index.html`, `styles.css`, and `app.js`, with numeric edge cases (`BUG-001`, `BUG-002`) additionally verified in Node.js.

### Recommended Order for Fixing
1. **`BUG-001` & `BUG-002` (High):** Fix numeric validation in `validateTransactionForm()` (`!Number.isFinite(amount)` and minimum `$0.01` cent check) so invalid or corrupted amounts cannot enter state or `localStorage`.
2. **`POT-001` (Medium):** Harden `loadTransactions()` with per-item schema validation to prevent runtime crashes or string concatenation on corrupted storage data.
3. **`BUG-004` (Medium):** Synchronize `#pageTitle`, sidebar `active` state, and `#statusFilter` across view switches, dropdown changes, and **Reset Sample Data**.
4. **`BUG-003` (Medium):** Replace `toISOString().split("T")[0]` with local calendar date formatting for the default transaction date.
5. **`BUG-005`, `POT-002`, `POT-003`, `POT-004` (Low):** Persist a monotonic transaction ID counter, surface storage write errors, add `overflow-wrap: anywhere` to `.recent-customer`, and add modal focus management.

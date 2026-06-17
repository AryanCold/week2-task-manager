// =========================================
// TaskFlow — utils.js
// =========================================

/**
 * Generate a unique ID using timestamp + random suffix
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Format a date string (ISO) as a readable short date
 */
function formatDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Return due-date status: 'overdue' | 'due-soon' | 'due-ok' | null
 */
function getDueStatus(dueDateStr) {
  if (!dueDateStr) return null;
  const now = new Date();
  const due = new Date(dueDateStr + 'T23:59:59');
  const msDay = 86_400_000;
  if (due < now) return 'overdue';
  if (due - now < 2 * msDay) return 'due-soon';
  return 'due-ok';
}

/**
 * Format due date label
 */
function formatDue(dueDateStr) {
  if (!dueDateStr) return '';
  const due = new Date(dueDateStr + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.round((due - today) / 86_400_000);
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff === -1) return 'Due yesterday';
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff < 7) return `Due in ${diff}d`;
  return 'Due ' + due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/**
 * Debounce a function
 */
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

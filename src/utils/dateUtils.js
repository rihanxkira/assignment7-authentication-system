export const PRIORITIES = ['High', 'Medium', 'Low'];
export const CATEGORIES = ['Academic', 'Personal', 'Work'];
export const STATUSES = ['Raised', 'Pending', 'Closed'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Formats an ISO date string or YYYY-MM-DD string as "28 Aug 2026".
 */
export function formatDueDate(dateStr) {
  if (!dateStr) return 'No due date';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (match) {
    const year = match[1];
    const monthIdx = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${String(day).padStart(2, '0')} ${MONTHS[monthIdx]} ${year}`;
    }
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Formats an ISO timestamp into "14 Dec 2026, 04:30 AM".
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

/**
 * Checks whether a YYYY-MM-DD due date is overdue relative to today.
 */
export function isOverdue(dueDateStr, status) {
  if (!dueDateStr || status === 'Closed') return false;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return dueDateStr < `${yyyy}-${mm}-${dd}`;
}

/**
 * Generates a short human-readable task ID like TSK-105.
 */
export function generateTaskId(existingTasks) {
  const maxNum = existingTasks.reduce((max, task) => {
    const match = /^TSK-(\d+)$/.exec(task.id);
    if (!match) return max;
    return Math.max(max, Number(match[1]));
  }, 100);
  return `TSK-${maxNum + 1}`;
}

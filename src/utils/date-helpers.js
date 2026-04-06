/**
 * Date helper utilities for week and month calculations.
 */

// Get start of week (Monday)
export const getStartOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  return new Date(d.setDate(diff));
}

// Get end of week (Sunday)
export const getEndOfWeek = (date) => {
  const start = getStartOfWeek(date);
  return new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
}

// Returns an array of dates in a range (inclusive)
export const getDatesInRange = (startDate, endDate) => {
  const dates = [];
  let curr = new Date(startDate);
  while (curr <= endDate) {
    dates.push(new Date(curr));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

// Format date to ISO string (YYYY-MM-DD) using LOCAL date, not UTC
// NOTE: Do NOT use date.toISOString() here — it converts to UTC and shifts
// the date backward in UTC+ timezones (e.g. UTC+7 loses one day).
export const formatDateISO = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Get ISO Week Number
export const getWeekNumber = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return weekNo;
}

// Get month name
export const getMonthName = (date) => {
  const names = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return names[date.getMonth()];
}

// Get month label (English: MMMM YYYY)
export const formatMonthLabel = (date) => {
  const month = getMonthName(date);
  const year = date.getFullYear();
  return `${month} ${year}`;
}

// Get week label (English: Week X of YYYY)
export const formatWeekLabel = (date) => {
  const weekNo = getWeekNumber(date);
  const year = date.getFullYear();
  return `Week ${weekNo} of ${year}`;
}

// Get day of week name (Mon, Tue, etc.)
export const getDayOfWeekName = (date) => {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return names[date.getDay()];
}

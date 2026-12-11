export function localDate(value = new Date()) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) throw new Error('Invalid date.')
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
export function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T12:00:00')
  return Number.isFinite(date.getTime()) && localDate(date) === value
}
export function daysAgo(days, now = new Date()) {
  const date = new Date(now)
  date.setDate(date.getDate() - days)
  return localDate(date)
}
export function timestampOnDay(day, now = new Date()) {
  const date = new Date(day + 'T08:00:00')
  return new Date(Math.min(date.getTime(), new Date(now).getTime())).toISOString()
}

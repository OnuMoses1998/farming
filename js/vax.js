import { today } from './api.js'
export const daysTo = (d) => Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 864e5)
const md = (d) => new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const dayText = (d) => { const n = daysTo(d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow, ' + md(d) : md(d) + ', ' + d.slice(0, 4) }
export const vstate = (v) => {
  if (v.status === 'administered') return { key: 'done', label: 'Administered', cls: 'bg-brand/15 text-brand' }
  const n = daysTo(v.date)
  return n < 0 ? { key: 'overdue', label: 'Overdue', cls: 'bg-red-500/15 text-red-600' } : n <= 2 ? { key: 'soon', label: 'Due soon', cls: 'bg-orange-500/15 text-orange-600' } : { key: 'sched', label: 'Scheduled', cls: 'bg-mint text-muted' }
}
export const dueNow = (v) => ['soon', 'overdue'].includes(vstate(v).key)

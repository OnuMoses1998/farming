import { today, ymd } from './api.js'
export const money = (n) => '₦' + Math.round(+n || 0).toLocaleString('en-NG')
export const monthStart = () => today().slice(0, 8) + '01'
const inPeriod = (t) => t.date >= monthStart() && t.date <= today()
export const summary = (all) => {
  const list = all.filter(inPeriod), sum = (f) => list.filter(f).reduce((n, t) => n + (+t.amount || 0), 0)
  const income = sum((t) => t.type === 'sale'), expense = sum((t) => t.type === 'expense')
  return { list, income, expense, net: income - expense, eggs: sum((t) => t.type === 'sale' && t.category === 'Egg Sales'), feed: sum((t) => t.type === 'expense' && t.category === 'Feed Cost') }
}
const md = (d) => new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const periodLabel = () => md(monthStart()) + ' - ' + md(today()) + ', ' + today().slice(0, 4)
export const dayLabel = (d) => { const y = new Date(); y.setDate(y.getDate() - 1); return d === today() ? 'Today' : d === ymd(y) ? 'Yesterday' : md(d) }

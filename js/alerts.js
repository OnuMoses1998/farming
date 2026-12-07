import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
requireAuth()
let all = [], level = 'All'
const col = { Critical: 'bg-red-500/15 text-red-600', Warning: 'bg-orange-500/15 text-orange-600', Info: 'bg-mint text-muted' }
const render = () => {
  const rows = all.filter((a) => !a.resolved && (level === 'All' || a.level === level))
  $('list').innerHTML = rows.map((a) => `<div class="card2"><div class="flex items-center justify-between"><span class="badge ${col[a.level] || col.Info}">${esc(a.level)}</span><span class="text-xs text-muted">${esc(a.time)}</span></div>
    <h2 class="mt-2 font-bold">${esc(a.title)}</h2><p class="mt-1 text-xs text-muted">${esc(a.body)}</p>
    <div class="mt-3 text-right"><button data-id="${esc(a.id)}" class="rounded-lg border border-edge px-3 py-1.5 text-xs font-semibold text-brand">Mark Resolved</button></div></div>`).join('')
    || '<p class="mt-6 text-center text-sm text-muted">All clear. No alerts here 🎉</p>'
}
const load = () => api.listAlerts().then((l) => { all = l; render() }).catch((e) => showError($('err'), e.message))
$('chips').addEventListener('click', (e) => { const c = e.target.closest('[data-t]'); if (!c) return
  level = c.dataset.t; document.querySelectorAll('#chips .chip').forEach((x) => x.classList.toggle('chip-sel', x === c)); render() })
$('list').addEventListener('click', async (e) => { const b = e.target.closest('[data-id]'); if (!b) return
  const a = all.find((x) => String(x.id) === b.dataset.id); try { await api.resolveAlert(a.id); a.resolved = true; render() } catch (x) { showError($('err'), x.message) } })
load()

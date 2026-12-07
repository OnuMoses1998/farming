import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
import { dueNow } from './vax.js'
requireAuth()
let all = [], vax = [], type = 'All'
const badge = (f) => (/sold/i.test(f.status) ? ['Sold', 'bg-off/30 text-muted'] : vax.some((v) => String(v.flockId) === String(f.id) && dueNow(v)) ? ['Vaccine Due', 'bg-orange-500/15 text-orange-600'] : /low/i.test(f.status) ? [f.status, 'bg-orange-500/15 text-orange-600'] : [f.status || 'Active', 'bg-mint text-brand'])
const render = () => {
  const q = $('q').value.toLowerCase(), rows = all.filter((f) => (type === 'All' || f.type === type) && (f.name + ' ' + (f.pen || '')).toLowerCase().includes(q))
  $('count').textContent = all.filter((f) => !/sold/i.test(f.status)).length
  $('list').innerHTML = rows.map((f) => { const [b, c] = badge(f); return `<div class="card2 !p-3"><div class="flex items-center justify-between"><h2 class="font-bold">${esc(f.name)}</h2><span class="badge ${c}">${esc(b)}</span></div>
    <div class="mt-1 flex gap-6 text-xs text-muted"><span>${esc(f.pen || '—')}</span><span>${f.weeks} Weeks</span></div>
    <div class="mt-2.5 flex gap-2"><div class="tile"><div class="text-xs text-muted">Birds</div><div class="text-sm font-bold">${Number(f.birds).toLocaleString()}</div></div>
    <div class="tile"><div class="text-xs text-muted">Age</div><div class="text-sm font-bold">${f.weeks} wks</div></div>
    <div class="tile"><div class="text-xs text-muted">Output</div><div class="text-sm font-bold text-brand">${esc(f.output)}</div></div></div>
    <div class="mt-2.5 flex items-center justify-between border-t border-edge pt-2.5 text-xs"><span class="text-muted">Feed: ${esc(f.feed || '—')}</span>
    <a href="/flock-detail?id=${encodeURIComponent(f.id)}" class="text-sm font-semibold text-brand">View Details ›</a></div></div>` }).join('')
    || '<p class="text-center text-sm text-muted">No flocks yet. Tap “＋ New flock”.</p>'
}
$('q').addEventListener('input', render)
$('chips').addEventListener('click', (e) => { const c = e.target.closest('[data-t]'); if (!c) return
  type = c.dataset.t; document.querySelectorAll('#chips .chip').forEach((x) => x.classList.toggle('chip-sel', x === c)); render() })
Promise.all([api.listFlocks(), api.listVaccines()]).then(([f, v]) => { all = f; vax = v; render() }).catch((e) => showError($('err'), e.message))

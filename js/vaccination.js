import { api, today } from './api.js'
import { $, esc, requireAuth, showError, onSubmit } from './ui.js'
import { vstate, dayText, dueNow } from './vax.js'
requireAuth()
let list = [], flocks = []
const render = () => {
  const s = [...list].sort((a, b) => (a.status === 'administered') - (b.status === 'administered') || a.date.localeCompare(b.date)), n = list.filter(dueNow).length
  $('due').textContent = n + ' Due!'; $('due').classList.toggle('hidden', !n)
  $('list').innerHTML = s.map((v) => { const st = vstate(v); return `<div class="card2"><div class="flex items-start justify-between gap-2"><a href="/vaccine-reminder?id=${encodeURIComponent(v.id)}" class="font-bold">${esc(v.name)}</a><span class="badge flex-none ${st.cls}">${st.label}</span></div>
    <div class="mt-1 text-xs text-muted">${esc(v.flockName)} <span class="text-brand">●</span> ${esc(dayText(v.date))}</div>
    ${v.note ? `<div class="mt-2 rounded-lg bg-off/20 px-2.5 py-2 text-xs text-muted">${esc(v.note)}</div>` : ''}
    ${v.status !== 'administered' ? `<button data-done="${esc(v.id)}" class="btn mt-3 !h-10">Mark Administered</button>` : ''}</div>` }).join('')
    || '<p class="text-center text-sm text-muted">No vaccinations scheduled yet. Tap “＋ Schedule vaccine”.</p>'
}
const load = () => api.listVaccines().then((l) => { list = l; render() }).catch((e) => showError($('err'), e.message))
$('list').addEventListener('click', async (e) => { const b = e.target.closest('[data-done]'); if (!b) return
  try { await api.updateVaccine(b.dataset.done, { status: 'administered', administeredAt: today() }); load() } catch (x) { showError($('err'), x.message) } })
api.listFlocks(false).then((l) => { flocks = l; $('flockSel').innerHTML = l.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('') || '<option value="">Add a flock first</option>' }).catch(() => {})
$('f').date.value = today()
onSubmit($('f'), async (v) => {
  const fl = flocks.find((x) => String(x.id) === v.flock)
  if (!v.name.trim() || !fl || !v.date) throw new Error('Enter the vaccine, choose a flock and pick a date.')
  await api.addVaccine({ name: v.name.trim(), flockId: fl.id, flockName: fl.name, date: v.date, note: v.note.trim() })
  $('f').reset(); $('f').date.value = today(); $('adder').open = false; load()
})
load()

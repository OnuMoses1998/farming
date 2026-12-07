import { api } from './api.js'
import { $, esc, requireAuth, param, showError } from './ui.js'
import { vstate, daysTo, dayText } from './vax.js'
requireAuth()
api.listVaccines().then((list) => {
  const pending = list.filter((x) => x.status !== 'administered').sort((a, b) => a.date.localeCompare(b.date))
  const v = list.find((x) => String(x.id) === param('id')) || pending[0]
  if (!v) { $('card').innerHTML = '<p class="mt-8 text-center text-sm text-muted">No pending vaccinations 🎉</p><a href="/vaccination" class="btn mt-6">Open schedule</a>'; return }
  const n = daysTo(v.date), st = vstate(v)
  const when = st.key === 'done' ? 'ADMINISTERED' : n < 0 ? 'OVERDUE' : n === 0 ? 'DUE TODAY' : n === 1 ? 'DUE TOMORROW' : 'DUE ' + dayText(v.date).toUpperCase()
  $('card').innerHTML = `<div class="rounded-xl bg-amber/15 p-3.5"><div class="flex items-center gap-2 text-[11px] font-bold"><span class="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white">💉</span><span class="text-red-600">ACTION REQUIRED</span><span class="text-red-600">● ${when}</span></div>
    <h2 class="mt-2 text-base font-bold">${esc(v.name)}</h2><p class="mt-2 text-xs text-muted">Target Flock: <b class="text-ink">${esc(v.flockName)}</b></p>
    ${v.note ? `<p class="mt-1 text-xs text-muted">Dosage Method: ${esc(v.note)}</p>` : ''}<div class="er" id="msg"></div>
    ${st.key === 'done' ? '' : `<div class="mt-3 flex gap-3"><button id="snooze" class="btn-o !h-10 flex-1 !border-edge !bg-card !text-ink !text-xs">Snooze 4h</button><button id="done" class="btn !h-10 flex-1 !mt-0 !text-xs">Mark Administered</button></div>`}</div>`
  const go = async (d, msg, to) => { try { await api.updateVaccine(v.id, d); showError($('msg'), msg, true); setTimeout(() => (location.href = to), 700) } catch (x) { showError($('msg'), x.message) } }
  $('done')?.addEventListener('click', () => go({ status: 'administered', administeredAt: new Date().toISOString().slice(0, 10) }, 'Marked as administered.', '/vaccination'))
  $('snooze')?.addEventListener('click', () => go({ snoozeUntil: new Date(Date.now() + 4 * 36e5).toISOString() }, 'Reminder snoozed for 4 hours.', '/vaccination'))
}).catch((e) => showError($('err'), e.message))

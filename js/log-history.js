import { api } from './api.js'
import { $, esc, requireAuth, isOwner, hasPerm, param, showError } from './ui.js'
import { canEdit, ageH, hoursLeft } from './logs.js'
requireAuth()
if (!isOwner()) { document.querySelector('a.back').href = '/my-dashboard'; $('rule').textContent = 'You can correct your own entries for 24 hours after saving them.' }
else $('rule').textContent = 'As the owner you can correct any record.'
const seeAll = isOwner() || hasPerm('Previous Farm Activities')
const fmt = (d) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const load = async () => {
  try {
    let l = await api.listLogs($('flock').value); if (!seeAll) l = l.filter((x) => ageH(x) <= 24)
    $('list').innerHTML = l.map((x) => `<div class="card2"><div class="flex items-center justify-between"><b>${esc(fmt(x.date))}</b>${x.editedAt ? '<span class="badge bg-mint text-muted">edited</span>' : ''}</div>
      <div class="mt-1.5 text-xs text-muted">Eggs: good ${x.eggsGood} · cracked ${x.eggsCracked} · small ${x.eggsSmall} · dirty ${x.eggsDirty}</div>
      <div class="text-xs text-muted">Feed ${x.feedKg} kg · Water ${x.waterL} L · Mortality ${x.mortality}${x.cause ? ' (' + esc(x.cause) + ')' : ''}</div>
      ${x.medicationNote ? `<div class="text-xs text-muted">Medication: ${esc(x.medicationNote)}</div>` : ''}
      ${x.note ? `<div class="mt-1 rounded-lg bg-off/20 px-2.5 py-1.5 text-xs text-ink">Note: ${esc(x.note)}</div>` : ''}
      <div class="mt-2.5 text-right">${canEdit(x) ? `<a href="/daily-log?edit=${encodeURIComponent(x.id)}&flock=${encodeURIComponent($('flock').value)}" class="badge !px-3 !py-1.5 bg-brand text-white">Edit${isOwner() ? '' : ' · ' + hoursLeft(x) + 'h left'}</a>` : '<span class="text-xs text-muted">🔒 Locked (older than 24 hours)</span>'}</div></div>`).join('')
      || '<p class="text-center text-sm text-muted">No records to show yet.</p>'
  } catch (e) { showError($('err'), e.message) }
}
api.listFlocks(false).then((l) => { $('flock').innerHTML = l.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('') || '<option value="">No flocks yet</option>'
  const p = param('flock'); if (p) $('flock').value = p; load() }).catch((e) => showError($('err'), e.message))
$('flock').addEventListener('change', load)

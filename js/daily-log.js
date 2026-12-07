import { api, uuid, today } from './api.js'
import { $, esc, requireAuth, onSubmit, param, hasPerm, isOwner, showError } from './ui.js'
import { canEdit } from './logs.js'
requireAuth()
const f = $('f'), editId = param('edit'), pre = param('flock'); let logDate = null
$('date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
if (!isOwner()) document.querySelector('a.back').href = '/my-dashboard'
if (!hasPerm('Medication Records')) $('medBox').classList.add('hidden')
api.getFarm().then((x) => { $('farm').textContent = x.name || 'Your farm' }).catch(() => {})
// Editing a record: owners can correct any record, attendants only their own for 24 hours (see js/logs.js)
const startEdit = async () => {
  $('ttl').textContent = 'Edit Daily Log'; $('flock').disabled = true; f.querySelector('button[type=submit]').textContent = 'Save changes'
  try {
    const x = (await api.listLogs($('flock').value)).find((l) => String(l.id) === editId)
    if (!x) throw new Error('That record was not found.'); if (!canEdit(x)) throw new Error('This record can no longer be edited (24 hour limit).')
    f.eggs.value = x.eggsGood; f.cracked.value = x.eggsCracked; f.small.value = x.eggsSmall; f.dirty.value = x.eggsDirty; f.feed.value = x.feedKg; f.water.value = x.waterL; f.mortality.value = x.mortality
    if (x.cause) f.cause.value = x.cause; f.medication.value = x.medicationNote || ''; logDate = x.date
  } catch (e) { showError(f.querySelector('.er'), e.message); f.querySelector('button[type=submit]').disabled = true }
}
api.listFlocks(false).then((l) => {
  $('flock').innerHTML = l.filter((x) => editId || !/sold/i.test(x.status)).map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('') || '<option value="">No flocks yet</option>'
  if (pre) $('flock').value = pre; if (editId) startEdit()
}).catch((e) => showError(f.querySelector('.er'), e.message))
// Offline support: logs saved offline are queued on the device and sent in one batch (/sync/batch) when back online.
// Each log has its own uuid, so a retry can never create a duplicate on the server.
const QK = 'pb_logq', queue = () => { try { return JSON.parse(localStorage.getItem(QK) || '[]') } catch { return [] } }
const status = () => { const on = navigator.onLine; $('online').textContent = on ? '● Online' : '● Offline'; $('online').className = 'badge ml-auto ' + (on ? 'bg-mint text-brand' : 'bg-amber/20 text-amber'); $('offline').classList.toggle('hidden', on) }
let sending = false
const flush = async () => { const l = queue(); if (!l.length || !navigator.onLine || sending) return
  sending = true
  try { await api.syncLogs(l); localStorage.removeItem(QK) } catch { /* try again next time */ } finally { sending = false } }
addEventListener('online', () => { status(); flush() }); addEventListener('offline', status); status(); flush()
const show = (done) => { f.classList.toggle('hidden', done); $('done').classList.toggle('hidden', !done) }
onSubmit(f, async (v) => {
  const flockId = $('flock').value
  if (!flockId) throw new Error('Add a flock first.')
  const d = { uuid: editId || uuid(), flockId, date: logDate || today(), eggsGood: +v.eggs || 0, eggsCracked: +v.cracked || 0, eggsSmall: +v.small || 0, eggsDirty: +v.dirty || 0,
    feedKg: +v.feed || 0, waterL: +v.water || 0, mortality: +v.mortality || 0, cause: +v.mortality ? v.cause : '', medicationNote: (v.medication || '').trim(), note: v.note.trim() }
  if (editId) { await api.updateLog(editId, d); location.href = '/log-history?flock=' + encodeURIComponent(flockId); return }
  let offline = !navigator.onLine
  if (!offline) { try { await api.saveLog(d) } catch (e) { if (e.network) offline = true; else throw e } }
  if (offline) localStorage.setItem(QK, JSON.stringify([...queue(), d]))
  $('doneMsg').textContent = offline ? 'Saved on this device. It will sync when you are back online.' : 'Your daily log has been saved'
  f.reset(); show(true)
})
$('again').addEventListener('click', () => show(false))

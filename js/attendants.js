import { api, membersLimited } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
requireAuth()
let all = [], invites = []
const av = (a) => (a.photo ? `<img src="${esc(a.photo)}" alt="" class="h-11 w-11 flex-none rounded-full object-cover"/>` : '<div class="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-mint text-xl">👤</div>')
const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const render = () => {
  const q = $('q').value.toLowerCase(), rows = all.filter((a) => (a.name || '').toLowerCase().includes(q))
  $('cnt').textContent = 'All(' + all.length + ')'
  $('list').innerHTML = rows.map((a) => `<div class="card2 !flex gap-3 !p-3 relative">${av(a)}<div class="min-w-0 flex-1 pr-6"><div class="truncate text-sm font-semibold">${esc(a.name)}</div>
    <div class="truncate text-[13px] text-muted">${esc(a.role || 'Attendant')}${a.email ? ' · ' + esc(a.email) : ''}</div>${a.loginId ? `<div class="mt-0.5 font-mono text-[11px] text-brand">ID ${esc(a.loginId)}</div>` : ''}
    <button class="st${a.active === false ? ' off' : ''} mt-2 cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold ${a.active === false ? 'bg-off/40 text-muted' : 'bg-mint text-brand'}" data-toggle="${esc(a.id)}">● ${a.active === false ? 'Inactive' : 'Active'}</button></div>
    <button class="absolute right-2 top-1.5 cursor-pointer text-lg" data-del="${esc(a.id)}" aria-label="Remove">⋮</button></div>`).join('') || '<p class="text-center text-sm text-muted">No attendants yet. Tap “Add Attendant” to generate a sign-up code.</p>'
  $('codesWrap').classList.toggle('hidden', !invites.length); $('cn').textContent = invites.length
  $('codes').innerHTML = invites.map((i) => `<div class="rowc !mb-2.5 !border-amber/40 !bg-amber/10"><span class="ico">🔑</span><span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">${esc(i.title || 'Attendant')}</span><span class="block text-xs text-muted">Expires ${esc(when(i.expiresAt))}</span></span>
    <button data-revoke="${esc(i.id)}" class="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600">Revoke</button></div>`).join('')
}
const load = async () => { try { [all, invites] = await Promise.all([api.listAttendants(), api.listInvites()]); render() } catch (e) { showError($('err'), e.message) } }
$('q').addEventListener('input', render)
$('list').addEventListener('click', async (e) => {
  const t = e.target.closest('[data-toggle],[data-del]'); if (!t) return
  try {
    if (t.dataset.toggle) { const a = all.find((x) => String(x.id) === t.dataset.toggle); await api.updateAttendant(a.id, { active: a.active === false }) }
    else { const a = all.find((x) => String(x.id) === t.dataset.del); if (!confirm('Remove ' + a.name + '?')) return; await api.removeAttendant(a.id) }
    load()
  } catch (x) { showError($('err'), x.message) }
})
$('codes').addEventListener('click', async (e) => { const b = e.target.closest('[data-revoke]'); if (!b || !confirm('Revoke this code? It will stop working.')) return
  try { await api.revokeInvite(b.dataset.revoke); load() } catch (x) { showError($('err'), x.message) } })
if (membersLimited) $('note').classList.remove('hidden')
load()

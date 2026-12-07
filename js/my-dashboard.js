import { api } from './api.js'
import { $, esc, requireAuth, me, showError, hasPerm } from './ui.js'
requireAuth()
const m = me(), h = new Date().getHours()
$('hi').textContent = `Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, ${(m.name || 'there').split(' ')[0]}`; $('who').textContent = m.name || 'Attendant'; if (m.loginId) $('lid').textContent = '· ID ' + m.loginId
api.getFarm().then((f) => { if (f.name) $('farm').textContent = '· ' + f.name }).catch(() => {})   // may be owner-only on the server
if (!hasPerm('Vaccination Records')) $('vaxLink').classList.add('hidden')
api.listFlocks(false).then((l) => {
  $('list').innerHTML = l.filter((f) => !/sold/i.test(f.status)).map((f) => `<div class="card2 !p-3"><div class="flex items-center justify-between"><div class="min-w-0"><div class="truncate font-bold">${esc(f.name)}</div><div class="text-xs text-muted">${esc(f.pen || '—')} · ${Number(f.birds).toLocaleString()} birds</div></div>
    <a href="/daily-log?flock=${encodeURIComponent(f.id)}" class="badge flex-none !px-3 !py-1.5 bg-brand text-white">Log entry</a></div></div>`).join('')
    || '<p class="text-center text-sm text-muted">No flocks on this farm yet. Ask your farm owner to add one.</p>'
}).catch((e) => showError($('err'), e.message))

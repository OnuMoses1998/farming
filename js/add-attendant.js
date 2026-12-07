import { api } from './api.js'
import { $, esc, requireAuth, onSubmit, showError } from './ui.js'
import { ATT_ROLES } from './roles-config.js'
requireAuth()
$('roles').innerHTML = ATT_ROLES.map((r, i) => `<label class="flex cursor-pointer gap-3 rounded-xl border border-edge p-3"><input type="radio" name="role" value="${i}" class="mt-1 accent-[var(--g)]" ${i === 0 ? 'checked' : ''}/>
  <span><b class="text-sm">${esc(r.title)}</b><span class="block text-xs text-muted">${esc(r.desc)}</span><span class="mt-1 block text-[11px] text-brand">Can: ${esc(r.can)}</span></span></label>`).join('')
let current = null
onSubmit($('f'), async (v) => {
  const role = ATT_ROLES[+v.role]
  const r = await api.createInvite({ title: role.title, permissions: role.permissions })   // the server generates the one-time code
  current = String(r.code); $('roleNote').classList.toggle('hidden', r.roleStored !== false); $('role').textContent = role.title; $('code').textContent = current
  $('exp').textContent = r.expiresAt ? 'Works once · expires ' + new Date(r.expiresAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Works once'
  $('f').classList.add('hidden'); $('done').classList.remove('hidden')
})
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(current); $('copy').textContent = 'Copied ✓' } catch { showError($('f').querySelector('.er'), 'Could not copy. Select the code and copy it.') } })
$('share').addEventListener('click', async () => { const text = `Your PoultryBook sign-up code: ${current}. Open PoultryBook, choose Sign up → Attendant, and enter it.`
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); $('share').textContent = 'Message copied ✓' } } catch { /* cancelled */ } })
$('another').addEventListener('click', () => { $('done').classList.add('hidden'); $('f').classList.remove('hidden'); $('copy').textContent = 'Copy code' })

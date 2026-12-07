import { api, isLive } from './api.js'
import { $, requireAuth, onSubmit, me, contactParts } from './ui.js'
requireAuth()
const m = me(), c = contactParts(m), f = $('f')
if (isLive) { f.email.readOnly = true; f.email.title = 'The email address cannot be changed here' }
if (m.role === 'attendant') document.querySelector('input[readonly][value="Farm Owner"]').value = 'Attendant'
f.name.value = m.name || ''; f.email.value = c.email; f.phone.value = c.phone
onSubmit(f, async (v) => {
  if (!v.name.trim()) throw new Error('Full name is required.')
  if (!v.email.trim() && !v.phone.trim()) throw new Error('Add an email address or a phone number.')
  const d = { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() }
  const u = await api.updateProfile(d)
  localStorage.setItem('pb_me', JSON.stringify({ ...me(), ...u, ...d, contact: d.email || d.phone })); location.href = '/account'
})

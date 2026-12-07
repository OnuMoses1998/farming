import { $, requireAuth, me, contactParts } from './ui.js'
requireAuth()
const m = me(), c = contactParts(m)
$('who').textContent = m.name || 'Farm owner'; $('n').value = m.name || ''; $('e').value = c.email; $('p').value = c.phone; $('t').value = m.role === 'attendant' ? 'Attendant' : 'Farm Owner'
$('uid').value = m.loginId || m.id || ''; if (m.loginId) $('uidL').textContent = 'Login ID'
$('copyid').addEventListener('click', async () => { try { await navigator.clipboard.writeText(m.id || ''); $('copyid').textContent = 'Copied' } catch { $('uid').select() } })

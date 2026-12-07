import { api } from './api.js'
import { $, onSubmit, passwordToggles, showError } from './ui.js'
passwordToggles()
let r = null; try { r = JSON.parse(sessionStorage.getItem('pb_reset')) } catch { /* none */ }
if (!r?.token) location.replace('/reset'); else $('who').textContent = r.contact
onSubmit($('f'), async (v) => {
  if (v.next.length < 6) throw new Error('Password must be at least 6 characters.')
  if (v.next !== v.confirm) throw new Error('The two passwords do not match.')
  await api.resetPassword({ token: r.token, newPassword: v.next })
  sessionStorage.removeItem('pb_reset'); showError($('f').querySelector('.er'), 'Password updated. Taking you to login…', true); setTimeout(() => (location.href = '/login'), 1000)
})

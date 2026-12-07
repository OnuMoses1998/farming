import { api } from './api.js'
import { $, requireAuth, onSubmit, passwordToggles, showError } from './ui.js'
requireAuth(); passwordToggles()
onSubmit($('f'), async (v) => {
  if (!v.current) throw new Error('Enter your current password.')
  if (v.next.length < 6) throw new Error('New password must be at least 6 characters.')
  if (v.next !== v.confirm) throw new Error('The new passwords do not match.')
  await api.changePassword({ currentPassword: v.current, newPassword: v.next })
  showError($('f').querySelector('.er'), 'Password updated.', true); setTimeout(() => (location.href = '/settings'), 900)
})

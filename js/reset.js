import { api } from './api.js'
import { onSubmit } from './ui.js'
// The server returns the reset token in its response, so we go straight to the reset screen (no email / OTP step)
onSubmit(document.getElementById('f'), async (v) => {
  const { token } = await api.forgotPassword({ contact: v.contact })
  sessionStorage.setItem('pb_reset', JSON.stringify({ token, contact: v.contact.trim() })); location.href = '/reset-password'
})

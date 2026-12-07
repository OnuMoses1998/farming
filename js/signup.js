import { api, setToken } from './api.js'
import { $, onSubmit, passwordToggles, param, showError } from './ui.js'
passwordToggles()
let as = param('as') === 'attendant' ? 'attendant' : 'owner', step = 'code', code = '', info = null
const show = (id, on) => { $(id).classList.toggle('hidden', !on); $(id).classList.toggle('flex', on && id !== 'ok') }
const paint = () => {
  const att = as === 'attendant', codeStep = att && step === 'code', acct = !att || step === 'account'
  document.querySelectorAll('#who button').forEach((b) => { const on = b.dataset.t === as; b.classList.toggle('bg-brand', on); b.classList.toggle('text-white', on) })
  $('who').classList.toggle('hidden', att && step === 'account'); $('step').classList.toggle('hidden', att)
  $('ttl').textContent = !att ? 'Create Your Account' : codeStep ? 'Attendant Sign Up' : 'Create Your Account'
  $('sub').textContent = !att ? 'Start managing your poultry farm records' : codeStep ? 'Enter the sign-up code from your farm owner' : info?.farmName ? `Joining ${info.farmName} as ${info.title || 'an attendant'}` : 'Create your account to join your farm'
  $('btn').textContent = att ? 'Create Account' : 'Continue to Create Farm'
  show('cf', codeStep); show('f', acct)
}
$('who').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { as = b.dataset.t; step = 'code'; paint() } })
// Attendant step 1: the code must be valid before the sign-up form appears
onSubmit($('cf'), async (v) => {
  if (v.code.trim().length < 4) throw new Error('Enter the sign-up code.')
  code = v.code.trim(); info = await api.verifyInviteCode(code); step = 'account'; paint()
})
// Everyone registers and is logged in straight away (no OTP). An attendant also receives a permanent Login ID.
onSubmit($('f'), async (v) => {
  if (!v.name.trim() || !v.contact.trim()) throw new Error('Please fill in all fields.')
  if (v.password.length < 6) throw new Error('Password must be at least 6 characters.')
  if (as === 'owner') { const { token, user } = await api.register({ ...v, as }); setToken(token); localStorage.setItem('pb_me', JSON.stringify(user)); location.href = '/farm'; return }
  let res; try { res = await api.registerAttendant({ code, name: v.name, email: v.contact, password: v.password }) } catch (e) {
    if (/code|invite|expired/i.test(e.message)) { step = 'code'; paint(); showError($('cf').querySelector('.er'), e.message + ' Enter the code again.'); return }   // the server checks the code when the account is created
    throw e }
  const { token, user } = res
  setToken(token); localStorage.setItem('pb_me', JSON.stringify(user))
  ;['who', 'f', 'cf', 'foot'].forEach((i) => show(i, false)); $('ttl').textContent = ''; $('sub').textContent = ''; $('lid').textContent = user.loginId || '(not returned by the server)'; show('ok', true)
})
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('lid').textContent); $('copy').textContent = 'Copied ✓' } catch { /* user can select it */ } })
paint()

import { api, setToken } from './api.js'
import { $, onSubmit, passwordToggles, param } from './ui.js'
passwordToggles()
let as = param('as') === 'attendant' ? 'attendant' : 'owner'
const paint = () => {
  document.querySelectorAll('#who button').forEach((b) => { const on = b.dataset.t === as; b.classList.toggle('bg-brand', on); b.classList.toggle('text-white', on) })
  document.querySelector('label.lbl').textContent = as === 'owner' ? 'Email Address' : 'Login ID or Email'; $('f').contact.placeholder = as === 'owner' ? 'You@example.com' : 'ATT-K7M2Q9 or you@example.com'; $('f').contact.type = 'text'
  $('alt').innerHTML = as === 'owner' ? 'Need a farm account? <a href="/signup" class="font-bold text-brand">Sign Up</a>' : 'New attendant? <a href="/signup?as=attendant" class="font-bold text-brand">Sign up with your code</a>'
}
$('who').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { as = b.dataset.t; paint() } }); paint()
onSubmit($('f'), async (v) => {
  if (!v.contact.trim() || !v.password) throw new Error('Enter your email and password.')
  const { token, user } = await api.login({ ...v, as })
  setToken(token); localStorage.setItem('pb_me', JSON.stringify(user))
  location.href = user.role === 'attendant' ? '/my-dashboard' : '/overview'
})

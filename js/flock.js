import { api } from './api.js'
import { $, onSubmit, requireAuth } from './ui.js'
requireAuth()
let type = 'Layer'
$('types').addEventListener('click', (e) => { const c = e.target.closest('[data-t]'); if (!c) return
  type = c.dataset.t; document.querySelectorAll('#types .chip').forEach((x) => x.classList.toggle('chip-sel', x === c)) })
onSubmit($('f'), async (v) => {
  if (!v.name.trim() || !v.breed.trim() || !(+v.birds > 0)) throw new Error('Enter the batch number, breed and number of birds.')
  await api.createFlock({ type, name: v.name.trim(), breed: v.breed.trim(), birds: +v.birds, hatchDate: v.startDate })
  location.href = '/overview'
})

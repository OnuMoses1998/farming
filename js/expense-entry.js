import { api } from './api.js'
import { $, requireAuth, onSubmit } from './ui.js'
requireAuth()
let cat = 'Feed Cost'
$('cats').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; cat = b.dataset.t
  document.querySelectorAll('#cats button').forEach((x) => ['border-amber', 'bg-amber/15', 'text-amber'].forEach((c) => x.classList.toggle(c, x === b))) })
$('f').querySelector('button[type=submit]').classList.add('!bg-amber')
onSubmit($('f'), async (v) => {
  if (!(+v.amount > 0)) throw new Error('Enter the amount spent.')
  await api.addTransaction({ type: 'expense', category: cat, title: v.note.trim() || cat, party: '', amount: +v.amount })
  location.href = '/finance'
})

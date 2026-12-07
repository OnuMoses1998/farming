import { api } from './api.js'
import { $, requireAuth, onSubmit } from './ui.js'
import { money } from './money.js'
requireAuth()
let kind = 'egg', f = $('f')
const total = () => { $('total').textContent = money((+f.qty.value || 0) * (+f.price.value || 0)) }
$('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return
  kind = b.dataset.t; document.querySelectorAll('#tabs button').forEach((x) => { const on = x === b; x.classList.toggle('bg-brand', on); x.classList.toggle('text-white', on) })
  $('qL').textContent = kind === 'egg' ? 'Crates Sold' : 'Birds Sold'; $('pL').textContent = kind === 'egg' ? 'Unit Price (₦)' : 'Price per Bird (₦)'; f.qty.placeholder = kind === 'egg' ? '25' : '40'; total() })
f.addEventListener('input', total)
onSubmit(f, async (v) => {
  const qty = +v.qty, price = +v.price
  if (!(qty > 0) || !(price > 0)) throw new Error('Enter the quantity sold and the price.')
  await api.addTransaction({ type: 'sale', category: kind === 'egg' ? 'Egg Sales' : 'Bird Sales', title: kind === 'egg' ? `Egg Sale ( ${qty} Crates )` : `Bird Sale ( ${qty} Birds )`, party: v.buyer.trim() || 'Walk-in customer', amount: qty * price })
  location.href = '/finance'
})

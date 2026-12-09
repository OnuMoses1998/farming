import { api } from './api.js'
import { $, esc, requireAuth, me, showError } from './ui.js'
requireAuth()
const h = new Date().getHours()
$('hi').textContent = `Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, ${(me().name || 'there').split(' ')[0]}`
$('menuBtn').addEventListener('click', () => $('menu').classList.toggle('hidden'))
document.addEventListener('click', (e) => { if (!e.target.closest('#menu,#menuBtn')) $('menu').classList.add('hidden') })
api.getFarm().then((f) => { if (f.name) $('farm').textContent = f.name }).catch(() => {})

const renderOverview = () => api.getOverview().then((o) => {
  $('live').textContent = o.liveBirds.toLocaleString(); $('yield').textContent = o.eggYield.toLocaleString()
  $('feed').textContent = o.feedStock == null ? '—' : typeof o.feedStock === 'number' ? o.feedStock + ' kg' : o.feedStock
  $('mrate').textContent = o.mortalityRate
  $('feedUsed').textContent = (o.feedToday ?? 0) + ' kg'
  $('waterUsed').textContent = (o.waterToday ?? 0) + ' L'
  const e = o.eggs, pct = e.goal ? Math.round((e.collected / e.goal) * 100) : 0
  $('eggTotal').textContent = e.collected.toLocaleString(); $('eggGoal').textContent = e.goal.toLocaleString()
  $('eggPct').textContent = pct + '% Goal'; $('eggBar').style.width = Math.min(pct, 100) + '%'
  $('good').textContent = e.good; $('cracked').textContent = e.cracked; $('dirty').textContent = e.smallDirty
  const m = o.mortality
  $('mBirds').textContent = m.birds; $('mLimit').textContent = m.limit
  $('mBadge').textContent = (m.birds < m.limit ? 'Safe' : 'Over limit') + ' ( ' + o.mortalityRate + ' )'
  $('mBar').style.width = Math.min(100, (m.birds / m.limit) * 100) + '%'
  $('liv').textContent = m.livability; $('davg').textContent = m.dailyAvg; $('cause').textContent = m.cause
}).catch((e) => showError($('err'), e.message))

const renderNotes = () => api.listActivity().then((items) => {
  const recent = items.slice(0, 5)
  $('notesList').innerHTML = recent.length
    ? recent.map((a) => `<div class="rounded-lg bg-off/20 px-2.5 py-2 text-ink"><span class="mr-1.5">${a.who || '📝'}</span>${esc(a.text)}</div>`).join('')
    : 'No notes logged yet.'
}).catch(() => {})

$('addFeedBtn')?.addEventListener('click', async () => {
  const val = prompt('Enter feed stock added (in kg):', '50')
  if (val == null) return
  const kg = parseFloat(val)
  if (!kg || kg <= 0) return alert('Please enter a valid number greater than 0.')
  await api.addFeedStockKg(kg)
  renderOverview()
})

renderOverview()
renderNotes()

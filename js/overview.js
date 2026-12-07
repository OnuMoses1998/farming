import { api } from './api.js'
import { $, requireAuth, me, showError } from './ui.js'
requireAuth()
const h = new Date().getHours()
$('hi').textContent = `Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, ${(me().name || 'there').split(' ')[0]}`
$('menuBtn').addEventListener('click', () => $('menu').classList.toggle('hidden'))
document.addEventListener('click', (e) => { if (!e.target.closest('#menu,#menuBtn')) $('menu').classList.add('hidden') })
api.getFarm().then((f) => { if (f.name) $('farm').textContent = f.name }).catch(() => {})
api.getOverview().then((o) => {
  $('live').textContent = o.liveBirds.toLocaleString(); $('yield').textContent = o.eggYield.toLocaleString()
  $('feed').textContent = o.feedStock == null ? '—' : o.feedStock + ' Bags'; $('mrate').textContent = o.mortalityRate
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

import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
import { money, summary, dayLabel } from './money.js'
requireAuth()
api.listTransactions().then((all) => {
  const s = summary(all)
  $('net').textContent = money(s.net); $('inc').textContent = money(s.income); $('exp').textContent = money(s.expense); $('pl').textContent = s.net >= 0 ? 'Profitable' : 'Loss'
  $('egg').textContent = money(s.eggs); $('feedc').textContent = money(s.feed)
  $('eggBar').style.width = (s.income ? Math.min(100, (s.eggs / s.income) * 100) : 0) + '%'; $('feedBar').style.width = (s.income ? Math.min(100, (s.feed / s.income) * 100) : 0) + '%'
  const recent = all.map((t, i) => [t, i]).sort((a, b) => b[0].date.localeCompare(a[0].date) || b[1] - a[1]).slice(0, 6).map((x) => x[0])
  $('list').innerHTML = recent.map((t) => `<div class="flex items-center justify-between border-t border-edge px-3.5 py-2.5"><div class="min-w-0"><div class="truncate text-sm font-semibold">${esc(t.title)}</div>
    <div class="text-xs text-muted">${esc(t.party || t.category)} <span class="text-brand">●</span> ${esc(dayLabel(t.date))}</div></div>
    <b class="ml-2 flex-none text-sm ${t.type === 'sale' ? 'text-brand' : 'text-red-600'}">${t.type === 'sale' ? '+' : '−'}${money(t.amount)}</b></div>`).join('') || '<p class="px-3.5 pb-3.5 pt-2 text-sm text-muted">No transactions yet. Record a sale or an expense.</p>'
}).catch((e) => showError($('err'), e.message))

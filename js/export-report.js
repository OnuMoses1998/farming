import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
import { money, summary, periodLabel } from './money.js'
requireAuth()
let fmt = 'PDF', farm = 'Your farm', s = { list: [], income: 0, expense: 0, net: 0 }
const LABEL = { PDF: 'Download & Share PDF', 'Excel CSV': 'Download Excel CSV', WhatsApp: 'Share on WhatsApp' }
const paint = () => { $('tag').textContent = fmt === 'Excel CSV' ? 'CSV' : fmt; $('go').textContent = LABEL[fmt]; $('farm').textContent = farm; $('per').textContent = periodLabel()
  $('inc').textContent = money(s.income); $('exp').textContent = money(s.expense); $('net').textContent = money(s.net) }
$('fmts').addEventListener('click', (e) => { const c = e.target.closest('[data-t]'); if (!c) return; fmt = c.dataset.t
  document.querySelectorAll('#fmts .chip').forEach((x) => x.classList.toggle('chip-sel', x === c)); paint() })
const summaryText = () => `Monthly Profit & Loss Statement\n${farm} • ${periodLabel()}\nGross income: ${money(s.income)}\nTotal expense: ${money(s.expense)}\nNet profit: ${money(s.net)}`
const csv = () => { const q = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"'
  const rows = [['Date', 'Type', 'Category', 'Description', 'Party', 'Amount (NGN)'], ...s.list.map((t) => [t.date, t.type === 'sale' ? 'Income' : 'Expense', t.category, t.title, t.party, t.amount]), [], ['', '', '', 'Gross income', '', s.income], ['', '', '', 'Total expense', '', s.expense], ['', '', '', 'Net profit', '', s.net]]
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })), download: 'poultrybook-profit-loss.csv' }); a.click() }
const pdf = () => { const w = window.open('', '_blank'); if (!w) throw new Error('Allow pop-ups for this site, then try again.')
  w.document.write(`<!doctype html><title>Profit & Loss</title><style>body{font-family:system-ui,sans-serif;padding:28px;color:#14201a}table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px}td,th{padding:6px 4px;border-bottom:1px solid #ddd;text-align:left}.r{text-align:right}h1{margin:0;font-size:22px}.m{color:#666}.big{font-size:18px;font-weight:700;color:#1b6b3a}</style>
    <h1>Monthly Profit &amp; Loss Statement</h1><p class="m">${esc(farm)} • ${esc(periodLabel())}</p>
    <p>Gross income: <b>${money(s.income)}</b><br>Total expense: <b>${money(s.expense)}</b><br>Net profit: <span class="big">${money(s.net)}</span></p>
    <table><tr><th>Date</th><th>Description</th><th>Party</th><th class="r">Amount</th></tr>${s.list.map((t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.title)}</td><td>${esc(t.party)}</td><td class="r">${t.type === 'sale' ? '+' : '−'}${money(t.amount)}</td></tr>`).join('')}</table>`)
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300) }
$('go').addEventListener('click', () => { try { showError($('err'), ''); if (fmt === 'PDF') pdf(); else if (fmt === 'Excel CSV') csv(); else window.open('https://wa.me/?text=' + encodeURIComponent(summaryText()), '_blank') } catch (x) { showError($('err'), x.message) } })
Promise.all([api.getFarm().catch(() => ({})), api.listTransactions()]).then(([f, tx]) => { farm = f.name || 'Your farm'; s = summary(tx); paint() }).catch((e) => showError($('err'), e.message)); paint()

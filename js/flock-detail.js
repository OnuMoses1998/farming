import { api } from './api.js'
import { $, esc, requireAuth, param, showError, isOwner } from './ui.js'
import { dueNow } from './vax.js'
requireAuth()
const id = param('id'); $('edit').href = '/flock-new?id=' + encodeURIComponent(id || ''); $('log').href = '/daily-log?flock=' + encodeURIComponent(id || ''); $('history').href = '/log-history?flock=' + encodeURIComponent(id || '')
Promise.all([api.getFlock(id), api.listVaccines()]).then(([f, vax]) => {
  const sold = /sold/i.test(f.status); $('sold').classList.toggle('hidden', sold || !isOwner()); $('name').textContent = f.name + (sold ? ' (sold)' : ''); $('sub').textContent = `${f.pen || '—'} · ${f.weeks} Weeks · ${f.type}`
  $('birds').textContent = Number(f.birds).toLocaleString(); $('loss').textContent = f.loss + ' birds'; $('output').textContent = f.output; $('feed').textContent = f.feed || '—'
  const mine = vax.filter((v) => String(v.flockId) === String(id) && v.status !== 'administered').sort((a, b) => a.date.localeCompare(b.date))
  $('due').classList.toggle('hidden', !mine.some(dueNow)); if (mine[0]) $('remind').href = '/vaccine-reminder?id=' + encodeURIComponent(mine[0].id)
  const rows = Object.entries(f.metrics && typeof f.metrics === 'object' ? f.metrics : {}).filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v))
  $('metrics').innerHTML = rows.length ? `<h2 class="mb-2 mt-3 font-bold">Metrics</h2><div class="card2 text-sm">${rows.map(([k, v]) => `<div class="flex justify-between py-1"><span class="text-muted">${esc(k.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').replace(/^./, (c) => c.toUpperCase()))}</span><b>${esc(v)}</b></div>`).join('')}</div>` : ''
}).catch((e) => showError($('err'), e.message))
$('sold').addEventListener('click', async () => { if (!confirm('Mark this flock as sold? It will no longer appear in the daily log.')) return
  try { await api.updateFlockStatus(id, 'SOLD'); location.reload() } catch (e) { showError($('err'), e.message) } })

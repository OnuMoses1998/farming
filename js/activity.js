import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
requireAuth()
api.listActivity().then((l) => { $('list').innerHTML = l.map((a) => `<div class="rowc"><span class="ico !h-11 !w-11 text-2xl">${esc(a.who)}</span><span class="flex-1 text-[13px] font-semibold">${esc(a.text)}${a.time ? `<span class="block text-[11px] font-normal text-muted">${esc(new Date(a.time).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</span>` : ''}</span>
  <span class="flex gap-1.5">${(a.icons || []).map((i) => `<span class="ico !h-8 !w-8 !text-sm">${esc(i)}</span>`).join('')}</span></div>`).join('') || '<p class="text-center text-sm text-muted">No activity yet</p>' })
  .catch((e) => showError($('err'), e.message))

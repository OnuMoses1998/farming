import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
requireAuth()
const icons = ['👥', '💉', '💊', '📋']
api.listRoles().then((l) => { $('list').innerHTML = l.map((r, i) => `<div class="card2 !p-3"><div class="flex gap-3"><span class="ico">${icons[i % icons.length]}</span><div class="min-w-0 flex-1"><div class="text-sm font-bold">${esc(r.name)}</div>
  <div class="text-xs text-muted">${esc(r.description || '')}</div></div></div><div class="text-right"><a href="/role-form?id=${encodeURIComponent(r.id)}" class="text-xs font-semibold text-brand">Edit</a></div></div>`).join('')
  || '<p class="text-center text-sm text-muted">No roles yet. Add one above.</p>' }).catch((e) => showError($('err'), e.message))

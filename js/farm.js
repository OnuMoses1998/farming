import { api } from './api.js'
import { $, onSubmit, requireAuth } from './ui.js'
requireAuth()
onSubmit($('f'), async (v) => {
  if (!v.name.trim() || !v.location.trim() || !(+v.birds > 0)) throw new Error('Fill in all fields with a valid bird count.')
  await api.createFarm({ ...v, birds: +v.birds }); location.href = '/flock'
})

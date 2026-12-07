import { api, today } from './api.js'
import { onSubmit, requireAuth, param } from './ui.js'
requireAuth()
const id = param('id'), f = document.getElementById('f')
if (id) {
  document.querySelector('h1').textContent = 'Edit Flock'; f.querySelector('button[type=submit]').textContent = 'Save changes'
  api.getFlock(id).then((x) => { f.name.value = x.name || ''; f.type.value = x.type; f.housing.value = x.pen || ''; f.birds.value = x.birds; f.feed.value = x.feed || '' }).catch(() => location.replace('/flocks'))
}
onSubmit(f, async (v) => {
  if (!v.name.trim() || !(+v.birds > 0)) throw new Error('Enter a batch title and a valid bird quantity.')
  const d = { name: v.name.trim(), type: v.type, birds: +v.birds, housing: v.housing.trim(), feed: v.feed.trim() }
  if (id) await api.updateFlock(id, d); else await api.createFlock({ ...d, hatchDate: today() })
  location.href = id ? '/flock-detail?id=' + encodeURIComponent(id) : '/flocks'
})

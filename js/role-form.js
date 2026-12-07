import { api } from './api.js'
import { $, requireAuth, onSubmit, param, showError } from './ui.js'
requireAuth()
const id = param('id'), f = $('f'), err = () => f.querySelector('.er'); let cur = null
if (id) {
  $('ttl').textContent = 'Edit Role'; $('del').classList.remove('hidden')
  api.listRoles().then((l) => { cur = l.find((r) => String(r.id) === id); if (!cur) return location.replace('/roles'); f.name.value = cur.name; f.description.value = cur.description || '' })
    .catch((e) => showError(err(), e.message))
}
onSubmit(f, async (v) => {
  if (!v.name.trim()) throw new Error('Enter a role name.')
  const d = { name: v.name.trim(), description: v.description.trim() }
  if (cur) await api.updateRole(cur.id, d); else await api.addRole(d)
  location.href = '/roles'
})
$('del').addEventListener('click', async () => {
  try {
    const n = (await api.listAttendants()).filter((a) => (a.role || '').toLowerCase() === cur.name.toLowerCase()).length
    if (n) return showError(err(), cur.name + ' is assigned to ' + n + ' attendant(s). Reassign them first.')
    if (!confirm('Delete role "' + cur.name + '"?')) return
    await api.removeRole(cur.id); location.href = '/roles'
  } catch (x) { showError(err(), x.message) }
})

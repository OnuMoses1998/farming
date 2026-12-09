// API LAYER: every call to the backend lives here.
// Endpoints from the PoultryBook Postman collection are real. Everything the server does not have yet
// (attendants, roles, alerts, password change...) is kept on the device so the app still works end to end.
import { API_URL, BIRD_TYPE_IDS } from './config.js'
import './pwa.js'
const BASE = (API_URL || '').replace(/\/$/, '')
const LIVE = !!BASE
export const isLive = false
if (LIVE && !sessionStorage.getItem('pb_woke')) { sessionStorage.setItem('pb_woke', '1'); fetch(BASE + '/health').catch(() => {}) }   // wakes the free server early
export const membersLimited = false   // true: the server has no endpoint to switch an attendant off or remove one yet
const TK = 'pb_token'
export const getToken = () => localStorage.getItem(TK)
export const setToken = (t) => (t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK))

// ---------- helpers ----------
const db = (k, def) => { try { return JSON.parse(localStorage.getItem('pb_' + k)) ?? def } catch { return def } }
const save = (k, v) => localStorage.setItem('pb_' + k, JSON.stringify(v))
const wait = (v) => new Promise((r) => setTimeout(() => r(v), 250))
export const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16) }))
export const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
export const today = () => ymd(new Date())
const shift = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d) }
const daysTo = (d) => Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 864e5)
const me = () => { try { return JSON.parse(localStorage.getItem('pb_me') || '{}') } catch { return {} } }
const ukey = (k) => k + ':' + (me().id || 'anon')            // data saved per user, so accounts never mix
const udb = (k, d) => db(ukey(k), d), usave = (k, v) => save(ukey(k), v)
const lk = (k) => (LIVE ? ukey(k) : k)                      // device-only data is also kept per user when a server is used
const deviceId = () => { let d = localStorage.getItem('pb_device'); if (!d) { d = 'web-' + uuid().slice(0, 8); localStorage.setItem('pb_device', d) } return d }
const unwrap = (r) => (r && r.data !== undefined ? r.data : r)
const unlist = (r) => { const x = unwrap(r); return Array.isArray(x) ? x : x?.items || x?.rows || x?.flocks || x?.data || [] }
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'   // no 0 / O / 1 / I, so codes are easy to read out loud
const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ALPHA[b % ALPHA.length]).join('')
const normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
const missing = (e, ep) => (e.status === 404 || e.status === 405 ? new Error(`The server does not have this endpoint yet (${ep}).`) : e)
const accounts = () => db('accounts', []), saveAcc = (l) => save('accounts', l)   // demo accounts (device only)
const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('')

const PUBLIC = /^\/(auth\/(login|register|register-attendant|forgot-password|reset-password)|invites\/verify|health)$/   // public calls never send a (possibly stale) login token
async function http(method, path, body) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000)   // free servers can take ~1 min to wake up
  let res
  try {
    res = await fetch(BASE + path, { method, signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', ...(getToken() && !PUBLIC.test(path) && { Authorization: 'Bearer ' + getToken() }) },
      body: body ? JSON.stringify(body) : undefined })
  } catch (e) {
    const err = new Error(e.name === 'AbortError' ? 'The server is taking too long (it may be waking up). Please try again.' : 'Cannot reach the server. Check your internet connection.')
    err.network = true; throw err
  } finally { clearTimeout(timer) }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && getToken() && !PUBLIC.test(path) && !path.startsWith('/auth/')) {   // an expired session (not a public call such as the sign-up code check)
    setToken(null); localStorage.removeItem('pb_me')
    location.replace(location.pathname.endsWith('.html') ? '/login.html' : '/login'); throw new Error('Session expired. Please log in again.')
  }
  if (!res.ok) {
    const err = new Error(data.message || data.error || data.errors?.[0]?.message || (res.status === 403 ? 'You do not have permission to do that.' : 'Request failed (' + res.status + ')'))
    err.status = res.status; throw err
  }
  return data
}

// ---------- demo data (only when no server is configured) ----------
const DEMO = !LIVE
const tl = [{ label: 'Vaccine Dose', icon: '💉' }, { label: 'Vet Visit', icon: '🩺' }, { label: 'Medication Applied', icon: '💊' }, { label: 'Hatched eggs', icon: '🥚' }]
const seed = DEMO ? [
  { id: 1, name: 'Iyke Daniels', role: 'Farm attendant', active: true, shiftLead: true },
  { id: 2, name: 'Grace Benji', role: 'Vaccination Attendant', active: true },
  { id: 3, name: 'Barry Donnel', role: 'Medication Attendant', active: false },
  { id: 4, name: 'Smith Paula', role: 'Broiler & Feeder Attendant', active: false }] : []
const seedRoles = [
  { id: 1, name: 'Farm Attendant', description: 'Handles daily farm activities' },
  { id: 2, name: 'Vaccination Attendant', description: 'Records and manages vaccinations' },
  { id: 3, name: 'Medication Attendant', description: 'Tracks farm medication activities' },
  { id: 4, name: 'Shift Leads', description: 'Supervises attendants and shifts' }]
const seedFlocks = DEMO ? [
  { id: 1, name: 'Layer Batch 01', type: 'Layer', pen: 'Pen House A', weeks: 28, birds: 2180, loss: 6, output: '89.4%', status: 'Active', breed: 'Isa Brown', hatchDate: '2026-05-10', notes: '', feed: 'Layer Mash', timeline: tl },
  { id: 2, name: 'Layer Batch 02', type: 'Layer', pen: 'Pen House B', weeks: 32, birds: 1140, loss: 4, output: '85.2%', status: 'Low Feed', breed: 'Isa Brown', hatchDate: '2026-04-12', notes: '', feed: 'Grower Mash', timeline: tl },
  { id: 3, name: 'Broiler Batch 01', type: 'Broiler', pen: 'Pen House C', weeks: 14, birds: 950, loss: 5, output: '2.45', status: 'Harvest Ready', breed: 'Ross 305', hatchDate: '2026-08-20', notes: '', feed: 'Starter Mash', timeline: tl }] : []
const seedAlerts = DEMO ? [
  { id: 1, level: 'Critical', title: 'Newcastle Vaccine Due Tomorrow', body: 'Administer Lasota booster via drinking water for broiler batch 02 in Pen C', time: '2 hours ago' },
  { id: 2, level: 'Warning', title: 'Low Layer Mash Stock ( 9 Bags )', body: 'Store 01 has less than 2 days supply left for Pen A and Pen B layers', time: '25 mins ago' },
  { id: 3, level: 'Info', title: 'Afternoon Heat Stress Check', body: 'Pen House C reached 31° C. Refresh cool water and add electrolytes', time: 'Today, 1:15 PM' }] : []
const seedActivity = DEMO ? [
  { id: 1, who: '🧑🏽', text: 'Vaccine due for flock in house 2', icons: ['💉', '👥'] },
  { id: 2, who: '👩🏾', text: 'Dose confirmed: site entry saved', icons: ['🔔', '📅'] },
  { id: 3, who: '👱‍♀️', text: 'Mortality Log: 2 Birds Recorded', icons: ['💚', '🧾'] },
  { id: 4, who: '🧔🏻', text: 'New Flock Added Via Quick Form', icons: ['➕', '💬'] },
  { id: 5, who: '🧑🏽‍🦱', text: 'Health Score dropped', icons: ['💧', '📍'] }] : []

const mday = (n) => { const d = shift(n), m = today().slice(0, 8) + '01'; return d < m ? m : d }
const seedTx = DEMO ? [
  { id: 't1', type: 'sale', category: 'Egg Sales', title: 'Egg Sale ( 32 Crates )', party: 'Enugu Central Depot', amount: 153000, date: today() },
  { id: 't2', type: 'expense', category: 'Feed Cost', title: 'Feed Cost ( 6 Bags Layer Mash )', party: 'Vital Feeds Distributor', amount: 102000, date: today() },
  { id: 't3', type: 'sale', category: 'Egg Sales', title: 'Egg Sales ( 28 Crates )', party: 'Grace Bakery & Mart', amount: 135000, date: mday(-1) },
  { id: 't4', type: 'expense', category: 'Medication', title: 'Medication & Multivitamins', party: 'Agrivet Clinic', amount: 18500, date: mday(-3) },
  { id: 't5', type: 'sale', category: 'Bird Sales', title: 'Bird Sale ( 40 Birds )', party: 'Mama Nkechi Wholesale', amount: 97500, date: mday(-2) }] : []
const seedVax = DEMO ? [
  { id: 'v1', name: 'Newcastle ( Lasota Booster )', flockId: 3, flockName: 'Broiler Batch 01', date: shift(1), note: '1 Vial per 200 birds in drinking water. Withdraw chlorinated water 2 hours prior.', status: 'scheduled' },
  { id: 'v2', name: 'Infectious Bursal ( Gumboro )', flockId: 1, flockName: 'Layer Batch 01', date: shift(5), note: 'Oral via chlorine-free water', status: 'scheduled' },
  { id: 'v3', name: 'Fowl Pox Wing - Web', flockId: 2, flockName: 'Layer Batch 02', date: shift(-16), note: '0.01ml wing-web stab', status: 'administered' }] : []

const seedLogs = DEMO ? [
  { id: 'l1', uuid: 'l1', flockId: 1, date: today(), eggsGood: 520, eggsCracked: 12, eggsSmall: 8, eggsDirty: 5, feedKg: 240, waterL: 410, mortality: 1, cause: 'Heat stress', medicationNote: '', createdAt: Date.now() - 2 * 36e5, createdBy: 'demo-owner' },
  { id: 'l2', uuid: 'l2', flockId: 1, date: shift(-1), eggsGood: 540, eggsCracked: 9, eggsSmall: 6, eggsDirty: 3, feedKg: 238, waterL: 400, mortality: 0, cause: '', medicationNote: 'Vitamins in water', createdAt: Date.now() - 26 * 36e5, createdBy: 'demo-owner' },
  { id: 'l3', uuid: 'l3', flockId: 1, date: shift(-3), eggsGood: 515, eggsCracked: 14, eggsSmall: 7, eggsDirty: 6, feedKg: 236, waterL: 395, mortality: 2, cause: 'Disease', medicationNote: '', createdAt: Date.now() - 74 * 36e5, createdBy: 'demo-owner' },
  { id: 'l4', uuid: 'l4', flockId: 3, date: today(), eggsGood: 0, eggsCracked: 0, eggsSmall: 0, eggsDirty: 0, feedKg: 120, waterL: 200, mortality: 1, cause: 'Unknown', medicationNote: '', createdAt: Date.now() - 3 * 36e5, createdBy: 'demo-owner' }] : []

// ---------- local (device) implementation ----------
const mock = {
  register: async (d) => {
    const email = String(d.contact || '').trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Enter a valid email address.')
    if (!d.name?.trim() || (d.password || '').length < 6) throw new Error('Enter your name and a password of at least 6 characters.')
    if (accounts().some((a) => a.email === email)) throw new Error('This email is already registered.')
    const salt = uuid(), a = { id: uuid(), name: d.name.trim(), email, salt, hash: await sha(salt + d.password), memberOf: null }
    saveAcc([...accounts(), a]); return wait({ token: 'mock', user: { id: a.id, name: a.name, email, contact: email, role: 'owner' } })
  },
  login: async (d) => {
    const raw = String(d.contact || '').trim(), email = raw.toLowerCase(), a = accounts().find((x) => x.email === email || (x.loginId && x.loginId === raw.toUpperCase()))
    if (a) {
      if ((await sha(a.salt + d.password)) !== a.hash) throw new Error('Incorrect login or password.')
      if (a.memberOf) {
        if (d.as !== 'attendant') throw new Error('This is an attendant account. Use the Attendant tab to log in.')
        if (a.active === false) throw new Error('Your account is switched off. Please contact your farm owner.')
        return wait({ token: 'mock-att', user: { id: a.id, name: a.name, email: a.email, contact: a.email, role: 'attendant', ownerId: a.memberOf, permissions: a.permissions, loginId: a.loginId, title: a.title } })
      }
      if (d.as === 'attendant') throw new Error('This is a farm owner account. Use the Farm Owner tab to log in.')
      return wait({ token: 'mock', user: { id: a.id, name: a.name, email, contact: email, role: 'owner' } })
    }
    if (d.as === 'attendant') throw new Error('No attendant account was found. Sign up with the code from your farm owner.')
    return wait({ token: 'mock', user: { ...db(lk('user'), { name: 'Farmer' }), contact: d.contact, role: 'owner' } })   // demo convenience: unknown owners can still log in
  },
  // Same behaviour as the server: the reset token comes straight back in the response
  forgotPassword: async (d) => { const email = String(typeof d === 'string' ? d : d.contact || '').trim().toLowerCase(); if (!email) throw new Error('Enter your email address.'); const token = uuid(); save('reset:' + token, { email, exp: Date.now() + 9e5 }); return wait({ token }) },
  resetPassword: async ({ token, newPassword }) => {
    const r = db('reset:' + token, null); if (!r || r.exp < Date.now()) throw new Error('This reset has expired. Please start again.')
    if ((newPassword || '').length < 6) throw new Error('Password must be at least 6 characters.')
    const l = accounts(), i = l.findIndex((a) => a.email === r.email)
    if (i >= 0) { const salt = uuid(); l[i] = { ...l[i], salt, hash: await sha(salt + newPassword) }; saveAcc(l) }
    localStorage.removeItem('pb_reset:' + token); return wait({})
  },
  createFarm: async (d) => { save(lk('farm'), d); return wait(d) },
  getFarm: async () => wait(db(lk('farm'), { name: '', location: '', birds: 0 })),
  updateFarm: async (d) => { save(lk('farm'), { ...db(lk('farm'), {}), ...d }); return wait(db(lk('farm'), {})) },
  listAttendants: async () => wait(db(lk('att'), seed).map(({ salt, hash, ...a }) => a)),
  // --- owner: sign-up codes ---
  createInvite: async (d) => {
    const code = rnd(8), inv = { id: uuid(), code, title: d.title, permissions: d.permissions || [], owner: me().id || 'owner', status: 'pending', createdAt: Date.now(), exp: Date.now() + 48 * 36e5 }
    save('inv', [...db('inv', []), inv]); return wait({ id: inv.id, code, title: inv.title, expiresAt: inv.exp })
  },
  listInvites: async () => wait(db('inv', []).filter((i) => i.status === 'pending' && i.exp > Date.now()).map(({ code, ...i }) => ({ ...i, expiresAt: i.exp }))),
  revokeInvite: async (id) => { save('inv', db('inv', []).filter((i) => i.id !== id)); return wait({}) },
  // --- attendant: check the code, then create the account (the server issues the permanent Login ID) ---
  verifyInviteCode: async (code) => {
    const i = db('inv', []).find((x) => x.code === normCode(code) && x.status === 'pending')
    if (!i || i.exp < Date.now()) throw new Error('That code is not valid or has expired. Ask your farm owner for a new one.')
    return wait({ valid: true, title: i.title, farmName: db('farm', {}).name || 'the farm' })
  },
  registerAttendant: async ({ code, name, email, password }) => {
    const em = String(email || '').trim().toLowerCase(), invs = db('inv', []), i = invs.find((x) => x.code === normCode(code) && x.status === 'pending')
    if (!i || i.exp < Date.now()) throw new Error('That code is not valid or has expired. Ask your farm owner for a new one.')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) throw new Error('Enter a valid email address.')
    if (!name?.trim() || (password || '').length < 6) throw new Error('Enter your name and a password of at least 6 characters.')
    if (accounts().some((a) => a.email === em)) throw new Error('This email is already registered.')
    let loginId; do { loginId = 'ATT-' + rnd(6) } while (accounts().some((a) => a.loginId === loginId))
    const salt = uuid(), a = { id: uuid(), name: name.trim(), email: em, salt, hash: await sha(salt + password), memberOf: i.owner, active: true, permissions: i.permissions, title: i.title, loginId }
    saveAcc([...accounts(), a]); save('inv', invs.map((x) => (x.id === i.id ? { ...x, status: 'used' } : x)))
    save('att', [...db('att', seed), { id: a.id, name: a.name, email: em, loginId, role: i.title, permissions: i.permissions, active: true }])
    return wait({ token: 'mock-att', user: { id: a.id, name: a.name, email: em, contact: em, role: 'attendant', ownerId: i.owner, permissions: i.permissions, loginId, title: i.title } })
  },
  updateAttendant: async (id, d) => { const l = db(lk('att'), seed).map((a) => (a.id === id ? { ...a, ...d } : a)); save(lk('att'), l); if ('active' in d) saveAcc(accounts().map((x) => (x.id === id ? { ...x, active: d.active } : x))); return wait(l.find((a) => a.id === id)) },
  removeAttendant: async (id) => { save(lk('att'), db(lk('att'), seed).filter((a) => a.id !== id)); saveAcc(accounts().map((x) => (x.id === id ? { ...x, memberOf: null } : x))); return wait({}) },
  listRoles: async () => wait(db(lk('roles'), seedRoles)),
  addRole: async (d) => {
    const l = db(lk('roles'), seedRoles)
    if (l.some((r) => r.name.toLowerCase() === d.name.toLowerCase())) throw new Error('That role already exists.')
    const r = { id: Date.now(), name: d.name, description: d.description || '' }; save(lk('roles'), [...l, r]); return wait(r) },
  updateRole: async (id, d) => { save(lk('roles'), db(lk('roles'), seedRoles).map((r) => (r.id === id ? { ...r, ...d } : r))); return wait({}) },
  removeRole: async (id) => { save(lk('roles'), db(lk('roles'), seedRoles).filter((r) => r.id !== id)); return wait({}) },
  updateProfile: async (d) => { const u = { ...db(lk('user'), {}), ...d }; save(lk('user'), u); return wait(u) },
  changePassword: async (d) => {
    const l = accounts(), i = l.findIndex((a) => a.id === me().id)
    if (i >= 0) { if ((await sha(l[i].salt + (d.currentPassword ?? d.oldPassword))) !== l[i].hash) throw new Error('The old password is not correct.'); const salt = uuid(); l[i] = { ...l[i], salt, hash: await sha(salt + d.newPassword) }; saveAcc(l) }
    return wait({})
  },
  updateSecurity: async (d) => { save(lk('security'), d); return wait(d) },
  createFlock: async (d) => { const f = { id: Date.now(), name: d.name || d.breed || 'New Flock', type: d.type || 'Layer', pen: d.housing || '', weeks: 0, birds: +d.birds || 0, loss: 0, output: '—', status: 'Active', breed: d.breed || '', hatchDate: d.hatchDate || today(), notes: d.notes || '', feed: d.feed || '', timeline: tl }; save(lk('flocks'), [...db(lk('flocks'), seedFlocks), f]); return wait(f) },
  listFlocks: async () => wait(db(lk('flocks'), seedFlocks)),
  getFlock: async (id) => { const f = db(lk('flocks'), seedFlocks).find((x) => String(x.id) === String(id)); if (!f) throw new Error('Flock not found'); return wait(f) },
  updateFlock: async (id, d) => { const l = db(lk('flocks'), seedFlocks).map((x) => (String(x.id) === String(id) ? { ...x, ...d, pen: d.housing ?? x.pen, birds: +d.birds || x.birds } : x)); save(lk('flocks'), l); return wait(l.find((x) => String(x.id) === String(id))) },
  getOverview: async () => wait({ liveBirds: db(lk('flocks'), seedFlocks).reduce((n, f) => n + f.birds, 0), eggYield: 980, feedStock: 42, mortalityRate: '0.35%',
    eggs: { collected: 980, goal: 1200, good: 945, cracked: 25, smallDirty: 10 }, mortality: { birds: 17, limit: 35, livability: '99.65%', dailyAvg: '2.4 / day', cause: 'Heat' } }),
  listAlerts: async () => wait(db(lk('alerts'), seedAlerts).filter((a) => !a.resolved)),
  resolveAlert: async (id) => { save(lk('alerts'), db(lk('alerts'), seedAlerts).map((a) => (a.id === id ? { ...a, resolved: true } : a))); return wait({}) },
  saveLog: async (d) => { save(lk('logs'), [...db(lk('logs'), seedLogs), { ...d, id: d.uuid, createdAt: Date.now(), createdBy: me().id }]); return wait(d) },
  syncLogs: async (list) => { save(lk('logs'), [...db(lk('logs'), seedLogs), ...list.map((d) => ({ ...d, id: d.uuid, createdAt: Date.now(), createdBy: me().id }))]); return wait({}) },
  listActivity: async () => wait(seedActivity),
  listLogs: async (flockId) => wait(db(lk('logs'), seedLogs).filter((l) => String(l.flockId) === String(flockId)).sort((a, b) => b.createdAt - a.createdAt)),
  updateLog: async (id, d) => { const l = db(lk('logs'), seedLogs).map((x) => (x.id === id ? { ...x, ...d, editedAt: Date.now(), editedBy: me().id } : x)); save(lk('logs'), l); return wait(l.find((x) => x.id === id)) },
  updateFlockStatus: async (id, status) => { save(lk('flocks'), db(lk('flocks'), seedFlocks).map((f) => (String(f.id) === String(id) ? { ...f, status: status.charAt(0) + status.slice(1).toLowerCase() } : f))); return wait({}) },
  refreshMe: async () => wait(me()),
  listTransactions: async () => wait(db(lk('tx'), seedTx)),
  addTransaction: async (d) => { const t = { id: uuid(), date: today(), ...d, amount: +d.amount }; save(lk('tx'), [...db(lk('tx'), seedTx), t]); return wait(t) },
  listVaccines: async () => wait(db(lk('vax'), seedVax)),
  addVaccine: async (d) => { const v = { id: uuid(), status: 'scheduled', ...d }; save(lk('vax'), [...db(lk('vax'), seedVax), v]); return wait(v) },
  updateVaccine: async (id, d) => { const l = db(lk('vax'), seedVax).map((v) => (String(v.id) === String(id) ? { ...v, ...d } : v)); save(lk('vax'), l); return wait(l.find((v) => String(v.id) === String(id))) },
}

// ---------- real server (Postman collection) ----------
const farmOf = (f) => ({ id: f.id, name: f.name || '', location: f.location || '' })
async function liveFarm() {
  const r = unwrap(await http('GET', '/farms'))
  const list = Array.isArray(r) ? r : r?.farms || r?.items || r?.rows || (r?.id ? [r] : [])
  const f = list.find((x) => String(x.id) === String(udb('farmId', ''))) || list[0]
  if (!f) return { id: null, name: '', location: '' }
  usave('farmId', f.id); return farmOf(f)
}
const farmId = async () => udb('farmId', '') || (await liveFarm()).id || Promise.reject(new Error('Create your farm first.'))
let birdTypes = null
const birdTypeId = async (type) => {
  try { birdTypes = birdTypes || unlist(await http('GET', '/bird-types')) } catch { birdTypes = [] }
  const want = String(type || 'Layer').toLowerCase()
  return (birdTypes.find((b) => String(b.name || b.label || '').toLowerCase().startsWith(want)) || {}).id || BIRD_TYPE_IDS[type] || BIRD_TYPE_IDS.Layer
}
const mergeSummary = (o, s) => {
  if (!s || typeof s !== 'object') return o
  const n = (...k) => { for (const x of k) if (typeof s[x] === 'number') return s[x] }
  const live = n('totalBirds', 'liveBirds', 'totalLiveBirds', 'totalQuantity', 'currentBirds'), eggs = n('eggsToday', 'todayEggs', 'eggsCollectedToday', 'totalEggsToday'), feed = n('feedStock', 'feedStockBags', 'feedInStock'), rate = n('mortalityRate', 'mortalityRatePercent')
  return { ...o, ...(live != null && { liveBirds: live }), ...(eggs != null && { eggYield: eggs, eggs: { ...o.eggs, collected: eggs } }), ...(feed != null && { feedStock: feed }), ...(rate != null && { mortalityRate: rate + '%' }) }
}
const logOf = (x) => ({
  id: x.id, flockId: x.flockId, date: String(x.logDate ?? x.date ?? '').slice(0, 10),
  eggsGood: x.eggsGood ?? 0, eggsCracked: x.eggsCracked ?? 0, eggsSmall: x.eggsSmall ?? 0, eggsDirty: x.eggsDirty ?? 0,
  feedKg: x.feedQuantity ?? 0, waterL: x.waterQuantity ?? 0, mortality: x.mortalityCount ?? 0,
  cause: x.mortalityCause ?? '', medicationNote: x.medicationNote ?? '',
  createdAt: x.createdAt ?? x.created_at ?? x.logDate, createdBy: x.createdById ?? x.createdBy?.id ?? x.createdBy ?? x.userId, editedAt: x.updatedAt
})
const actOf = (a) => ({ id: a.id, who: '📝', text: a.message ?? a.description ?? a.title ?? a.action ?? a.type ?? 'Activity', icons: [], time: a.createdAt ?? a.created_at })
const memOf = (m) => ({
  id: m.id, userId: m.userId ?? m.user?.id, name: m.name ?? m.user?.name ?? m.user?.email ?? 'Attendant',
  email: m.email ?? m.user?.email ?? '', contact: m.email ?? m.user?.email ?? '',
  roleOnFarm: m.roleOnFarm ?? m.role, role: m.title ?? m.jobTitle ?? 'Attendant',
  loginId: m.permanentId ?? m.user?.permanentId ?? m.loginId ?? m.user?.loginId ?? '',
  permissions: m.permissions ?? [], active: m.active !== false && m.status !== 'INACTIVE'
})
const txOf = (x, kind) => ({
  id: x.id, type: kind, category: x.category ?? x.saleType ?? (kind === 'sale' ? 'Sales' : 'Expense'),
  title: x.note || (kind === 'sale' ? `${x.saleType || 'Sale'}${x.quantity ? ` (${x.quantity} ${x.unit || ''})` : ''}` : x.category || 'Expense'),
  party: x.party || x.note || '', amount: +(x.amount ?? 0), date: String(x.saleDate ?? x.expenseDate ?? x.date ?? today()).slice(0, 10)
})
const vaxOf = (v) => {
  const done = v.isCompleted === true || !!v.completedAt || !!v.administeredAt || /^(completed|administered|done)$/i.test(String(v.status || ''))
  return {
    id: v.id, name: v.vaccineName ?? v.name ?? 'Vaccination', flockId: v.flockId,
    flockName: v.flock?.name ?? v.flockName ?? '', date: String(v.dueDate ?? v.date ?? today()).slice(0, 10),
    note: v.notes ?? v.note ?? '', status: done ? 'administered' : String(v.status || 'scheduled').toLowerCase()
  }
}

const alertOf = (a) => ({
  id: a.id, level: a.severity ?? a.level ?? 'Warning', title: a.title ?? a.type ?? 'Farm Alert',
  body: a.message ?? a.body ?? a.description ?? '', time: String(a.createdAt ?? a.date ?? '').slice(0, 16)
})

const isOwnerNow = () => me().role !== 'attendant'
const fromServerFlock = (x, loc) => (!x ? loc : {
  ...(loc || {}), id: x.id, name: x.name ?? loc?.name ?? 'Flock', pen: x.pen ?? loc?.pen ?? '',
  birds: x.currentQuantity ?? x.quantity ?? loc?.birds ?? 0, hatchDate: x.startDate ?? loc?.hatchDate ?? '',
  type: loc?.type || 'Layer', status: ((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())(String(x.status ?? loc?.status ?? 'Active')),
  loss: loc?.loss ?? 0, output: loc?.output ?? '—', feed: loc?.feed || '', timeline: []
})
const withWeeks = (f) => ({ ...f, weeks: f.hatchDate ? Math.max(0, Math.floor((Date.now() - new Date(f.hatchDate)) / 6048e5)) : f.weeks || 0 })
const pick = (m, keys) => { for (const k of keys) if (typeof m[k] === 'number') return m[k] }
const fromMetrics = (m) => {
  if (!m || typeof m !== 'object') return {}
  const o = {}, b = pick(m, ['currentQuantity', 'liveBirds', 'currentBirds', 'birds']), l = pick(m, ['mortality7d', 'weeklyMortality', 'mortalityCount', 'totalMortality']), e = pick(m, ['eggProductionRate', 'productionRate', 'henDayProduction', 'layingRate'])
  if (b != null) o.birds = b; if (l != null) o.loss = l; if (e != null) o.output = (e <= 1 ? Math.round(e * 1000) / 10 : e) + '%'
  return o
}
const toApiLog = (d) => ({
  flockId: d.flockId, logDate: d.date, eggsGood: d.eggsGood, eggsCracked: d.eggsCracked,
  eggsSmall: d.eggsSmall || 0, eggsDirty: d.eggsDirty || 0, feedQuantity: d.feedKg, feedUnit: 'KG',
  mortalityCount: d.mortality, waterQuantity: d.waterL, waterUnit: 'LITRE',
  ...(d.mortality && d.cause ? { mortalityCause: d.cause } : {}),
  ...(d.medicationNote ? { medicationNote: d.medicationNote } : {}), clientUuid: d.uuid
})
const needEmail = (c) => { const e = (c || '').trim(); if (!e.includes('@')) throw new Error('Enter a valid email address.'); return e }
const session = (r, email, name) => {
  const x = r.data?.token ? r.data : r
  if (!x.token) throw new Error('Login failed. Please try again.')
  const u = x.user || {}, raw = u.role ?? u.roles?.[0] ?? u.type, up = String(raw ?? 'OWNER').toUpperCase(), role = up === 'ATTENDANT' ? 'attendant' : up === 'ADVISOR' ? 'advisor' : up === 'ADMIN' ? 'admin' : 'owner'
  if (u.farmId) localStorage.setItem('pb_farmId:' + u.id, JSON.stringify(u.farmId))
  return { token: x.token, user: { ...u, name: u.name || name || '', contact: email, email: u.email || email, role, roleKnown: raw != null, ownerId: u.ownerId || u.farmOwnerId || u.createdBy, flockIds: u.flockIds || u.assignedFlockIds, permissions: u.permissions ?? u.memberPermissions ?? u.membership?.permissions, loginId: u.permanentId ?? u.loginId ?? u.login_id, title: u.title ?? u.jobTitle } }
}

const live = {
  // Auth
  register: async (d) => {
    const email = needEmail(d.contact)
    const r = await http('POST', '/auth/register', { name: d.name, email, password: d.password })
    return session(r.token || r.data?.token ? r : await http('POST', '/auth/login', { email, password: d.password }), email, d.name)
  },
    login: async (d) => {
    const c = String(d.contact || '').trim(), byId = !c.includes('@')
    if (byId && d.as !== 'attendant') throw new Error('Enter your email address.')
    const idUpper = c.toUpperCase()
    const payload = byId ? { attendantId: idUpper, permanentId: idUpper, loginId: idUpper, password: d.password } : { email: c.toLowerCase(), password: d.password }
    const r = session(await http('POST', '/auth/login', payload), c)
    if (r.user.roleKnown && d.as === 'attendant' && r.user.role !== 'attendant') throw new Error('This is a farm owner account. Use the Farm Owner tab to log in.')
    if (r.user.roleKnown && d.as !== 'attendant' && r.user.role === 'attendant') throw new Error('This is an attendant account. Use the Attendant tab to log in.')
    return r
  },

    forgotPassword: async (d) => {
    const email = String(typeof d === 'string' ? d : d.contact || '').trim()
    if (!email.includes('@')) throw new Error('Enter the email address of your account.')
    const r = await http('POST', '/auth/forgot-password', { email })
    const token = r.resetToken ?? r.token ?? r.reset_token ?? r.data?.resetToken ?? r.data?.token ?? r.data?.reset_token
    if (!token) throw new Error(r.message || 'We could not start a reset for that email address.')
    return { token }
  },

  resetPassword: ({ token, newPassword }) => http('POST', '/auth/reset-password', { token, newPassword }),
  changePassword: (d) => http('PATCH', '/auth/change-password', { oldPassword: d.currentPassword ?? d.oldPassword, newPassword: d.newPassword }),
  updateProfile: async (d) => { const r = unwrap(await http('PATCH', '/auth/me', { name: d.name, phone: d.phone })); return { ...(r?.user || r || {}), name: r?.name ?? d.name, phone: r?.phone ?? d.phone } },
  refreshMe: async () => { const r = unwrap(await http('GET', '/auth/me')); return session({ token: getToken(), user: r.user || r }, me().contact || '').user },

  // Farms
  createFarm: async (d) => {
    const res = unwrap(await http('POST', '/farms', { ownerId: me().id, name: d.name, location: d.location }))
    const f = res?.farm || res
    if (f?.id) usave('farmId', f.id)
    return farmOf(f)
  },
  getFarm: liveFarm,

  // Flocks
  createFlock: async (d) => {
    const r = unwrap(await http('POST', '/flocks', { farmId: await farmId(), birdTypeId: await birdTypeId(d.type), name: d.name || d.breed || 'Flock', quantity: +d.birds, ...(d.housing ? { pen: d.housing } : {}), startDate: d.hatchDate || today() }))
    const f = { id: r.id, name: r.name || d.name || d.breed || 'Flock', type: d.type || 'Layer', pen: d.housing || '', birds: +d.birds || 0, loss: 0, output: '—', status: 'Active', breed: d.breed || '', hatchDate: d.hatchDate || today(), notes: d.notes || '', feed: d.feed || '', timeline: [] }
    usave('flocks', [...udb('flocks', []), f]); return f
  },
  listFlocks: async (metrics = true) => {
    let base = null
    try {
      const loc = udb('flocks', []); base = unlist(await http('GET', '/flocks/farm/' + (await farmId()))).map((x) => fromServerFlock(x, loc.find((y) => String(y.id) === String(x.id))))
      usave('flocks', base)
    } catch (e) { if (!e.network && !isOwnerNow()) throw e }
    const l = (base || udb('flocks', [])).map(withWeeks)
    return metrics && isOwnerNow() ? Promise.all(l.map(async (f) => { try { return { ...f, ...fromMetrics(unwrap(await http('GET', '/metrics/' + f.id))) } } catch { return f } })) : l
  },
  getFlock: async (id) => {
    const loc = udb('flocks', []).find((x) => String(x.id) === String(id)); let s = null, m = null
    try { s = unwrap(await http('GET', '/flocks/' + id)) } catch (e) { if (!loc) throw e }
    try { m = unwrap(await http('GET', '/metrics/' + id)) } catch { /* metrics optional */ }
    return { ...withWeeks(fromServerFlock(s, loc)), ...fromMetrics(m), metrics: m }
  },
  updateFlock: async (id, d) => {
    await http('PATCH', '/flocks/' + id, { name: d.name, pen: d.housing, quantity: d.birds == null ? undefined : +d.birds })
    const l = udb('flocks', []).map((x) => (String(x.id) === String(id) ? { ...x, ...d, pen: d.housing ?? x.pen, birds: +d.birds || x.birds } : x)); usave('flocks', l); return l.find((x) => String(x.id) === String(id))
  },
  updateFlockStatus: async (id, status) => {
    await http('PATCH', '/flocks/' + id + '/status', { status })
    usave('flocks', udb('flocks', []).map((f) => (String(f.id) === String(id) ? { ...f, status: status.charAt(0) + status.slice(1).toLowerCase() } : f)))
  },

  // Daily Logs & Sync
    saveLog: async (d) => {
    await http('POST', '/logs', toApiLog(d))
    usave('logs', [...udb('logs', []), { ...d, id: d.uuid, createdAt: Date.now(), createdBy: me().id }])
    const cur = udb('feedStockKg', null)
    if (cur != null && d.feedKg) usave('feedStockKg', Math.max(0, +(cur - (+d.feedKg || 0)).toFixed(1)))
    return d
  },
  addFeedStockKg: async (kg) => {
    const next = Math.max(0, +((udb('feedStockKg', 0) || 0) + (+kg || 0)).toFixed(1))
    usave('feedStockKg', next)
    return next
  },

  listLogs: async (flockId, query = '') => unlist(await http('GET', '/logs/' + flockId + query)).map(logOf).sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt))),
  updateLog: async (id, d) => {
    const body = {
      eggsGood: d.eggsGood, eggsCracked: d.eggsCracked, eggsSmall: d.eggsSmall || 0, eggsDirty: d.eggsDirty || 0,
      feedQuantity: d.feedKg, mortalityCount: d.mortality, waterQuantity: d.waterL,
      ...(d.mortality && d.cause ? { mortalityCause: d.cause } : {}),
      ...(d.medicationNote ? { medicationNote: d.medicationNote } : {}),
      ...(d.note ? { notes: d.note } : {})
    }
    return unwrap(await http('PATCH', '/logs/' + id, body))
  },
    syncLogs: async (list) => {
    await http('POST', '/sync/batch', {
      client_id: deviceId(), batch_id: uuid(),
      entries: list.map((d) => ({
        entity: 'daily_log', client_uuid: d.uuid,
        payload: {
          flock_id: d.flockId, log_date: d.date, eggs_good: d.eggsGood, eggs_cracked: d.eggsCracked,
          eggs_small: d.eggsSmall || 0, eggs_dirty: d.eggsDirty || 0,
          feed_quantity: d.feedKg, feed_unit: 'KG', mortality_count: d.mortality,
          water_quantity: d.waterL, water_unit: 'LITRE',
          ...(d.mortality && d.cause ? { mortality_cause: d.cause } : {}),
          ...(d.medicationNote ? { medication_note: d.medicationNote } : {}),
          ...(d.note ? { notes: d.note } : {})
        }
      }))
    })
    usave('logs', [...udb('logs', []), ...list]); return {}
  },

   

  // Dashboard Summary & Activity
    getOverview: async () => {
    const fl = udb('flocks', []), t = udb('logs', []).filter((l) => l.date === today()), sum = (k) => t.reduce((n, l) => n + (+l[k] || 0), 0)
    const live = fl.reduce((n, f) => n + (+f.birds || 0), 0), layers = fl.filter((f) => f.type === 'Layer').reduce((n, f) => n + (+f.birds || 0), 0)
    const good = sum('eggsGood'), cracked = sum('eggsCracked'), small = sum('eggsSmall') + sum('eggsDirty'), dead = sum('mortality')
    const causes = t.filter((l) => l.mortality && l.cause).map((l) => l.cause), cause = causes.sort((a, b) => causes.filter((x) => x === b).length - causes.filter((x) => x === a).length)[0] || '—'
    const stockKg = udb('feedStockKg', null)
    const base = {
      liveBirds: live, eggYield: good + cracked + small,
      feedStock: stockKg != null ? `${stockKg} kg` : null,
      feedToday: sum('feedKg'), waterToday: sum('waterL'),
      mortalityRate: (live ? (dead / live) * 100 : 0).toFixed(2) + '%',
      eggs: { collected: good + cracked + small, goal: layers, good, cracked, smallDirty: small },
      mortality: { birds: dead, limit: Math.max(1, Math.round(live * 0.01)), livability: (live ? 100 - (dead / live) * 100 : 100).toFixed(2) + '%', dailyAvg: dead + ' today', cause }
    }
    try { return mergeSummary(base, unwrap(await http('GET', '/farms/' + (await farmId()) + '/summary'))) } catch (e) { if (e.network) throw e; return base }
  },
  listActivity: async () => {
    try { const l = unlist(await http('GET', '/farms/' + (await farmId()) + '/activity')).map(actOf); if (l.length) return l } catch (e) { if (e.network) throw e }
    return [
      ...udb('logs', []).slice(-8).reverse().map((l) => ({ id: l.uuid, who: '📝', text: `Daily log: ${l.eggsGood + l.eggsCracked} eggs, ${l.feedKg || 0}kg feed, ${l.waterL || 0}L water${l.note ? ` — "${l.note}"` : ''}`, icons: ['🥚'] })),
      ...udb('flocks', []).map((f) => ({ id: f.id, who: '🐔', text: 'Flock added: ' + f.name, icons: ['➕'] }))
    ]
  },


  // Finance & Feed
  listTransactions: async () => {
    const id = await farmId()
    const [salesRes, expRes] = await Promise.all([
      http('GET', '/finance/sales/' + id).catch(() => []),
      http('GET', '/finance/expenses/' + id).catch(() => [])
    ])
    const sales = unlist(salesRes).map((s) => txOf(s, 'sale'))
    const expenses = unlist(expRes).map((e) => txOf(e, 'expense'))
    return [...sales, ...expenses].sort((a, b) => b.date.localeCompare(a.date))
  },
  addTransaction: async (d) => {
    const id = await farmId()
    if (d.type === 'sale') {
      const r = unwrap(await http('POST', '/finance/sales', {
        farmId: id, ...(d.flockId ? { flockId: d.flockId } : {}),
        saleType: /egg/i.test(d.category) ? 'EGGS' : /bird/i.test(d.category) ? 'BIRDS' : 'OTHER',
        quantity: +d.quantity || 1, unit: d.unit || 'crate', amount: +d.amount,
        saleDate: d.date || today(), note: d.title || d.party || ''
      }))
      return txOf(r, 'sale')
    }
    const r = unwrap(await http('POST', '/finance/expenses', {
      farmId: id, ...(d.flockId ? { flockId: d.flockId } : {}),
      category: /feed/i.test(d.category) ? 'FEED' : /med|vax|vet/i.test(d.category) ? 'MEDICATION' : 'OTHER',
      amount: +d.amount, expenseDate: d.date || today(), note: d.title || d.party || ''
    }))
    return txOf(r, 'expense')
  },
  getMonthlyPnL: async (month = today().slice(0, 7)) => unwrap(await http('GET', `/finance/summary?farmId=${await farmId()}&month=${month}`)),
  createFeedType: async (d) => unwrap(await http('POST', '/feed/types', { farmId: await farmId(), name: d.name, defaultUnit: d.defaultUnit || 'KG', bagWeightKg: +d.bagWeightKg || 25 })),
  recordFeedStock: async (d) => unwrap(await http('POST', '/feed/stock', { farmId: await farmId(), feedTypeId: d.feedTypeId, quantity: +d.quantity, unit: d.unit || 'BAG', cost: +d.cost || 0, receivedDate: d.receivedDate || today() })),

  // Vaccinations & Alerts
  listVaccines: async () => unlist(await http('GET', '/vaccinations/farm/' + (await farmId()))).map(vaxOf),
    addVaccine: async (d) => {
  const rawDate = String(d.date || today()).trim()
  const isoDate = /^\d{2}\/\d{2}\/\d{4}$/.test(rawDate) ? rawDate.split('/').reverse().join('-') : rawDate
  return vaxOf(unwrap(await http('POST', '/vaccinations', {
    flockId: String(d.flockId),
    vaccineName: d.name,
    dueDate: isoDate,
    notes: d.note || ''
  })))
},

    updateVaccine: async (id, d) => {
    if (d.status === 'administered') return vaxOf(unwrap(await http('PATCH', `/vaccinations/${id}/complete`, { completedDate: d.administeredAt || today() })))
    if (d.date) return vaxOf(unwrap(await http('PATCH', `/vaccinations/${id}/snooze`, { newDueDate: d.date })))
    return d
  },

  listAlerts: async () => unlist(await http('GET', '/alerts/' + (await farmId()))).map(alertOf),

  // Reports
  exportFlockCsv: async (flockId) => {
    const res = await fetch(BASE + '/reports/export/' + flockId, { headers: { Authorization: 'Bearer ' + getToken() } })
    if (!res.ok) throw new Error('Failed to export report (' + res.status + ')')
    return res.text()
  }
}

// Invites & Members (Attendants)
const liveMembers = {
  createInvite: async (d) => {
    const r = unwrap(await http('POST', '/farms/' + (await farmId()) + '/invites', { roleOnFarm: 'ATTENDANT', title: d.title, permissions: d.permissions || [] }))
    return { ...r, roleStored: true }
  },
  listInvites: async () => unlist(await http('GET', '/farms/' + (await farmId()) + '/invites')),
  revokeInvite: async (id) => http('DELETE', '/invites/' + id),
  verifyInviteCode: async (code) => unwrap(await http('POST', '/invites/verify', { code: String(code).trim() })),
  registerAttendant: async ({ code, name, email, password }) => {
    const c = needEmail(email)
    return session(await http('POST', '/auth/register-attendant', { code: String(code).trim(), name: name?.trim(), email: c, password }), c, name)
  },
  listAttendants: async () => unlist(await http('GET', '/farms/' + (await farmId()) + '/members')).map(memOf).filter((m) => String(m.roleOnFarm).toUpperCase() !== 'OWNER'),
  updateAttendant: async (id, d) => unwrap(await http('PATCH', '/members/' + id, d)),
  removeAttendant: async (id) => http('DELETE', '/members/' + id),
}

export const api = LIVE ? { ...mock, ...live, ...liveMembers } : mock

// Global auto-sync for offline daily logs on any page
const QK = 'pb_logq'
let syncingQueue = false
export const flushOfflineLogs = async () => {
  if (!LIVE || !navigator.onLine || !getToken() || syncingQueue) return
  let q = []
  try { q = JSON.parse(localStorage.getItem(QK) || '[]') } catch { q = [] }
  if (!q.length) return
  syncingQueue = true
  try {
    await api.syncLogs(q)
    localStorage.removeItem(QK)
  } catch { /* will retry automatically on next online event or page load */ }
  finally { syncingQueue = false }
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', flushOfflineLogs)
  flushOfflineLogs()
}


import { getToken } from './api.js'
export const $ = (id) => document.getElementById(id)
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const showError = (el, msg, ok) => { el.textContent = msg || ''; el.className = 'er' + (ok ? ' er-ok' : '') }
export function passwordToggles() {
  document.querySelectorAll('.show').forEach((s) => s.addEventListener('click', () => {
    const i = $(s.dataset.for); i.type = i.type === 'password' ? 'text' : 'password'; s.textContent = i.type === 'password' ? 'Show' : 'Hide' }))
}
// Runs fn on submit with a loading state; errors are shown in #err
export function onSubmit(form, fn) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = form.querySelector('button[type=submit]'), label = b.textContent
    const err = form.querySelector('.er') || $('err'); showError(err, ''); b.disabled = true; b.textContent = 'Please wait…'
    try { await fn(Object.fromEntries(new FormData(form))) } catch (x) { showError(err, x.message) }
    finally { b.disabled = false; b.textContent = label }
  })
}

export const param = (k) => new URLSearchParams(location.search).get(k)
export const me = () => { try { return JSON.parse(localStorage.getItem('pb_me') || '{}') } catch { return {} } }
export const contactParts = (m) => { const c = m.contact || ''; return { email: m.email ?? (c.includes('@') ? c : ''), phone: m.phone ?? (c && !c.includes('@') ? c : '') } }
export const isOwner = () => me().role !== 'attendant'
export const ALL_PERMS = ['Previous Farm Activities', 'Vaccination Records', 'Medication Records']
// permissions the owner gave the attendant (everything when the server does not send them)
export const hasPerm = (p) => isOwner() || !Array.isArray(me().permissions) || me().permissions.includes(p)
// Attendants (role ATTENDANT) can only open their dashboard, the daily log and their own account pages. The server enforces the same rule with 403.
const attPages = () => ['my-dashboard', 'daily-log', 'log-history', 'settings', 'change-password', 'account', 'edit-profile', 'security', ...(hasPerm('Vaccination Records') ? ['vaccination', 'vaccine-reminder'] : [])]
const ATT_TABS = [['my-dashboard', '/my-dashboard', '🏠', 'Home'], ['daily-log', '/daily-log', '＋', 'Daily Log'], ['vaccination', '/vaccination', '💉', 'Vaccines'], ['settings', '/settings', '⚙️', 'Account']]
const ATT_ACTIVE = { 'my-dashboard': 'my-dashboard', 'daily-log': 'daily-log', 'log-history': 'daily-log', vaccination: 'vaccination', 'vaccine-reminder': 'vaccination', settings: 'settings', security: 'settings', account: 'settings', 'edit-profile': 'settings', 'change-password': 'settings' }
// Bottom navigation (owner: Overview, Flocks, Daily Log, Finance, Team). requireAuth() adds it to every in-app page.
const TABS = [['overview', '/overview', '🏠', 'Overview'], ['flocks', '/flocks', '🛡️', 'Flocks'], ['daily-log', '/daily-log', '＋', 'Daily Log'], ['finance', '/finance', '💰', 'Finance'], ['team', '/attendants', '👥', 'Team']]
const SECTION = { 'log-history': 'flocks', overview: 'overview', alerts: 'overview', flocks: 'flocks', 'flock-detail': 'flocks', 'flock-new': 'flocks', vaccination: 'flocks', 'vaccine-reminder': 'flocks',
  'daily-log': 'daily-log', finance: 'finance', 'sales-entry': 'finance', 'expense-entry': 'finance', 'export-report': 'finance',
  attendants: 'team', 'add-attendant': 'team', roles: 'team', 'role-form': 'team', settings: '', security: '', account: '', 'edit-profile': '', 'change-password': '', activity: '' }
export function mountNav(active, tabs = TABS) {
  if (document.getElementById('bnav')) return
  const main = document.querySelector('main'); main.style.paddingBottom = '104px'
  main.parentElement.insertAdjacentHTML('beforeend', `<nav id="bnav" class="absolute inset-x-3 bottom-3 z-10 flex items-end justify-around rounded-2xl border border-edge bg-card px-1 pb-1.5 pt-1.5 shadow-sm">${tabs.map(([k, href, ic, label]) => k === 'daily-log'
    ? `<a href="${href}" class="-mt-7 flex flex-col items-center gap-0.5 text-[11px] font-semibold"><span class="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-2xl text-white shadow-lg">${ic}</span>${label}</a>`
    : `<a href="${href}" class="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold ${k === active ? 'bg-mint text-brand' : 'text-ink'}"><span class="text-lg leading-none">${ic}</span>${label}</a>`).join('')}</nav>`)
}
export const requireAuth = () => {
  if (!getToken()) return location.replace('/login')
  const page = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'index'
  if (!isOwner()) {
    if (!attPages().includes(page)) return location.replace('/my-dashboard')
    document.querySelectorAll('a[href="/overview"]').forEach((a) => a.setAttribute('href', '/my-dashboard')); document.querySelectorAll('a[href="/alerts"]').forEach((a) => a.remove())
    return mountNav(ATT_ACTIVE[page], ATT_TABS.filter((x) => x[0] !== 'vaccination' || hasPerm('Vaccination Records')))
  }
  if (page === 'my-dashboard') return location.replace('/overview')
  if (page in SECTION) mountNav(SECTION[page])
}

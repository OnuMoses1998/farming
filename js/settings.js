import { setToken } from './api.js'
import { $, requireAuth } from './ui.js'
requireAuth()
$('notif').checked = localStorage.getItem('pb_notif') !== '0'
$('notif').addEventListener('change', (e) => localStorage.setItem('pb_notif', e.target.checked ? '1' : '0'))
$('out').addEventListener('click', () => $('modal').classList.remove('hidden'))
$('cancel').addEventListener('click', () => $('modal').classList.add('hidden'))
$('confirm').addEventListener('click', () => { setToken(null); localStorage.removeItem('pb_me'); location.href = '/login' })

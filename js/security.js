import { api } from './api.js'
import { $, requireAuth } from './ui.js'
requireAuth()
$('lv').checked = localStorage.getItem('pb_lv') === '1'
$('lv').addEventListener('change', (e) => { localStorage.setItem('pb_lv', e.target.checked ? '1' : '0'); api.updateSecurity({ loginVerification: e.target.checked }).catch(() => {}) })

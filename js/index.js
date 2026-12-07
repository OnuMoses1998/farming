import { getToken } from './api.js'
if (getToken()) location.replace('/overview') // already logged in

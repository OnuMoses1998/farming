import { isOwner, me } from './ui.js'
// A daily record can be corrected by the farm owner at any time, and by the attendant who made it for 24 hours.
// (The server must enforce the same rule.)
export const WINDOW_H = 24
export const ageH = (l) => (Date.now() - new Date(l.createdAt || l.date).getTime()) / 36e5
export const canEdit = (l) => isOwner() || (ageH(l) <= WINDOW_H && (!l.createdBy || String(l.createdBy) === String(me().id)))
export const hoursLeft = (l) => Math.max(0, Math.ceil(WINDOW_H - ageH(l)))

// Backend: https://poultrybook-api-k12i.onrender.com  (every endpoint starts with /api/v1)
// The app calls '/api/v1/...' on its own address; Vercel (vercel.json) and the dev server (vite.config.js) forward /api to the server.
// Set VITE_API_URL to use a different address, or VITE_API_URL=mock to use built-in demo data without a server.
export const API_URL = import.meta.env.VITE_API_URL === 'mock' ? '' : import.meta.env.VITE_API_URL || '/api/v1'

// POST /flocks needs a birdTypeId. The Postman collection only shows one id, so both types use it for now.
// Ask the backend developer for the real Layer and Broiler ids (or a GET /bird-types endpoint) and replace them here.
const ONE = 'a12008c6-4885-47ec-89c7-eeeac9592318'
export const BIRD_TYPE_IDS = { Layer: ONE, Broiler: ONE }


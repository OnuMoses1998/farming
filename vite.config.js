import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readFileSync } from 'fs'
const pages = ['index','welcome','signup','login','reset','farm','flock','attendants','add-attendant','roles','settings','overview','flocks','flock-detail','flock-new','alerts','daily-log','activity','change-password','security','account','edit-profile','role-form','vaccination','vaccine-reminder','finance','sales-entry','expense-entry','export-report','reset-password','my-dashboard','log-history']

// Lets /login open login.html in `npm run dev` (Vercel does this in production via cleanUrls)
const cleanUrls = () => ({ name: 'clean-urls', configureServer(s) { s.middlewares.use((req, _res, next) => {
  const u = req.url.split('?')[0].replace(/^\//, ''); if (pages.includes(u)) req.url = '/' + u + '.html'; next() }) } })

// Emits sw.js with the list of files to cache so visited pages work offline
const serviceWorker = () => ({ name: 'service-worker', apply: 'build',
  generateBundle(_o, bundle) {
    const files = ['/', ...pages.filter((p) => p !== 'index').map((p) => '/' + p), '/manifest.webmanifest', '/favicon.png',
      '/icons/icon-192.png', '/icons/icon-512.png', ...Object.keys(bundle).filter((k) => k.startsWith('assets/')).map((k) => '/' + k)]
    const src = readFileSync(resolve(__dirname, 'sw.template.js'), 'utf8').replace('__VERSION__', 'pb-' + Date.now()).replace('__FILES__', JSON.stringify(files))
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: src })
  } })

// In dev/preview, /api is forwarded to the PoultryBook server (Vercel does the same via vercel.json), so there are no CORS problems
const proxy = { '/api': { target: process.env.API_TARGET || 'https://poultrybook-api-k12i.onrender.com', changeOrigin: true, secure: true } }
export default defineConfig({
  plugins: [cleanUrls(), serviceWorker()], server: { proxy }, preview: { proxy },
  build: { rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, p + '.html')])) } },
})

// Brand colors come from CSS variables (see css/app.css), so dark mode switches automatically and opacity classes like bg-brand/15 work.
const c = (v) => `rgb(var(--${v}-rgb) / <alpha-value>)`
export default {
  content: ['./*.html', './js/**/*.js'],
  theme: { extend: {
    colors: { brand: c('g'), mint: c('g2'), edge: c('bd'), page: c('bg'), card: c('card'), ink: c('tx'), muted: c('mu'), amber: c('am'), off: c('gr') },
    fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
  } },
}

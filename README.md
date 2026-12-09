# PoultryBook

A mobile-first Progressive Web App (PWA) designed for poultry farm owners and attendants to manage daily operations, track flock health, monitor finances, and record field logs—even without an internet connection.

**Live Application:** [https://farming-zov5.vercel.app](https://farming-zov5.vercel.app)  
**Repository:** [https://github.com/OnuMoses1998/farming](https://github.com/OnuMoses1998/farming)

---

## Key Features

### Farm & Flock Management
* **Farm Overview:** Real-time dashboard tracking live bird counts, daily egg yield, feed stock levels, mortality rates, and recent farm activity.
* **Flock Lifecycle Tracking:** Create and manage Layer and Broiler flocks across pens, monitor flock age in weeks, view production metrics, and update flock statuses (`Active`, `Harvest Ready`, `Sold`).

### Offline-First Daily Logging & Auto-Sync
* **Field-Ready Daily Logs:** Record good, cracked, small, and dirty eggs alongside feed consumption (kg), water intake (L), mortality counts, causes of loss, and medication notes.
* **Automatic Offline Queue & Batch Sync:** Built for areas with poor or zero connectivity. Logs submitted offline are queued locally on the device (`pb_logq`) with unique idempotency UUIDs and automatically sync in batches (`POST /api/v1/sync/batch`) across any page once network access returns.
* **Role-Based Edit Controls:** Farm owners can edit historical logs anytime, while attendants can edit their own entries within a 24-hour window (`js/logs.js`).

### Team & Role-Based Access Control
* **Owner & Attendant Portals:** Dedicated authentication supporting email login for owners and permanent Login IDs (`ATT-XXXXXX`) or email for attendants.
* **Invite Code Onboarding:** Owners generate one-time invite codes with custom job titles and granular permissions (e.g., *Daily Logs*, *Medication Records*, *Vaccination Schedule*).
* **Team Administration:** Activate, deactivate, or remove farm attendants and configure custom farm roles (`js/roles-config.js`).

### Health, Vaccinations & Alerts
* **Vaccination Timeline:** Schedule upcoming vaccines and boosters per flock, snooze due dates, and mark doses as administered.
* **Automated Farm Alerts:** Surface overdue vaccination reminders, low feed stock warnings, and farm alerts.

### Farm Finance & Reporting
* **Income & Expense Ledger:** Track egg and bird sales (`sales-entry.html`), feed and medication expenses (`expense-entry.html`), Egg Sales vs. Feed Cost comparisons, and Net Farm Profit (`₦`).
* **Data Export:** Export flock performance and log history reports (`export-report.html`).

---

## Tech Stack

* **Frontend:** Vanilla JavaScript (ES Modules), HTML5, Tailwind CSS
* **Build Tool:** Vite (Multi-page application architecture)
* **Offline & PWA:** Service Worker (`sw.template.js`), Web App Manifest (`manifest.webmanifest`), `localStorage` offline queue
* **Backend API:** REST API (`/api/v1`) hosted on Render (`https://onrender.com`)
* **Hosting & Routing:** Vercel (`vercel.json` clean URLs & `/api` proxy rewrites)

---

## Application Pages

* **Onboarding & Auth:** `index`, `welcome`, `signup`, `login`, `reset`, `reset-password`, `farm`, `flock`
* **Core App (5-Tab Navigation):**
  * **Overview:** `overview`, `alerts`, `activity`
  * **Flocks:** `flocks`, `flock-new`, `flock-detail`, `vaccination`, `vaccine-reminder`
  * **Daily Log:** `daily-log`, `log-history`
  * **Finance:** `finance`, `sales-entry`, `expense-entry`, `export-report`
  * **Team:** `attendants`, `add-attendant`, `roles`, `role-form`, `my-dashboard`
* **Account & Security:** `settings`, `account`, `edit-profile`, `change-password`, `security`

---

## Project Structure

```text
farming/
├── css/
│   └── app.css               # Tailwind CSS & custom theme styles
├── js/
│   ├── api.js                # Centralized API client, data mappers & global offline sync
│   ├── config.js             # Backend base URL & bird type configuration
│   ├── ui.js                 # Auth guards, DOM helpers & bottom navigation bar
│   ├── pwa.js                # Service Worker registration
│   ├── logs.js               # 24-hour edit rules & log helpers
│   ├── money.js              # Currency formatting & finance helpers
│   ├── vax.js                # Vaccination status & due-date helpers
│   └── *.js                  # Page-specific controllers (1 JS module per HTML view)
├── public/
│   ├── icons/                # PWA home screen & Apple touch icons
│   ├── favicon.png
│   └── manifest.webmanifest  # PWA installation metadata
├── *.html                    # Multi-page HTML views
├── sw.template.js            # Service Worker caching template
├── vite.config.js            # Vite multi-page build & dev proxy config
└── vercel.json               # Vercel clean URLs & /api proxy rules
```

---

## Getting Started

### Prerequisites
* Node.js (v18 or higher)
* npm

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd farming
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional):**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   * Leave unset to use the default `/api/v1` proxy (forwarded via `vite.config.js` / `vercel.json` to avoid CORS issues).
   * Set `VITE_API_URL=https://onrender.com` to connect directly to the Render backend.
   * Set `VITE_API_URL=mock` to run completely offline using built-in demo data.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

5. **Build for production:**
   ```bash
   npm run build
   ```
   Outputs the production bundle to `dist/`.

---

## Installing on Mobile (PWA)

PoultryBook can be installed directly onto Android and iOS devices without an app store:
* **Android (Chrome):** Open [https://farming-zov5.vercel.app](https://farming-zov5.vercel.app) in a regular tab, tap the menu (`⋮`), and select **Add to Home screen** / **Install app**.
* **iOS (Safari):** Open [https://farming-zov5.vercel.app](https://farming-zov5.vercel.app) in Safari, tap the **Share** button (`↑`), and select **Add to Home Screen**.

*(Tip: Open the main screens once while online so visited pages and flock lists are cached for offline field use.)*

---

## License

This project is proprietary software developed for PoultryBook farm operations.

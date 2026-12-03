# Bulilit Care – Child Vaccination & Growth Monitoring System

Stack: React + Tailwind CSS (client) · Node.js + Express (server) · MySQL (database) · Nodemon · Postman

## Folder structure
bulilitcare/
├── database/
│   ├── schema.sql           <- NEW database: run this in MySQL Workbench
│   └── migration_v2.sql     <- only if you already ran the OLD schema.sql
├── server/                  <- backend (port 5000)
│   ├── .env.example         <- copy to .env and edit
│   └── src/ (app.js, seed.js, config/, middleware/, routes/, services/, utils/)
└── client/                  <- frontend (port 5173)
    └── src/ (App.jsx, pages/staff, pages/parent, components/, context/, i18n/, hooks/)

## Setup
1. MySQL Workbench: open database/schema.sql -> run all.
   (Already have the old database? Run database/migration_v2.sql, then database/migration_v3.sql (activity logs + terms), then `npm run seed`.)
2. Backend:
     cd server
     copy .env.example to .env  (set DB_PASSWORD and JWT_SECRET)
     npm install
     npm run seed      (demo accounts + 5 demo children)
     npm run dev
   Test: http://localhost:5000/api/health
3. Frontend (new terminal):
     cd client
     npm install
     npm run dev
   Open http://localhost:5173

## Demo logins (change before real use!)
- admin / admin123     -> Admin / Head Health Worker (can manage staff accounts + settings)
- nurse / nurse123     -> Health Worker
- maria / parent123    -> Parent (child: Juan Dela Cruz). Others: elena, juana, narda, penduko (all parent123)

## Two different portals
- Admin / BHW portal (dark sidebar, data tables): Dashboard Overview, Child Profiles, Parent Accounts,
  Due & Overdue (+ SMS log), Growth Monitor, Summary Reports, Batch Offline Cards, BHW Staff Accounts (admin),
  Health Center Settings.
- Parent portal (light, one child at a time): Dashboard, Child's Profile, Vaccine Record, Growth Chart,
  Printable Record, Reminders, Health Center Info, Settings.

## Language (English / Tagalog)
- English is the default. Change it in Settings (both portals) or with the EN/TL buttons on the login page.
- It is saved per account. A parent's language is also used for their SMS reminders.
- All text is in client/src/i18n/translations.js (add or edit translations there).

## What every button does
- Search box (top)            -> opens Child Profiles filtered by name
- New Record (Encode)         -> opens the Add Child form (can create the parent account at the same time)
- Chat icon (top)             -> SMS Log (every reminder sent)
- Batch SMS All Due           -> in-app reminder + SMS to every parent with a due/overdue vaccine
- SMS (per row)               -> reminder for that one child + vaccine
- Done (per row)              -> records that vaccine as given today (then it leaves the list)
- Printable Masterlist / Print -> prints that table;  Export CSV -> downloads a spreadsheet file
- Batch Offline Cards         -> select children -> Preview -> Print (one health card per page)
- Add / Edit / Delete         -> children, parents, staff accounts; Disable/Enable for staff
- Growth Monitor "Record measurement" -> adds weight/height and updates the nutrition status

## SMS
Daily job at 8:00 AM (Asia/Manila) + the buttons above. In-app reminders always work.
SMS uses Semaphore (semaphore.co): put SMS_API_KEY in server/.env. With no key, SMS is only
printed in the server terminal (simulated) and marked "Simulated" in the log.

## Notes
- Vaccine schedule (database/schema.sql) follows the PH EPI + Vitamin A + deworming. Verify with your health center / DOH.
- growthStandards.js uses simplified WHO weight-for-age and height-for-age values
  (underweight / stunted = below -2 SD). Replace with the official WHO tables for real use.
- "Up-to-date" = a child with no overdue vaccine. The monthly chart is explained under the chart itself.
- Server error messages (e.g. "Username already exists") are in English only.
- Before deployment: strong JWT_SECRET, HTTPS, change demo passwords, rate-limit login, data privacy (RA 10173).

## v3 additions
- Pink theme + Bulilit Care logo (client/public/logo.png -> replace with your high-res Canva export, same filename)
- Parent portal redesigned Shopee-style: pink top bar + search, bottom tab bar on phones, child chips, quick-menu icons,
  "Next Shot" voucher card, vaccine product-cards, news. Admin portal keeps the sidebar console layout.
- Activity Logs (admin only, /logs): auto-records login, failed login, and every create/update/delete. JOINs users; search + filters + paging.
- Terms & Conditions: must be accepted on first login (saved in users.terms_accepted_at). Also public at /terms.
- FAQs page (/faqs) for parents and staff, searchable, EN/TL.

## v4 additions (single barangay)
- Appointment requests: parent requests a vaccine schedule -> BHW approves / rejects with a reply (/appointments)
- Announcements manager (BHW) -> shows on the parent Home
- Vaccine Stock / inventory with low-stock alert + dashboard progress bars (/stock)
- Purok Report: coverage per purok using JOINs + subqueries, chart + progress bars (/purok)
- Login lockout: 5 wrong passwords = locked 5 minutes; "N attempts left" message
- Change Password (/account, both portals; min 8 chars, letters + numbers); staff can reset a parent's password, admin can reset staff
- Auto-logout after 15 minutes idle

## v5 additions
- Public landing page (/): header nav, hero, services, portals, contact, footer (edit CONTACT in client/src/components/PublicShell.jsx)
- New split-screen Login: show/hide password, remember me, forgot password hint, back to home, continue as guest
- Public pages: /faqs, /terms, /privacy (EN / TL)

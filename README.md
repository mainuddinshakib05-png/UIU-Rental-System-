# UIU Rent — University Rental & Accommodation Platform

Student housing near United International University (Madani Avenue, Badda, Dhaka):
search, compare, save, apply, message owners, post a rental for verification,
find roommates, and see every rental on a **real street map**.

Live site: https://mainuddinshakib05-png.github.io/UIU-Rental-System-/

## Features

- **Guest:** Home, Explore Rentals (live search, filters, sort, compare),
  property details with gallery, real Leaflet/OpenStreetMap map with rent pins
  around the UIU campus (23.798038, 90.449842), About, Contact/FAQ,
  Community, Roommates, Wanted, Privacy, Terms.
- **Student:** register/login, clean empty dashboard, saved rentals + alerts,
  applications (Pending/Approved/Rejected), Post Your Rental with property
  pictures + a separate verification picture, My Rental Posts with
  Pending/Accepted/Rejected and rejection reason, **Post your roommate
  need** with a required picture + budget/area/type/move-in/habits —
  the post stays **Pending owner approval** (invisible to others) until
  the owner approves it, rejection shows the owner's reason, and editing
  sends it back for re-approval — inbox, notifications, profile,
  maintenance, simulated rent payment + receipt PDF.
- **Property Owner (Landlord):** register/login, clean empty dashboard until
  verified, add/edit/delete properties (with optional latitude/longitude map
  pin), review applications to own properties only, tenants & rent tracking,
  rental verification requests, area insights.
- **Admin / Owner:** analytics dashboard with KPI cards (users, listings,
  pending approvals, applications, revenue, reports) and charts — listings
  by area, users by role, applications by status (donuts), listings by
  type, rent range and last-7-days activity (bars) — plus an approvals
  queue summary and recent activity, all from real data. Approvals
  (including **roommate post approvals** —
  approve, or reject with a required reason; the student is notified),
  reports/moderation, feedback, occupancy & revenue reports. Owner login is **only for the site owner** (admin role):
  The login page shows Student and Landlord tabs, with a separate
  Owner login button below the form opening its own Owner Login page.
  Student and Landlord accounts are rejected there, each role
  must use its own login, and nobody can register as Owner. In demo mode this
  is labelled **Admin (demo)**; with the backend connected, admin is a real
  account role in the database.
- **Logged-in navigation:** after login the header right side shows the
  profile picture, name, role and a **Menu** button. All account options
  (dashboard, profile, posts, inbox, notifications, logout — per role)
  live inside that right-side slide-in menu; workspace pages are
  full-width with no always-visible sidebar.
- Hash routing (`#/explore`, `#/property/12`, …): Back/Forward work and
  listing links can be shared. Every **fresh entry lands on Home first**,
  even when the link carries a deep hash; in-site navigation and Back work
  normally after that.
- **Contact form:** messages are saved (backend `contact_messages` table
  when connected) so the owner/admin can read and follow up — not just a
  thank-you popup.

## Files

- `index.html` — entry point, SEO/social meta, Leaflet + Supabase CDN scripts.
- `style.css` — all styling and responsive layout.
- `app.js` — data, rendering, navigation, map, and the Supabase data layer.
- `assets/` — all 35 pictures used by the website.
- `supabase/schema.sql` — complete backend database setup (see below).

## Run locally

Open `index.html` in a modern browser, or use VS Code Live Server.
Login password checks need a secure context (HTTPS or localhost).
The real map needs internet access for OpenStreetMap tiles; without it the
site shows a fallback message and listing cards still work.

## Demo mode (fallback, teacher-safe)

The live site runs with the Supabase backend connected (below). With
`SUPABASE_URL` / `SUPABASE_ANON_KEY` empty at the top of `app.js` — or if
the backend is unreachable — the
site runs fully in the browser: **data lives in your browser**
(localStorage), accounts exist only on that device, and chat, verification,
email and payment are simulated. Demo accounts:

- **Demo student:** “Use demo student account” button on the Student login tab
  (seeded applications, saved rentals, rent paid).
- **Demo landlord:** the configured owner email with its separate demo
  password on the Landlord login tab (only a SHA-256 hash is in the code —
  never a real Gmail password).
- **Demo owner:** “Use demo owner account (demo)” button on the Owner login
  tab. Owner login is only for the site owner (admin role); Student and
  Landlord accounts are rejected there, and each role must use its own tab.
  Registration is Student or Landlord only — nobody can register as Owner.

New registrations always start with a clean, empty account and
“Verification pending”. Footer **Reset data** restores the original listings.

## Real backend (Supabase)

1. Create a free project at https://supabase.com
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
   It creates tables (profiles, properties, rental_posts, applications,
   saved, conversations, messages, notifications, wanted_posts,
   roommate_profiles, community posts/comments/likes, reports, payments,
   maintenance_requests, ratings, feedback, roommate_requests,
   wanted_offers, contact_messages), Row Level Security policies, storage buckets
   (`property-photos` public, `verification-docs` private), and seeds the
   11 published listings with map coordinates.
3. **Authentication → URL Configuration:** set the Site URL to the GitHub
   Pages URL and add it as a Redirect URL (password-reset emails).
4. Copy the **Project URL** and **anon/publishable key** into
   `SUPABASE_URL` and `SUPABASE_ANON_KEY` at the top of `app.js`.
   The anon key is public-safe only because RLS is enabled.
   **Never** put the `service-role`/secret key in frontend code.
5. Register your account in the app, then make yourself admin in SQL Editor:

   ```sql
   update public.profiles set role='admin', verification_status='verified'
   where id = (select id from auth.users where email='YOUR_EMAIL');
   ```

With the backend configured: real sign-up/login/password-reset email,
profiles, published properties from the database, landlord property
insert/update/delete + admin approval, applications + owner approval, saved
rentals, student rental posts + review, conversations/messages with
mark-read, notifications, community posts/comments/likes, owner-approved
roommate posts (picture in storage, pending/approved/rejected in the
database, requests only to approved posts) + roommate requests, wanted
posts + owner offers, reports + admin moderation,
maintenance requests + owner replies/status, property/owner ratings,
feedback, admin user verification, and photo uploads to storage. Demo
buttons are hidden, and community/roommates/wanted start empty with honest
"No posts yet" states until real users post.

Every user (student, landlord, owner/admin) can edit their profile and
add/change/remove their **profile picture**: it uploads to the
`property-photos` storage bucket in the user's own folder, saves to
`profiles.avatar_url`, and shows on the profile page, header/account menu,
community posts/comments, roommate cards (a roommate post picture defaults
to the profile picture) and inbox conversations. In demo mode the same
flow works locally in the browser.

Payments are the one simulated piece: starting a bKash/Nagad/bank/cash rent
payment records a **pending** payment row (visible to the student, owner and
admin, clearly labelled simulated/pending). Real bKash/Nagad rent collection
needs a merchant account/business integration and is not included — **no
real money moves**, and a pending record is not proof of payment. Small
local-only extras remain: property categories, price alerts, and blocking.

## Privacy notes

- Real accounts, listings, applications, messages, contact messages and
  uploads are stored in Supabase; Row Level Security limits each user to
  their own private data (applications, inbox, saved rentals, payments).
- The `property-photos` bucket is public (listing pictures); the
  `verification-docs` bucket is private — verification pictures are for
  owner/admin review only and are not shown on public listings.
- Profile phone/email visibility follows the privacy toggles in the app;
  contact details on a listing are what the owner chose to publish.
- The frontend only ever uses the publishable/anon key. The secret /
  service-role key must never be put in `app.js` or this repo, and no real
  Gmail password is used anywhere — demo logins use a separate demo-only
  password (hash only).
- In demo mode everything stays in that browser's localStorage and
  **Reset data** wipes it back to the sample listings.

## Deploy on GitHub Pages

Upload `index.html`, `style.css`, `app.js`, `README.md`, the complete
`assets/` folder and `supabase/` to the repository root, then
**Settings → Pages → Deploy from a branch → `main` / (root)**.
Keep file names unchanged. Bump the `?v=` cache version in `index.html`
whenever `app.js`/`style.css` change.


## Phase 5 — privacy & reliability (2026-12-21)

- Backend-configured mode never falls back to silent demo data. If the
  Supabase library or session fails, the site shows a clear
  backend-unavailable / session-expired notice with Retry/Login and blocks
  local fake success. Demo mode runs only when backend config is empty.
- Property contact is private: it is not readable by anonymous visitors.
  It is revealed only to the landlord/admin, an approved applicant, or a
  verified student when the landlord allows phone sharing; email sharing
  follows the landlord's own setting.
- Student rental-post verification pictures are private (admin/uploader
  only, short-lived signed link). Maintenance photos use a private bucket
  with signed links. Upload buckets accept JPG/PNG/WebP up to 5 MB.
- Roommate posts need a picture, stay Pending until the site owner
  approves them, and the approved picture does not change when the
  student later changes their profile picture.
- Editing a live listing as a landlord sends it back to Pending for
  re-approval. Verified users who change name/student ID/ownership info
  go back to verification pending.
- Categories are stored in the backend and managed by the admin.
- Payments are still simulated/pending — real bKash/Nagad needs a
  merchant account. No real money moves through this site yet.
- Every fresh visit starts on Home, even from a deep link. The Owner
  login tab is for the site owner (admin) only; landlords use the
  Landlord tab.

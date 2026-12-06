# RapidoGo - Full-Stack Ride & Parcel Booking

Express + Supabase (Auth, Postgres, Storage) + static HTML/CSS/JS frontend. The Express server serves the frontend **and** the API, so you only run one command.

**What is real:** signup/login (Supabase Auth), profiles, avatar upload (Storage), bike/auto/cab/parcel bookings saved to Postgres, status history, cancellation, RLS.
**What is NOT included:** live driver tracking, real-time dispatch, payments, maps. Fares are distance-based estimates (you enter km).

## 1. Extract
Right-click `RapidoGo-Complete-FullStack.zip` > Extract All. Open the `RapidoGo` folder.

## 2. Install Node.js
Install Node.js 18+ (LTS) from nodejs.org. Check: `node -v`.

## 3. Create a Supabase project
1. Sign in at supabase.com > New project. Save the database password.
2. Open **Project Settings > API** and copy: Project URL, `anon` (publishable) key, and `service_role` key (secret).
3. Optional for easy testing: **Authentication > Providers > Email**, turn off "Confirm email". Otherwise you must click the confirmation email after signup.

## 4. Run the SQL
Supabase > **SQL Editor** > New query. Paste and Run, in this order:
1. `supabase/schema.sql`
2. `supabase/policies.sql` (also creates the `avatars` bucket and its storage policies)

If a policy/trigger "already exists" error appears, you're re-running; it's safe to ignore or drop the old ones first.

## 5. Add your credentials
- **Backend:** in `backend`, copy `.env.example` to `.env` (Windows: `copy .env.example .env`) and fill `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PORT`.
- **Frontend:** edit `frontend/js/config.js` and replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY`. Use the anon key only. **Never** put the service-role key here.

## 6. Image storage
Already handled by `policies.sql`: public bucket `avatars`, 2 MB limit, PNG/JPG/WebP, each user can write only to the folder named by their own user id. Verify under **Storage**. Site images are local SVG illustrations in `frontend/assets/images` (replace with photos if you like).

## 7. Start
```
cd backend
npm.cmd install
npm.cmd start
```
(macOS/Linux: `npm install && npm start`.) Open **http://localhost:5000**.

If you serve the frontend elsewhere (e.g. VS Code Live Server), set `API_BASE_URL: "http://localhost:5000"` in `config.js` and add that origin to `CORS_ORIGINS` in `.env`.

## 8. Test
1. **Sign Up** with name, email, 10-digit phone, password (8+ chars, letters+numbers). Check Supabase > Authentication > Users and Table Editor > profiles.
2. **Login**; you land on the Dashboard. Visiting `bookings.html` while logged out redirects to login.
3. **Bike/Auto/Cab:** fill the form, see the fare, Confirm. Check table `bookings` and `booking_history`.
4. **Parcel:** fill all fields, Confirm. Check `bookings` and `parcel_details`.
5. **My Bookings:** View details, Cancel a pending booking (status becomes cancelled).
6. **Profile:** Edit Profile > Save; Change picture to upload an avatar.
7. **Logout** from the navbar.
8. API check: http://localhost:5000/api/health returns `{"status":"ok"}`.

## Structure
```
RapidoGo/
  frontend/  HTML pages, css/style.css, js/*.js, assets/
  backend/   server.js, config/, routes/, controllers/, middleware/
  supabase/  schema.sql, policies.sql
```
## API (Bearer token required except health)
`GET /api/health` | `GET/PUT /api/profile` | `GET/POST /api/bookings` | `GET /api/bookings/:id` | `PATCH /api/bookings/:id/cancel`

## Troubleshooting
- Server exits with "Missing/placeholder values": fill `backend/.env`.
- Red banner "Supabase is not configured": edit `frontend/js/config.js`.
- "Invalid login": confirm your email first, or disable email confirmation.
- Avatar upload fails: re-run `policies.sql` and check the `avatars` bucket exists.

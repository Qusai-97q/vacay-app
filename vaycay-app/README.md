# Vaycay — Hotel Reservation System

A full-stack hotel reservation platform built for CMPE 312.

- **Frontend:** React 18 + Vite + Tailwind CSS + React Router
- **Backend:** Python + FastAPI + SQLAlchemy + JWT auth
- **Database:** SQLite by default, MySQL-ready (matches the SRS requirement)
- **Schema:** Matches the ERD in `SRS_YAZAN.pdf` Appendix B exactly

---

## Quick Start

### 1. Backend (Terminal 1)

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
python seed.py          # Populate the database
uvicorn app.main:app --reload --port 8000
```

Backend will be live at **http://localhost:8000**.
API docs auto-generated at **http://localhost:8000/docs**.

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Frontend will be live at **http://localhost:5173**.

Open that URL in your browser and you're done.

---

## Test Accounts

After running `python seed.py`, these accounts exist:

| Role | Email | Password |
|---|---|---|
| System Admin | `admin@vaycay.com` | `admin123` |
| Hotel Admin | `mustafa@vaycay.com` | `hotel123` |
| Hotel Admin | `sophie@vaycay.com` | `hotel123` |
| Guest | `john@email.com` | `guest123` |
| Guest | `amira@email.com` | `guest123` |
| Guest | `daniel@email.com` | `guest123` |

After login the app routes you to:
- Guests → home page / `/my-bookings`
- Hotel admin → `/hotel-admin` (dashboard, reservations, rooms, guests, reports, settings)
- System admin → `/admin` (dashboard, hotel verification, user management, analytics, settings)

---

## Project Structure

```
vaycay-app/
├── backend/
│   ├── app/
│   │   ├── core/          # config, database, security (JWT, bcrypt)
│   │   ├── models/        # SQLAlchemy models — matches the SRS ERD
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── routers/       # API endpoints (auth, hotels, rooms, bookings, admin, reviews)
│   │   └── main.py        # FastAPI app entry
│   ├── seed.py            # Populates the DB with sample data
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/           # axios client + endpoint wrappers
    │   ├── components/    # Logo, Navbar, Footer, ProtectedRoute, PageHeader
    │   ├── hooks/         # AuthContext
    │   ├── layouts/       # GuestLayout, AdminLayout
    │   ├── pages/         # All 25+ pages
    │   │   ├── admin/     # SA1–SA5 system admin
    │   │   └── hotel/     # A1–A4 + S6 hotel admin
    │   ├── App.jsx        # router
    │   └── main.jsx
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Pages Implemented

**Guest-facing (matches Figma)**
- Home (with destination search)
- Explore / Top Destinations (Featured Vaycay Escapes)
- Deals
- Search results (with filters)
- Hotel detail (image, description, choose-your-room, reviews)
- About Vaycay
- Contact
- Sign Up (G1) — supports guest or hotel-admin signup
- Log In (G2)

**Guest account**
- My Profile (G3)
- My Bookings (G4) — tabs for upcoming / past / cancelled
- Booking Detail (G5) — with cancel action

**Booking flow**
- Guest details form (B2)
- Secure payment (B3) — never stores card data per SRS REQ-2
- Confirmation (B4) — generates VCY-YYYY-XXXXXX reference

**System Admin (SA1–SA5)**
- Dashboard with stats, recent bookings, revenue by hotel
- Hotel Verification — approve / reject / suspend
- User Management — search, view, delete
- Platform Analytics — KPIs + hotel performance league
- Settings — profile, platform config, security, notifications

**Hotel Admin (A1–A4 + S6)**
- Hotel Dashboard
- Reservations — search, filter, confirm, cancel
- Rooms — full CRUD with modal form
- Guests — aggregated guest history per hotel
- Reports & Analytics — per-hotel performance
- Hotel Settings — edit profile

---

## API Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | JWT login |
| GET  | `/api/auth/me` | any | Current user |
| GET  | `/api/hotels` | — | Public hotel list (active only) |
| GET  | `/api/hotels/admin/all` | system | All hotels (any status) |
| GET  | `/api/hotels/{id}` | — | Hotel detail |
| POST | `/api/hotels` | hotel/sys | Create hotel |
| PATCH| `/api/hotels/{id}` | owner/sys | Update hotel |
| POST | `/api/hotels/{id}/approve\|reject\|suspend` | system | Status change |
| GET  | `/api/hotels/my/managed` | hotel | My hotels |
| GET  | `/api/rooms/hotel/{id}` | — | Rooms for a hotel (excludes booked if dates given) |
| POST/PATCH/DELETE | `/api/rooms/...` | hotel/sys | Room CRUD |
| POST | `/api/bookings` | any | Create booking |
| POST | `/api/bookings/{id}/pay` | owner | Mock payment → confirmed |
| GET  | `/api/bookings/me` | any | My bookings |
| GET  | `/api/bookings/{id}` | owner/admin | Booking detail |
| PATCH/DELETE | `/api/bookings/{id}` | owner/admin | Modify / cancel |
| GET  | `/api/bookings/hotel/{id}/all` | hotel/sys | Bookings for a hotel |
| GET  | `/api/admin/dashboard` | system | Aggregate stats |
| GET  | `/api/admin/analytics` | system | Hotel league |
| GET  | `/api/admin/users` | system | List users |
| DELETE | `/api/admin/users/{id}` | system | Delete user |
| GET/POST | `/api/reviews/...` | any (read) / auth (write) | Reviews |

Full interactive docs at **http://localhost:8000/docs** when backend is running.

---

## Database

**Schema matches the ERD in `SRS_YAZAN.pdf` Appendix B Figure 1.** Seven tables:

- `users` (user_id, name, email, password, phone, role, created_at)
- `hotels` (hotel_id, managed_by → users, name, address, city, country, star_rating, description, image_url, status, created_at)
- `rooms` (room_id, hotel_id → hotels, room_number, type, bed_type, price_per_night, capacity, size_sqm, status, amenities, image_url)
- `bookings` (booking_id, user_id → users, room_id → rooms, check_in, check_out, guests, total_price, status, ref_number, special_requests, created_at)
- `payments` (payment_id, booking_id → bookings, amount, method, paid_at, status)
- `reviews` (review_id, user_id → users, hotel_id → hotels, rating, comment, created_at)
- `admin_logs` (log_id, admin_id → users, action, target_type, target_id, logged_at)

All foreign keys enforce referential integrity (SRS section 6.1).

### Switching to MySQL

Edit `backend/.env`:
```
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/vaycay
```
Then re-run `python seed.py`.

---

## Notes

- Payment is a mocked gateway — card numbers are validated for length/CVV format but **never stored** (per SRS REQ-2 / 5.3 Security).
- Booking total price = nightly rate × nights + 10% tax (matches Figma summary).
- Booking reference codes generated as `VCY-{year}-{6hex}`.
- Overlap detection prevents double-bookings for the same room/dates.
- JWT tokens persist 7 days in `localStorage`.

Made by **Yazan Itani**, EMU AI Engineering, Spring 2025/2026.

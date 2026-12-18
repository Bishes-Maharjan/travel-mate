# TravelMate — Nepal Travel Planning & Booking

TravelMate is a full-stack travel planning and booking web application for Nepal (currency: NPR). Travelers can save their preferences, get ranked package recommendations with a transparent score breakdown, build day-by-day itineraries, and book departures with atomic seat availability validation. Admins manage destinations, packages, departures, bookings, and user accounts.

## Stack

- **Monorepo**: `/server` and `/client` (plain JavaScript ES modules)
- **Server**: Node.js, Express, PostgreSQL, Prisma ORM, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Client**: React (Vite), Tailwind CSS, `react-router-dom`, `axios`, `react-hook-form`, `zod`, `@hookform/resolvers`
- **Tests**: Vitest (recommendation scoring + concurrent booking & cancellation)

## Setup & Run

1. **Install dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Configure environment variables**
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

3. **Start PostgreSQL with Docker**
   ```bash
   docker compose up -d
   ```

4. **Run Prisma migrations and seed the database**
   ```bash
   cd server
   npx prisma migrate dev
   npm run seed
   ```

5. **Start the server and client (one command each in separate terminals)**
   ```bash
   # Terminal 1 (API on http://localhost:5000)
   cd server && npm run dev

   # Terminal 2 (Client on http://localhost:5173)
   cd client && npm run dev
   ```

6. **Run tests**
   ```bash
   cd server && npm test
   ```

## Demo Credentials

- **Admin**: `admin@travelmate.com` / `Admin@123`
- **Traveler**: `demo@travelmate.com` / `Demo@1234`

## Assumptions & Notes

- **Database Check Constraint**: `Departure` includes a PostgreSQL `CHECK` constraint (`booked >= 0 AND booked <= capacity`) in the initial migration, paired with atomic conditional SQL updates in `server/src/services/booking.js` inside `prisma.$transaction`.
- **Recommendation Neutral Defaults**: When a traveler leaves `interests`, `activities`, or `preferredMonth` empty, those factors default to `0.5` (neutral) so they neither penalize nor artificially inflate scores.
- **Soft Deletes**: Destinations and packages are deactivated (`isActive = false`) rather than hard-deleted so historical bookings and itineraries remain intact.
- **Nepali Mobile Validation**: `contactPhone` accepts `98XXXXXXXX` or `97XXXXXXXX` with an optional `+977` prefix.

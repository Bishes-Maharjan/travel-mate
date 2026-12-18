ROLE
You are a senior full-stack engineer. Build "TravelMate", a complete, working web app from scratch in an empty folder. Do not ask me questions; make sensible assumptions and note them in the README. No placeholder code, no TODOs, no fake data in the UI (everything comes from the API/DB). Build in the phases listed at the end and verify each phase actually runs before moving on.

WHAT IT IS
A travel planning and booking site for Nepal (currency: NPR). A traveler saves preferences, gets a ranked list of travel packages with a transparent score breakdown, builds a simple day-by-day itinerary, and books a package with availability validation. An admin manages destinations, packages, departures, bookings and users.

STACK (do not substitute)
- Monorepo: /server and /client, plain JavaScript (ES modules)
- Client: React (Vite), Tailwind CSS, react-router-dom, axios, react-hook-form + zod (@hookform/resolvers)
- Server: Node.js + Express, PostgreSQL, Prisma ORM
- Auth: JWT (Bearer token), bcryptjs for password hashing
- Validation: zod on the server for every request body/query/params
- Security middleware: helmet, cors (allow client origin only), express-rate-limit (stricter on /auth)
- Tests: vitest (or jest) for the scoring and booking logic
- Provide docker-compose.yml for Postgres, .env.example for both apps, and a README with exact setup steps:
  install, docker compose up -d, prisma migrate, seed, npm run dev. One command each for server and client.

DATABASE (Prisma schema)
- User: id, name, email (unique), passwordHash, role (TRAVELER | ADMIN), isActive (default true), createdAt
- Preference: userId (unique, 1-to-1), budgetMin, budgetMax, durationDays, interests String[], activities String[], travelStyle (BUDGET | STANDARD | LUXURY), preferredMonth Int? (1-12)
- Destination: id, name (unique), description, category (NATURE | CULTURE | ADVENTURE | RELIGIOUS | CITY), region, activities String[], imageUrl, isActive
- Package: id, destinationId, title, description, pricePerPerson Int (NPR), durationDays, inclusions String[], interests String[], activities String[], travelStyle, seasonMonths Int[], isActive
- Departure: id, packageId, startDate, capacity, booked (default 0). Seats left = capacity - booked. Add a DB check (or app-level guard) so booked never exceeds capacity or goes below 0.
- Booking: id, userId, departureId, itineraryId?, travelers, totalPrice, status (PENDING | CONFIRMED | CANCELLED), contactPhone, notes?, createdAt
- Itinerary: id, userId, packageId, title, createdAt
- ItineraryItem: id, itineraryId, dayNumber, title, notes?, sortOrder
Add sensible indexes and foreign keys with onDelete rules. Destinations and packages are deactivated (isActive=false), never hard-deleted.

SEED SCRIPT (npm run seed)
- Admin: admin@travelmate.com / Admin@123
- Traveler: demo@travelmate.com / Demo@1234 (with saved preferences)
- 10-12 real Nepal destinations (Pokhara, Chitwan, Lumbini, Kathmandu, Bhaktapur, Nagarkot, Bandipur, Annapurna Base Camp, Everest Base Camp, Rara Lake, Mustang, Ilam) with realistic categories and activities
- 14-18 packages across them, spread across all three travel styles, 1-14 days, NPR 8,000 to 120,000, with seasonMonths set realistically
- 2-4 future departures per package (dates generated relative to today), capacities 4-20, a couple nearly full and one fully booked so availability logic is visibly testable

RECOMMENDATION ENGINE (server/src/services/recommendation.js, pure functions, unit tested)
Score = Budget*0.30 + Interest*0.25 + Duration*0.15 + TravelStyle*0.15 + Season*0.10 + Activity*0.05
Weights live in one config file (config/weights.js) and must sum to 1.
Each factor is a number in [0,1]:
- Budget: price within [budgetMin, budgetMax] -> 1.0; below budgetMin -> 0.9; above budgetMax -> max(0, 1 - (price - budgetMax)/budgetMax)
- Duration: max(0, 1 - |pkgDays - prefDays| / max(pkgDays, prefDays))
- Interest: |package.interests ∩ user.interests| / |user.interests| (0.5 neutral if user chose none)
- Activity: |package.activities ∩ user.activities| / |user.activities| (0.5 neutral if user chose none)
- TravelStyle: same = 1.0, adjacent (BUDGET-STANDARD or STANDARD-LUXURY) = 0.5, else 0
- Season: month of the travel date (or preferredMonth) in seasonMonths = 1.0, adjacent month = 0.5, else 0; no month given = 0.5 neutral
Procedure: fetch active packages whose destination is active -> discard anything with no future departure having seatsLeft >= travelers (and inside the requested date range if one is given) -> compute factors -> weighted score -> sort descending -> return top 10.
Each result returns: package summary, totalScore (0-100, rounded), and a breakdown array [{factor, value, weight, contribution}] so the UI can explain "why this was recommended". Recommendation never reserves anything; availability is rechecked at booking time.

BOOKING (server/src/services/booking.js)
Inside ONE prisma.$transaction:
1. Load the departure; reject if it is in the past or its package/destination is inactive.
2. Atomic seat reservation with a conditional update, for example:
   UPDATE "Departure" SET booked = booked + $n WHERE id = $id AND capacity - booked >= $n
   If 0 rows are affected -> return 409 "Not enough seats available". Never do read-then-write without the condition.
3. Create the Booking (status PENDING). totalPrice = pricePerPerson * travelers, computed on the server only; ignore any price sent by the client.
4. Commit and return the booking.
Cancelling a booking (traveler or admin) restores the seats in a transaction and is allowed only if not already cancelled and the departure has not started. Admin can set PENDING -> CONFIRMED or -> CANCELLED. Write a test that fires many concurrent bookings at a departure with few seats left and asserts no overbooking.

API (all under /api, JSON; errors shaped as {error:{code,message,fields?}} with correct status codes)
Auth: POST /auth/register, POST /auth/login, GET /auth/me
Preferences: GET /preferences, PUT /preferences (auth)
Public: GET /destinations (q, category), GET /destinations/:id, GET /packages (q, category, minPrice, maxPrice, minDays, maxDays, travelStyle, page, limit), GET /packages/:id (includes upcoming departures with seatsLeft)
Recommendations: POST /recommendations (auth; body: optional travelers, dateFrom, dateTo; uses saved preferences)
Itineraries (auth, owner only): GET /itineraries, POST /itineraries, GET /itineraries/:id, DELETE /itineraries/:id, POST /itineraries/:id/items, PUT /itineraries/:id/items/:itemId, DELETE /itineraries/:id/items/:itemId
Bookings (auth, owner only): POST /bookings, GET /bookings, GET /bookings/:id, PATCH /bookings/:id/cancel
Admin (ADMIN role only): full CRUD (soft delete) for /admin/destinations and /admin/packages, POST/PUT/DELETE /admin/packages/:id/departures (cannot lower capacity below booked), GET /admin/bookings (filter by status), PATCH /admin/bookings/:id/status, GET /admin/users, PATCH /admin/users/:id/active

VALIDATION RULES (enforce on BOTH client and server with matching zod schemas)
- name 2-60 chars; email valid, lowercased and trimmed; password min 8 with at least 1 letter and 1 number; confirm-password must match (client)
- budgetMin >= 0, budgetMax >= budgetMin, budgetMax <= 1,000,000; durationDays integer 1-30; interests/activities only from the allowed lists; preferredMonth 1-12
- travelers integer 1-10; contactPhone matches a Nepali mobile format (98/97 + 8 digits, optional +977); notes max 300 chars
- itinerary item: dayNumber integer between 1 and the package's durationDays; title 2-80 chars; notes max 300
- admin forms: price > 0, durationDays 1-30, capacity integer 1-100, departure date must be in the future, seasonMonths values 1-12, names unique
- Reject unknown fields (zod .strict()), validate :id params, cap page size at 50, return field-level errors the UI shows under each input
- Security: hash passwords, never return passwordHash, generic "Invalid email or password" on login failure, inactive users cannot log in, role checked server-side on every admin route, ownership checked on every user-owned resource, JWT expiry 1 day

FRONTEND PAGES (clean, responsive, mobile-first Tailwind; loading, empty and error states everywhere; toast messages for actions)
- Home (hero + featured packages), Register, Login
- Preferences form (budget range, duration, interests, activities, style, preferred month)
- Recommendations: ranked cards with match % and an expandable "Why this score" breakdown bar chart (plain CSS bars, no chart library); filters for travelers and travel dates
- Browse packages with search, filters, pagination
- Package detail: info, inclusions, departures table showing seats left (disabled when full), "Build itinerary" and "Book now"
- Itinerary builder: pick a package, add/edit/remove items grouped by day (Day 1..N)
- Booking form: departure, travelers, phone, notes, live total price, confirmation page
- My Bookings: list with status badges and Cancel button (confirm dialog)
- Admin area (protected route): dashboard counts, destinations, packages (with departures management), bookings (status change), users (activate/deactivate)
- Route guards for logged-in and admin routes; token kept in localStorage; auto-logout on 401; axios interceptor attaches token

CODE QUALITY
- Server layout: routes -> controllers -> services -> prisma; shared zod schemas; central error handler; async wrapper; no business logic in routes
- Client layout: pages/, components/, api/, context/AuthContext, hooks/
- ESLint + Prettier config, meaningful names, short comments only where logic is non-obvious
- Include a REST client file (requests.http) with a sample call for every endpoint

PHASES (verify each by running it)
1. Repo scaffold, docker Postgres, Prisma schema, migration, seed
2. Auth + preferences + validation middleware + error handler
3. Destinations/packages/departures (public + admin APIs)
4. Recommendation service + unit tests + endpoint
5. Booking transaction + cancellation + concurrency test + itinerary APIs
6. Frontend: auth, layout, routing, browse, package detail
7. Frontend: preferences, recommendations with breakdown, itinerary builder, booking, my bookings
8. Admin UI, polish (empty/loading/error states), README

DEFINITION OF DONE (test and report each)
- Fresh clone + README steps gives a running app with seeded data
- Register -> set preferences -> see ranked results with breakdown -> build itinerary -> book -> see booking in history
- Booking more seats than remain is rejected with a clear message; the last seat can be booked once, never twice
- Cancelling restores seats; admin confirming/cancelling updates the traveler's view
- Invalid input shows field errors on the client and is also rejected by the server when sent directly via curl/Postman
- A traveler token gets 403 on admin routes and 404/403 on another user's bookings and itineraries
- All unit tests pass
At the end, give me a short summary: what was built, how to run it, assumptions made, and anything left out.
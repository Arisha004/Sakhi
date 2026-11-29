# Sakhi: women-only rides for university students

![Sakhi logo](assets/logo-full.svg)

**Theme 01: Smart Society & Civic Innovation** · Problem to Product 2026, GDG on Campus COMSATS Lahore

**Live demo:** _paste your Vercel/Netlify link here_

## The problem
Many female students in Lahore avoid ride-hailing, vans or public transport after dark because of harassment and safety worries. They cannot confirm who is arriving, and have no quick way to raise an alarm.

## The solution
Sakhi is a mobile-first web app where verified students ride only with women drivers, with safety built into every step.

| Safety layer | What it does |
|---|---|
| Verified accounts | Sign-up with a student email and a trusted contact |
| Ride PIN match | A 4-digit PIN is shown before pickup. The rider must say it, or the student does not board |
| Live trip sharing | WhatsApp / SMS link; the contact opens a live tracking page |
| After-dark guard | Uses live daylight data; after sunset, trip sharing and check-ins are locked on |
| Route guard + check-ins | Flags a deviation from the planned route; mid-ride "Are you okay?" prompt |
| SOS and Fake call | Alert the circle with GPS location, call Police 15 / Rescue 1122, or trigger a realistic fake call |

## Demo walkthrough (test login)
1. Open the live link, tap **Launch app**, then **Use demo account** (or sign in with `demo@students.demo.pk` / `sakhi123`). You can also create your own account.
2. Search a destination (live OpenStreetMap search) or tap a popular place. See the real route, distance and fare.
3. Book, wait for the rider match, and note the plate and ride PIN. Tap **Share** to open WhatsApp/SMS, then **I'm in the car**.
4. Answer the safety check-in, try Fake call, Test route guard and SOS. Arrive and rate the ride.
5. Check the **Trips** tab and **Safety > Safety log**: everything you did was saved in the database.

## Database
All app data is stored in a real database (**IndexedDB**, in `js/db.js`), not in code:

| Table | Holds |
|---|---|
| `users` | name, email, phone, PBKDF2-hashed password + salt, preferences (language, theme) |
| `contacts` | trusted contacts per user |
| `riders` | verified riders (name, rating, plate, vehicle) used for matching |
| `places` | popular destinations with coordinates |
| `trips` | every ride with status `searching → matched → in_progress → completed / cancelled`, fare, PIN, rating |
| `incidents` | safety log: shares, check-ins, SOS, fake calls, route alerts |

IndexedDB lives in the user's browser. To move to a cloud database later (for example Supabase/Postgres), only `js/db.js` needs to change.

## What is real, what is simulated
| Real | Simulated (prototype) |
|---|---|
| Accounts, trips, contacts, safety log stored in the database | Rider matching (riders are seeded records) |
| Place search: OpenStreetMap Nominatim | Payments and wallet |
| Road route, distance and time: OSRM | Live driver position (animated along the real route) |
| Daylight and temperature: Open-Meteo (drives the after-dark guard) | |
| GPS location, WhatsApp / SMS links, `tel:` calls to 15 and 1122 | |

If a public API is unreachable, the app falls back to saved places and an estimated route. Map data © OpenStreetMap contributors. No API keys are used.

## Tech stack
Plain HTML, CSS and JavaScript (no framework, no backend). IndexedDB, Web Crypto (PBKDF2), Geolocation, Web Audio. Fonts: Plus Jakarta Sans, Noto Nastaliq Urdu.

## Folder structure
```
index.html          landing page + app shell
css/style.css       design system, glass UI, landing page
js/data.js          translations (EN/UR), ride pricing, seed places
js/util.js          helpers and inline SVG icons
js/db.js            IndexedDB database layer, seeding, password hashing
js/api.js           live data: Nominatim, OSRM, Open-Meteo, geolocation
js/landing.js       landing page interactions
js/app.js           core: state, navigation, glass bar + tab bar, overlays
js/auth.js          sign-up, login, session, profile
js/ride.js          home, search, route + fare, matching, trip, rating, history
js/safety.js        circle, SOS, check-ins, route guard, fake call, sharing, tracking page
js/main.js          entry point (boots the app)
assets/             character artwork (WebP) and logo
tests/              end-to-end test
docs/               validation survey
```

## Run locally
```
python -m http.server 8000
```
Open http://localhost:8000 (a local server is needed for the secure-context features).

## Tests
```
npm install
npm test
```
Plays the whole journey (landing, login/back navigation, signup, DB writes, search, route, booking, cancel, matching, sharing, fake call, route guard, SOS, check-in, rating, history, profile, logout, session restore, account deletion, tracking page, offline fallback) in a simulated browser.

## Deploy (free)
Import the GitHub repo into **Vercel** or **Netlify** (no build command, output directory is the repo root), or enable **GitHub Pages** on the main branch.

## Validation
_Fill in with your real survey results. See `docs/validation-survey.md` for the questions._

## Credits
Character artwork provided by the team. Code written with help from AI coding assistants (Claude), as the hackathon rules allow.

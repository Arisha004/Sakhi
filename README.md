<p align="center">
  <img src="assets/logo-full.svg" alt="Sakhi" width="320">
</p>

<p align="center"><b>Your ride. Your circle.</b><br>Women-only rides for university students in Lahore, with safety built into every step.</p>

<p align="center">
  <img alt="Hackathon" src="https://img.shields.io/badge/Problem%20to%20Product-2026-E11D74">
  <img alt="Theme" src="https://img.shields.io/badge/Theme%2001-Smart%20Society%20%26%20Civic%20Innovation-2A1245">
  <img alt="Stack" src="https://img.shields.io/badge/Stack-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-F59E0B">
  <img alt="Tests" src="https://img.shields.io/badge/E2E%20checks-54%20passing-10B981">
</p>

<p align="center">
  <b><a href="https://guileless-muffin-7c99fb.netlify.app">Live demo</a></b> ·
  Demo login: <code>demo@students.demo.pk</code> / <code>sakhi123</code> ·
  GDG on Campus COMSATS Lahore
</p>

<p align="center"><img src="docs/screenshots/01-landing.png" alt="Sakhi landing page" width="860"></p>

## Contents
[The problem](#the-problem) · [The solution](#the-solution) · [Screenshots](#screenshots) · [Try it in 2 minutes](#try-it-in-2-minutes) · [What Sakhi adds](#what-sakhi-adds) · [How it works](#how-it-works) · [Database](#database) · [Real vs simulated](#real-vs-simulated) · [Tech stack](#tech-stack) · [Project structure](#project-structure) · [Run and deploy](#run-and-deploy) · [Tests](#tests) · [Validation](#validation) · [Limitations and roadmap](#limitations-and-roadmap) · [Credits](#credits)

## The problem
Getting home after a late class should be simple. For many women students in Lahore it is not. Public transport and ride-hailing both come with real safety worries: you cannot be sure who is arriving, and if something feels wrong there is no quick way to ask for help.

Published research and news reports back this up (details and links in [Validation](#validation)):

- About **82%** of 903 women commuters in an Aurat Foundation / UN Women audit reported harassment at bus stops in Lahore (2017).
- A media survey found **30%** of women who use ride-hailing had felt unsafe in it and **15%** reported harassment (2019).
- In December 2025 Pakistan's Federal Ombudsperson asked Yango and inDrive to prove their anti-harassment compliance after multiple complaints.
- Poor lighting at night and low awareness of harassment are among the main concerns in a study of women's security in Lahore's public transport.

**Who faces it:** female university students who travel in the evening and rely on ride-hailing apps, vans or rickshaws.

## The solution
Sakhi is a mobile-first web app where verified students ride only with women riders and drivers, and where every ride is wrapped in safety tools that work without installing anything.

| Safety layer | What it does |
|---|---|
| Verified accounts | Sign up with a student email and a trusted contact (stored in the database) |
| Ride PIN match | A 4-digit PIN is shown before pickup. The rider must say it, or you do not board |
| After-dark guard | Reads live daylight data. After sunset, trip sharing and check-ins are locked on for every ride |
| Live trip sharing | One tap opens WhatsApp or SMS with a link. Your contact opens a live tracking page, no app needed |
| Route guard and check-ins | Flags a deviation from the planned route and asks "Are you okay?" mid-ride |
| SOS and Fake call | Alert your circle with your GPS location, call Police 15 or Rescue 1122, or trigger a realistic fake call |

## Screenshots
<table><tr><td align="center"><img src="docs/screenshots/02-login.png" width="200" alt="Sign in or create an account"><br><sub>Sign in or create an account</sub></td><td align="center"><img src="docs/screenshots/03-home.png" width="200" alt="Home with live daylight status"><br><sub>Home with live daylight status</sub></td><td align="center"><img src="docs/screenshots/04-route-and-fare.png" width="200" alt="Real route, fare and after-dark guard"><br><sub>Real route, fare and after-dark guard</sub></td></tr><tr><td align="center"><img src="docs/screenshots/05-rider-pin.png" width="200" alt="Verified rider and ride PIN"><br><sub>Verified rider and ride PIN</sub></td><td align="center"><img src="docs/screenshots/06-trip.png" width="200" alt="Trip with route guard and SOS"><br><sub>Trip with route guard and SOS</sub></td><td align="center"><img src="docs/screenshots/07-safety-checkin.png" width="200" alt="Mid-ride safety check-in"><br><sub>Mid-ride safety check-in</sub></td></tr><tr><td align="center"><img src="docs/screenshots/08-arrival.png" width="200" alt="Arrival and rating"><br><sub>Arrival and rating</sub></td><td align="center"><img src="docs/screenshots/09-trips.png" width="200" alt="Trip history from the database"><br><sub>Trip history from the database</sub></td><td align="center"><img src="docs/screenshots/10-safety.png" width="200" alt="Your circle, fake call, location share, SOS"><br><sub>Your circle, fake call, location share, SOS</sub></td></tr></table>
<sub>Captured from the app in an offline test browser, so the map shows the estimated-route fallback. With internet access it draws the live OpenStreetMap route.</sub>

## Try it in 2 minutes
1. Open the live link and tap **Launch app**, then **Use demo account** (or create your own account).
2. Search a destination (live OpenStreetMap search) or tap a popular place. See the real route, distance and fare.
3. Tap **Book ride**. When the rider is matched, note the plate and the **ride PIN**, then tap **Share trip** to open WhatsApp or SMS.
4. Tap **I'm in the car**. Answer the safety check-in, try **Fake call**, **Test route guard** and **SOS**.
5. Arrive, rate the ride, then open the **Trips** tab and **Safety > Safety log**. Everything you did was saved in the database.

## What Sakhi adds
Sakhi is not the first women-focused ride service. VSisters (launched June 2025) offers women-only cars and bikes, and SheDrives (launched September 2024 in Lahore) serves women and trans people. Mainstream apps such as inDrive already offer live trip sharing and route-deviation detection. Sakhi does not claim those features as unique. Its contribution is combining them in a **student-first flow** with:

- a **PIN the rider must say** before you board,
- an **after-dark guard** driven by live daylight data, and
- a **fake call** and a **tracking link that needs no app**,

all as a free, installable-free web app built in a weekend.

## How it works
```mermaid
flowchart LR
  A[Landing page] --> B[Sign up / Login]
  B --> C[Search place]
  C --> D[Real route + fare]
  D --> E[Book]
  E --> F[Rider match + PIN]
  F --> G[Trip: check-ins, SOS, fake call, sharing]
  G --> H[Rate + history]
```

Every trip moves through these states, and each change is written to the database:

```mermaid
stateDiagram-v2
  [*] --> searching
  searching --> matched
  searching --> cancelled
  matched --> in_progress
  matched --> cancelled
  in_progress --> completed
```

## Database
All app data is stored in a real database (**IndexedDB**, `js/db.js`), not hard-coded in the UI.

| Table | Holds |
|---|---|
| `users` | name, email, phone, PBKDF2-hashed password and salt, preferences (language, theme) |
| `contacts` | trusted contacts per user |
| `riders` | verified riders (name, rating, plate, vehicle) used for matching |
| `places` | popular destinations with coordinates |
| `trips` | every ride: status, route distance, fare, PIN, rider, rating and tags |
| `incidents` | safety log: shares, check-ins, SOS, fake calls and route alerts |

IndexedDB lives in the user's browser. Moving to a cloud database (for example Postgres or Supabase) means replacing `js/db.js` only.

## Real vs simulated
| Real | Simulated (prototype) |
|---|---|
| Accounts, contacts, trips and safety log stored in the database | Rider matching: riders are seeded records |
| Place search: OpenStreetMap Nominatim | Payments and wallet |
| Road route, distance and time: OSRM | Live driver movement (animated along the real route) |
| Daylight and temperature: Open-Meteo (drives the after-dark guard) | Student email verification |
| GPS location, WhatsApp and SMS links, `tel:` calls to 15 and 1122 | The SOS alert reaches your own contacts only, not an authority |

If a public API is unreachable, the app falls back to saved places and an estimated route. No API keys are used.

## Tech stack
Plain **HTML, CSS and JavaScript**, no framework and no backend. IndexedDB, Web Crypto (PBKDF2), Geolocation and Web Audio. Free public APIs: OpenStreetMap Nominatim, OSRM, Open-Meteo. Fonts: Plus Jakarta Sans and Noto Nastaliq Urdu. English and Urdu (right-to-left), light and dark mode.

## Project structure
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
docs/               validation survey and screenshots
tests/              end-to-end test
```

## Run and deploy
```bash
python -m http.server 8000   # then open http://localhost:8000
```
A local server (or https) is needed for the secure-context features. To deploy free, import the repo into **Vercel** or **Netlify** (framework: *Other*, no build command, output directory: repo root), or enable **GitHub Pages** on the main branch.

## Tests
```bash
npm install
npm test
```
The end-to-end test (54 checks) plays the whole journey in a simulated browser with a fake IndexedDB: landing, back navigation, sign-up and login, database writes, search, route, booking, cancel, matching, sharing links, fake call, route guard, SOS, check-in, rating, history, profile, log out, session restore, account deletion, the tracking page and the offline fallback.

## Validation
### Secondary research (published sources)
| Finding | Source |
|---|---|
| About 82% of 903 women commuters reported harassment at bus stops (Aurat Foundation / UN Women audit) | [Dawn, Dec 2017](https://www.dawn.com/news/1377754) |
| A review of Lahore transport research cites 85% of women reporting harassment on public transport, and 90% in a UN Women audit (secondary citation) | [MDPI Safety, 2025](https://www.mdpi.com/2313-576X/11/3/82) |
| 30% of women ride-hailing users felt unsafe, 15% reported harassment (media survey, sample size not stated) | [Profit, Jan 2019](https://profit.pakistantoday.com.pk/2019/01/14/can-women-only-ride-hailing-services-solve-the-harassment-problem) |
| Poor night lighting and low awareness of harassment are main concerns in Lahore public transport | [Saleemi et al., Univ. of Portsmouth](https://researchportal.port.ac.uk/en/publications/analyzing-womens-security-in-public-transportation-in-developing-/) |
| Federal Ombudsperson asked Yango and inDrive to prove compliance after harassment complaints; inDrive describes GPS tracking, route-deviation detection and sharing with up to five contacts | [Express Tribune, Dec 2025](https://tribune.com.pk/story/2580125/yango-indrive-grilled-over-passenger-safety-complaints) |
| Lahore police arrested a ride-hailing driver accused of harassing and assaulting a woman | [Express Tribune, Apr 2026](https://tribune.com.pk/story/2601169/lahore-police-arrest-ride-hailing-driver-for-allegedly-harassing-woman) |
| A woman allegedly jumped from a moving inDrive bike in Johar Town to escape harassment (reported allegation) | [Daily Pakistan, Oct 2026](https://en.dailypakistan.com.pk/27-Oct-2026/lahore-woman-risks-her-life-to-escape-sexual-harassment-during-indrive-bike-ride) |
| Students rely on inDrive, Yango and Bykea to commute in Lahore, Karachi and Islamabad | [Daily Pakistan](https://en.dailypakistan.com.pk/?p=304964) |
| Existing women-focused services: VSisters (2025) and SheDrives (2024, Lahore) | [Arab News, Sep 2025](https://www.arabnews.com/node/2614510/pakistan), [GCN](https://gcn.ie/pakistan-trans-ride-sharing-app/) |

Some figures date from 2017 to 2019 and some come from media surveys, so we treat them as context for the problem, not as proof about Sakhi itself.

### Primary research (our own survey)
<!--
Fill in with REAL responses only. Questions are in docs/validation-survey.md.
We asked N female students (how: class WhatsApp groups / in person):
| Question | Result |
|---|---|
| Avoided or delayed a ride because of safety worries | X of N |
| Most helpful feature | ... |
Add a screenshot of the replies to docs/ and link it here.
-->
_Survey of our own peers: see `docs/validation-survey.md` for the questions we used._

## Limitations and roadmap
**Limitations (it is a prototype):** rider matching and payments are simulated; the database lives in each browser rather than on a shared server; student email is not verified; Urdu is only partly translated on newer screens; the public APIs have fair-use limits.

**Roadmap:** a shared cloud database, real email and student-ID verification, driver onboarding with document checks, live GPS driver tracking, in-app support with escalation to authorities, and data-protection hardening.

**Development history:** v1 landing page and design system, v2 app shell and database, v3 ride flow with live data, v4 safety tools and tracking page, v5 tests and documentation.

## Credits
Team Sakhi, GDG on Campus COMSATS Lahore, Problem to Product 2026.
<!-- Add team member names here. -->

Character artwork provided by the team. Code written with help from AI coding assistants (Claude), as the hackathon rules allow.
Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors; routing by OSRM; weather by Open-Meteo.

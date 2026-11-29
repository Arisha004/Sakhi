# Sakhi: women-only rides for university students

![Sakhi logo](assets/logo-full.svg)

**Theme 01: Smart Society & Civic Innovation** · Problem to Product 2026, GDG on Campus COMSATS Lahore

> **Status: v4.** Safety tools: your circle, SOS, check-ins, route guard, fake call, WhatsApp/SMS sharing, live tracking page and safety log.

## The problem
Many female students in Lahore avoid ride-hailing, vans or public transport after dark because of harassment and safety worries. They cannot confirm who is arriving, and have no quick way to raise an alarm.

## The idea
Sakhi is a mobile-first web app where verified students ride only with women drivers, with safety built into every step.

## Roadmap
| Version | Scope | Status |
|---|---|---|
| v1 | Landing page, design system, project setup | done |
| v2 | App shell, sign-up / login, database | done |
| v3 | Ride flow with live places, route and daylight data | done |
| v4 | Safety tools, WhatsApp/SMS sharing, live tracking link | done |
| v5 | End-to-end tests, full README, validation results | next |

## Demo login
Tap **Launch app**, then **Use demo account** (`demo@students.demo.pk` / `sakhi123`), or create your own account. Data is stored in an IndexedDB database in your browser.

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
docs/               validation survey
```

## Run locally
```
python -m http.server 8000
```
Open http://localhost:8000

## Credits
Character artwork provided by the team. Code written with help from AI coding assistants (Claude), as the hackathon rules allow.

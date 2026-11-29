# Sakhi: women-only rides for university students

![Sakhi logo](assets/logo-full.svg)

**Theme 01: Smart Society & Civic Innovation** · Problem to Product 2026, GDG on Campus COMSATS Lahore

> **Status: v1.** Landing page, design system and project setup. The ride app itself is built in the next versions.

## The problem
Many female students in Lahore avoid ride-hailing, vans or public transport after dark because of harassment and safety worries. They cannot confirm who is arriving, and have no quick way to raise an alarm.

## The idea
Sakhi is a mobile-first web app where verified students ride only with women drivers, with safety built into every step: verified accounts, a ride PIN checked before boarding, live trip sharing, an after-dark guard, SOS and a fake call.

## Roadmap
| Version | Scope |
|---|---|
| **v1** | Landing page, design system, project setup (this version) |
| v2 | App shell with sticky glass top bar and tab bar, sign-up / login, database |
| v3 | Ride flow with live places, route and daylight data |
| v4 | Safety tools, WhatsApp/SMS sharing, live tracking link |
| v5 | End-to-end tests, full README, validation results |

## Tech stack
Plain HTML, CSS and JavaScript. No framework, no backend, no API keys. Fonts: Plus Jakarta Sans, Noto Nastaliq Urdu.

## Folder structure
```
index.html          landing page
css/style.css       design system, glass UI, landing page
js/util.js          helpers and inline SVG icons
js/landing.js       landing page interactions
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

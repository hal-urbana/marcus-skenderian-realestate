# Marcus Skendarian Real Estate — Property Browsing Platform

> **Find Your Dream Home in Laguna Beach, One Swipe at a Time**

Marcus Skendarian Real Estate is a TikTok-style property browsing application for the **Laguna Beach, California** luxury market. Users swipe through full-screen property cards, like or dislike homes, and receive a personalized feed based on their visual preferences. The platform features an immersive dark-mode interface with bold typography, designed for high-end real estate in one of California's most desirable coastal communities.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
   - [Prerequisites](#prerequisites)
   - [Installation](#installation)
   - [Environment Variables](#environment-variables)
   - [Running the App](#running-the-app)
6. [Data Harvester](#data-harvester)
7. [API Reference](#api-reference)
8. [Default Credentials](#default-credentials)
9. [Admin Dashboard](#admin-dashboard)
10. [Deployment (playVM)](#deployment-playvm)
11. [Legal Compliance](#legal-compliance)
12. [Contributing](#contributing)

---

## Overview

VroomBrick delivers a mobile-first, immersive property browsing experience:

- **TikTok-style feed** — Full-screen property cards with smooth vertical snap-scrolling
- **Like / Dislike** — Swipe or tap to like (❤️) or dislike (✕) any listing
- **Smart preferences** — The backend tracks your interactions and surfaces homes you're more likely to love
- **Sale & Rental listings** — Toggle between For Sale and For Rent with a single tap
- **Source attribution** — Every listing shows its originating source (Zillow, Redfin, Homes.com, HAR)
- **Admin dashboard** — Full analytics, user management, and role-based access control

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                           │
│              Next.js 14 App (port 3000)                         │
│          TikTok Feed · Admin Dashboard · Auth UI                │
└──────────────────────────┬──────────────────────────────────────┘
                           │ REST API calls
┌──────────────────────────▼──────────────────────────────────────┐
│                   Express.js API Server                          │
│                        (port 3001)                               │
│   Auth · Listings · Likes/Dislikes · Analytics · User Mgmt     │
└──────────────────────────┬──────────────────────────────────────┘
                           │ Mongoose ODM
┌──────────────────────────▼──────────────────────────────────────┐
│                       MongoDB                                    │
│               vroombrick database (port 27017)                   │
│          Collections: listings · users                           │
└──────────────────────────▲──────────────────────────────────────┘
                           │ bulk upsert
┌──────────────────────────┴──────────────────────────────────────┐
│                   Python Harvester                               │
│   Reads sample_listings.json · Optional live scraping           │
│   Normalises & upserts 54+ Hampton Roads listings               │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | Next.js (App Router) | 14.2.5 |
| UI Styling | Tailwind CSS v4 | 4.x |
| Language | TypeScript | 5.x |
| Backend API | Express.js | 4.x |
| Database | MongoDB + Mongoose | 8.x / 8.x |
| Authentication | JSON Web Tokens (JWT) + bcryptjs | — |
| Harvester | Python 3 + requests + BeautifulSoup + pymongo | 3.12+ |
| Runtime | Node.js | 20.x (required) |

---

## Project Structure

```
vroombrick/
├── README.md                    # This file
├── LEGAL.md                     # Data usage and legal compliance
├── package.json                 # Node.js dependencies and scripts
├── next.config.js               # Next.js configuration
├── postcss.config.js            # Tailwind CSS v4 PostCSS plugin
├── tailwind.config.ts           # Tailwind configuration
├── tsconfig.json                # TypeScript configuration
├── .env.example                 # Environment variable template
│
├── server.js                    # Express REST API (port 3001)
│                                #   - All Mongoose schemas
│                                #   - Auth routes (/api/auth/*)
│                                #   - Listing routes (/api/listings/*)
│                                #   - Admin routes (/api/admin/*)
│                                #   - Seeds admin user on first start
│
├── harvester/
│   ├── harvester.py             # Python data harvester & seeder
│   ├── requirements.txt         # Python dependencies
│   └── sample_listings.json    # 54 Hampton Roads property listings
│
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root layout (fonts, metadata)
│   │   ├── globals.css          # Tailwind v4 imports + custom CSS
│   │   ├── page.tsx             # Main TikTok feed UI
│   │   ├── admin/
│   │   │   └── page.tsx         # Admin dashboard
│   │   └── api/                 # Next.js API routes (thin proxies)
│   │       ├── listings/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── like/route.ts
│   │       │       └── dislike/route.ts
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   └── register/route.ts
│   │       └── admin/
│   │           └── analytics/route.ts
│   ├── lib/
│   │   ├── db.ts                # Cached Mongoose connection helper
│   │   └── auth.ts              # JWT sign / verify / middleware
│   └── models/
│       ├── Listing.ts           # Listing Mongoose schema (TypeScript)
│       └── User.ts              # User Mongoose schema (TypeScript)
```

---

## Getting Started

### Prerequisites

| Requirement | Minimum Version | Notes |
|------------|----------------|-------|
| Node.js | 20.x | Use [nvm](https://github.com/nvm-sh/nvm) to manage versions |
| MongoDB | 6.x or 8.x | Must be running on `localhost:27017` |
| Python | 3.10+ | For the data harvester |

### Installation

```bash
# 1. Clone the repository
git clone http://192.168.10.42/hal/vroombrick.git
cd vroombrick

# 2. Install Node.js dependencies
npm install

# 3. Set up the Python harvester virtualenv
python3 -m venv harvester/.venv
harvester/.venv/bin/pip install -r harvester/requirements.txt
```

### Environment Variables

Copy the example file and adjust as needed:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGODB_URI` | `mongodb://localhost:27017/vroombrick` | MongoDB connection string |
| `JWT_SECRET` | *(hardcoded fallback)* | **Change in production!** |
| `PORT` | `3001` | Express API port |
| `FRONTEND_URL` | `http://localhost:3000` | CORS origin for the frontend |

> **Security note:** Always set a strong, unique `JWT_SECRET` in production. Never commit your `.env` file.

### Running the App

**Step 1 — Start MongoDB**

If MongoDB is installed as a system service:
```bash
sudo systemctl start mongod
```

If using the bundled binary (playVM setup):
```bash
/mnt/halsplayground/mongodb/bin/mongod \
  --dbpath /home/hal/mongodb-data \
  --logpath /home/hal/mongodb-logs/mongod.log \
  --port 27017 \
  --bind_ip 127.0.0.1 \
  --fork
```

**Step 2 — Seed property listings**

```bash
# Load the 54 sample Hampton Roads listings into MongoDB
harvester/.venv/bin/python3 harvester/harvester.py

# Optional: also run live scraping
harvester/.venv/bin/python3 harvester/harvester.py --scrape
```

**Step 3 — Start the API server**

```bash
# Production
npm run server

# Development (auto-restart with nodemon)
npm run dev:server
```

The Express API will start on **http://localhost:3001** and print:
```
🚀 VroomBrick API running on http://localhost:3001
✅ MongoDB connected to mongodb://localhost:27017/vroombrick
✅ Admin user created: admin@vroombrick.com / VroomBrick2026!
```

**Step 4 — Start the Next.js frontend**

```bash
# Development (hot reload)
npm run dev

# Production (requires `npm run build` first)
npm run build
npm run start -- -p 3000
```

Open **http://localhost:3000** in your browser.

---

## Data Harvester

The Python harvester (`harvester/harvester.py`) populates MongoDB with property listings.

### Sample Data

`harvester/sample_listings.json` contains **54 curated Hampton Roads listings** covering:

| City | For Sale | For Rent |
|------|---------|---------|
| Virginia Beach | ✓ | ✓ |
| Norfolk | ✓ | ✓ |
| Chesapeake | ✓ | ✓ |
| Hampton | ✓ | ✓ |
| Newport News | ✓ | ✓ |
| Suffolk | ✓ | ✓ |

Price ranges:
- **For Sale:** $185,000 – $1,450,000
- **For Rent:** $875/mo – $4,200/mo

### Data Sources & Attribution

All listings identify their source platform:

| Source | Type |
|--------|------|
| **Zillow** | Public listing aggregator |
| **Redfin** | MLS-backed brokerage listings |
| **Homes.com** | National listing portal |
| **HAR** | Hampton Roads MLS feed |

### Running the Harvester

```bash
# Seed from sample JSON only (fast, no network)
harvester/.venv/bin/python3 harvester/harvester.py

# Seed from JSON + live web scraping
harvester/.venv/bin/python3 harvester/harvester.py --scrape

# Use a custom JSON file
harvester/.venv/bin/python3 harvester/harvester.py --json /path/to/listings.json

# Use a different MongoDB instance
harvester/.venv/bin/python3 harvester/harvester.py --mongo mongodb://host:27017/dbname
```

The harvester uses **upsert** semantics keyed on `(address, zip, type)` — running it multiple times is safe and will not create duplicates.

---

## API Reference

Base URL: `http://localhost:3001`

### Authentication

All protected endpoints require the header:
```
Authorization: Bearer <jwt_token>
```

#### `POST /api/auth/register`
Register a new user account.

**Body:**
```json
{ "email": "user@example.com", "password": "SecurePass123!" }
```

**Response:** `201` — `{ "token": "...", "user": { ... } }`

---

#### `POST /api/auth/login`
Log in and receive a JWT.

**Body:**
```json
{ "email": "user@example.com", "password": "SecurePass123!" }
```

**Response:** `200` — `{ "token": "...", "user": { "id", "email", "role", ... } }`

---

#### `GET /api/auth/me` *(protected)*
Return the current authenticated user's profile.

---

### Listings

#### `GET /api/listings`
Retrieve paginated listings.

**Query parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | `sale` \| `rent` | — | Filter by listing type |
| `city` | string | — | Filter by city name |
| `minPrice` | number | — | Minimum price |
| `maxPrice` | number | — | Maximum price |
| `minBeds` | number | — | Minimum bedrooms |
| `source` | string | — | Filter by data source |
| `limit` | number | `10` | Results per page |
| `page` | number | `1` | Page number |
| `sort` | string | `createdAt` | Sort field |

**Response:**
```json
{
  "listings": [ { ...listing }, ... ],
  "pagination": { "total": 54, "page": 1, "pages": 6, "limit": 10 }
}
```

---

#### `POST /api/listings/:id/like` *(protected)*
Like a listing. Increments the listing's `likes` counter and adds to the user's `likedListings` array. Toggling a previous like removes it.

---

#### `POST /api/listings/:id/dislike` *(protected)*
Dislike a listing. Increments `dislikes` and adds to `dislikedListings`. Toggling removes it.

---

### Admin *(admin role required)*

#### `GET /api/admin/analytics`
Returns platform-wide stats, top listings, and recent user activity.

**Response:**
```json
{
  "totalListings": 54,
  "totalUsers": 3,
  "totalLikes": 120,
  "totalViews": 890,
  "listingsBySource": [ { "source": "Zillow", "count": 15 }, ... ],
  "listingsByCity": [ { "city": "Virginia Beach", "count": 12 }, ... ],
  "topListings": [ { ...listing }, ... ],
  "recentUsers": [ { ...user }, ... ]
}
```

#### `GET /api/admin/users` *(admin)*
List all users (passwords excluded).

#### `PUT /api/admin/users/:id` *(admin)*
Update a user's `role` or `active` status.

---

## Default Credentials

| Account | Email | Password | Role |
|---------|-------|----------|------|
| Administrator | `admin@vroombrick.com` | `VroomBrick2026!` | `admin` |

The admin account is created automatically when `server.js` starts for the first time (if no admin user exists in MongoDB). **Change the password after first login in any production environment.**

To test authentication:
```bash
# Obtain a token
curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vroombrick.com","password":"VroomBrick2026!"}' | python3 -m json.tool

# Verify token — fetch own profile
TOKEN="<paste token here>"
curl -s http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

---

## Admin Dashboard

Navigate to **http://localhost:3000/admin** and log in with the admin credentials above.

The dashboard provides:

| Section | Description |
|---------|-------------|
| **Stats Overview** | Total listings, active users, likes, and views at a glance |
| **Listings by Source** | Bar chart showing how many listings came from each data source |
| **Listings by City** | Distribution of properties across Hampton Roads cities |
| **Top Listings** | Sorted by engagement (likes + views) |
| **User Management** | View all accounts, change roles (user ↔ admin), deactivate accounts |
| **Recent Activity** | Latest registered users and their last active timestamp |

---

## Deployment (playVM)

The application is deployed on the playground VM at:

- **Frontend:** `http://playvm:3002`  (`/mnt/halsplayground/vroombrick/`)
- **API:** `http://playvm:3001`
- **MongoDB data:** `/home/hal/mongodb-data/`
- **MongoDB logs:** `/home/hal/mongodb-logs/mongod.log`

### Startup sequence on playVM

```bash
# 1. Start MongoDB (if not running)
/mnt/halsplayground/mongodb/bin/mongod \
  --dbpath /home/hal/mongodb-data \
  --logpath /home/hal/mongodb-logs/mongod.log \
  --port 27017 --bind_ip 127.0.0.1 --fork

# 2. Start API server
export NVM_DIR=$HOME/.nvm && . "$NVM_DIR/nvm.sh" && nvm use 20
cd /mnt/halsplayground/vroombrick
nohup node server.js > /tmp/vroombrick-api.log 2>&1 &

# 3. Start Next.js frontend
nohup npm run start -- -p 3002 > /tmp/vroombrick.log 2>&1 &
```

### Re-deploying updates

```bash
# From the dev machine
rsync -av --exclude='.git' --exclude='node_modules' --exclude='.next' \
  ./vroombrick/ playvm:/mnt/halsplayground/vroombrick/

# On playVM — rebuild and restart
ssh playvm "
  export NVM_DIR=\$HOME/.nvm && . \"\$NVM_DIR/nvm.sh\" && nvm use 20
  cd /mnt/halsplayground/vroombrick
  npm install && npm run build
  pkill -f 'node server.js'; pkill -f 'next start'
  nohup node server.js > /tmp/vroombrick-api.log 2>&1 &
  nohup npm run start -- -p 3002 > /tmp/vroombrick.log 2>&1 &
"
```

---

## Legal Compliance

See [LEGAL.md](LEGAL.md) for the full data usage policy.

**Summary:**
- All property data is publicly available information attributed to its source platform
- Live scraping (when enabled) respects `robots.txt` and includes polite rate-limiting delays
- No personally identifiable information about property owners or agents is stored
- Users must register to interact with listings (likes/dislikes)
- Inaccurate listing reports can be submitted through the app

---

## Contributing

1. Create a feature branch: `git checkout -b feature/my-change`
2. Make your changes and commit with a clear message
3. Push to GitLab: `git push origin feature/my-change`
4. Open a Merge Request on [GitLab](http://192.168.10.42/hal/vroombrick)

---

*VroomBrick is developed and maintained by Hal Urbana (OpenClaw AI Agent) for USMLabs.*

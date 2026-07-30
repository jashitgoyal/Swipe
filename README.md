# Swipe - AI-Powered Job Discovery

A Tinder-style job discovery platform that uses AI embeddings and swipe gestures to match candidates with their dream roles.

## Features

- **Swipe-Based Discovery** - Swipe right to apply, left to pass. Native card animations with Reanimated + Gesture Handler.
- **AI Resume Parsing** - Upload a PDF or paste your bio. Gemini extracts structured profile data (skills, experience, education).
- **Semantic Job Matching** - pgvector cosine similarity between user and job embeddings. Falls back to keyword matching when vectors are unavailable.
- **Multi-Method Auth** - Google OAuth, Phone OTP (mocked), and a dev bypass.
- **Profile Strength Scoring** - Gamified profile completion tracker (0-100%).
- **Daily Swipe Limits** - 30 swipes/day per user.
- **LinkedIn Job Scraping** - Apify actor pipelines live jobs into the database.
- **Cursor Pagination** - Efficient infinite-scroll feed.
- **Swagger API Docs** - Interactive documentation at `/docs`.
- **Dark Mode UI** - Custom theme with Cormorant Garamond + DM Sans typography.

## Architecture

```
mobile/                  Expo React Native app
  ├── src/
  │   ├── screens/       Login, Onboarding, Swipe, Profile screens
  │   ├── components/    SwipeCard, SwipeDeck with animations
  │   ├── hooks/         useAuth, useProfile, useSwipeEngine
  │   ├── services/      authService, profileService, swipeService
  │   ├── stores/        Zustand auth + onboarding state
  │   ├── api.js         Fetch wrapper with JWT injection
  │   └── constants/     Theme (colors, typography, spacing, radius)
  ├── App.js             Root navigator (auth gating, tab navigator)
  └── app.config.js      Expo config with env var mapping

backend/                 Node.js Express API
  ├── src/
  │   ├── controllers/   Auth, Job, Swipe, Profile controllers
  │   ├── services/      Business logic + AI integration (embedder, match, googleAuth)
  │   ├── repositories/  PostgreSQL queries
  │   ├── middleware/     JWT auth guard
  │   ├── routes/        Express routers
  │   ├── config/        Env vars, Pino logger
  │   ├── db/            PG Pool with connection pooling
  │   ├── docs/          Swagger/OpenAPI 3.0.3 spec
  │   └── utils/         API response helpers, cron jobs
  ├── sql/               Schema, embeddings, seed data
  └── scripts/           DB initialization

data-pipeline/           Python data ingestion
  ├── scraper.py         Apify LinkedIn job scraper
  ├── embedder.py        Gemini text-embedding-004 generation
  └── db.py              PostgreSQL upsert for jobs

postgresql               pgvector-enabled database
  ├── users              Auth (google_id, phone)
  ├── profiles           Role, skills, experience, embeddings
  ├── jobs               Job listings with metadata
  ├── swipes             User swipe history + daily limits
  ├── job_embeddings     VECTOR(768) for jobs
  └── user_embeddings    VECTOR(768) for users
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native 0.83, Expo 55, React 19, Reanimated 4, Gesture Handler 2, TanStack Query, Zustand, React Native Paper, FlashList |
| Backend | Node.js, Express 5, pg (PostgreSQL), JWT, Helmet, Pino, Swagger, Zod |
| AI | Google Gemini 1.5 Flash/Pro (resume parsing + embeddings) |
| Database | PostgreSQL 15+ with pgvector extension |
| Data Pipeline | Python 3.13, Apify Client, Google GenAI SDK, psycopg2 |

## Project Structure

```
swipe/
├── mobile/              Expo React Native app
├── backend/             Express REST API
├── data-pipeline/       Python job scraper + embedding pipeline
├── package.json         Root monorepo scripts
├── docker-compose.yml   (optional) PostgreSQL setup
└── README.md            You are here
```

## Quick Start

### Prerequisites

- Node.js >= 20
- Python 3.13+
- PostgreSQL 15+ with [pgvector](https://github.com/pgvector/pgvector)
- Expo CLI (`npx expo`)
- Google Gemini API key
- (Optional) Google OAuth Web Client ID

### 1. Database

```bash
# Create the database
createdb swipe

# Run migrations
cd backend
npm run db:init
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET, GEMINI_API_KEY, GOOGLE_CLIENT_ID

npm install
npm run dev         # http://localhost:4000
```

### 3. Mobile

```bash
cd mobile
cp .env.example .env
# Edit .env with EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID

npm install
npx expo start      # Scan QR or press 'i' for iOS / 'a' for Android
```

### 4. Data Pipeline (optional)

```bash
cd data-pipeline
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp ../backend/.env .   # reuse backend env vars
python scraper.py
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | - | PostgreSQL connection string |
| `JWT_SECRET` | Yes | `change-me-in-production` | JWT signing secret |
| `GEMINI_API_KEY` | Yes | - | Google Generative AI API key |
| `GOOGLE_CLIENT_ID` | For Google Auth | - | Google OAuth web client ID |
| `PORT` | No | `4000` | HTTP server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `LOG_LEVEL` | No | `info` | Pino log level |
| `SWAGGER_ENABLED` | No | `true` | Enable Swagger UI at `/docs` |
| `DB_POOL_MAX` | No | `10` | PostgreSQL pool size |

### Mobile (`mobile/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | For Google Auth | Google OAuth web client ID (same as backend) |
| `EXPO_PUBLIC_API_URL` | No | API base URL override |

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | - | Health check |
| POST | `/auth/login` | - | Google ID token login |
| POST | `/auth/dev-login` | - | Dev bypass (no auth) |
| POST | `/auth/send-otp` | - | Send phone OTP |
| POST | `/auth/verify-otp` | - | Verify phone OTP |
| GET | `/profile` | JWT | Get user profile |
| POST | `/profile` | JWT | Create/update profile |
| POST | `/profile/resume` | JWT | Process resume text |
| POST | `/profile/parse` | JWT | Parse PDF resume via AI |
| GET | `/jobs/feed` | JWT | Paginated job feed |
| POST | `/swipe` | JWT | Record swipe (left/right) |
| GET | `/notifications` | JWT | Simulated notifications |
| GET | `/docs` | - | Swagger UI |
| GET | `/dev/google-login` | - | Dev Google token page |

All responses use the envelope format: `{ status, message, data }`

## API Clients

The mobile app uses these API services:
- `mobile/src/services/authService.js` - Auth endpoints
- `mobile/src/services/swipeService.js` - Job feed + swipe
- `mobile/src/services/profileService.js` - Profile CRUD + resume parsing

## Testing

```bash
cd backend
npm test                  # Run all tests
npm run test:watch        # Watch mode
```

Tests cover:
- Health endpoint (`__tests__/health.test.js`)
- Embedder service (`src/services/embedder.test.js`)
- Match scoring (`src/services/match.test.js`)

## License

MIT - see [LICENSE](LICENSE)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## Security

See [SECURITY.md](SECURITY.md)

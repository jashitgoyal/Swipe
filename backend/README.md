# Swipe Backend

Express 5 REST API for the swipe-based job discovery platform. Handles auth, profile management, job feed generation, swipe recording, and AI-powered resume parsing.

## Architecture

```
src/
├── server.js          Entry point - DB health check, graceful shutdown
├── app.js             Express app setup (middleware, routes, error handler)
├── config/
│   ├── env.js         Environment variables (dotenv + validation)
│   └── logger.js      Pino logger (pretty-print in dev, JSON in prod)
├── db/
│   └── pool.js        PostgreSQL connection pool
├── middleware/
│   └── auth.js        JWT verification (Bearer token)
├── middlewares/
│   └── errorHandler.js AppError classes + global error handler
├── routes/
│   ├── auth.js        POST /auth/login, /send-otp, /verify-otp, /dev-login
│   ├── devGoogleLogin.js GET /dev/google-login (dev token page)
│   ├── profile.js     GET/POST /profile, /resume, /parse
│   ├── jobs.js        GET /jobs/feed
│   ├── swipe.js       POST /swipe
│   └── notifications.js GET /notifications (simulated)
├── controllers/       Request parsing, Zod validation, delegate to services
├── services/
│   ├── auth.service.js    Google OTP, phone OTP, dev bypass, JWT issuance
│   ├── profile.service.js Profile CRUD, resume parsing (Gemini), strength scoring
│   ├── swipe.service.js   Swipe recording, daily limit, match computation
│   ├── jobs.service.js    Feed generation with vector + keyword ranking
│   ├── embedder.js        Gemini embedding generation (768d)
│   ├── match.js           Vector distance scoring + keyword fallback
│   └── googleAuth.js      Google ID token verification
├── repositories/      PostgreSQL queries (one class per domain)
├── docs/
│   └── swagger.js     OpenAPI 3.0.3 spec (auto-generated UI)
├── utils/
│   ├── apiResponse.js Standard JSON envelope: { status, message, data }
│   └── cronJobs.js    Hourly expired job cleanup
└── scripts/
    └── migrate-profiles.js Adds JSONB columns for education/projects/experience
```

## Getting Started

```bash
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET, and API keys

npm install
npm run db:init        # Creates schema, embeddings, and seed data
npm run dev            # http://localhost:4000
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Production start |
| `npm run db:init` | Initialize database (schema + seed) |
| `npm test` | Run tests |
| `npm run test:watch` | Watch mode |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format |
| `npm run format:check` | Prettier check |

## Database Schema

See `sql/schema.sql`, `sql/schema_embeddings.sql`, and `sql/seed.sql`.

Key tables: `users`, `profiles`, `jobs`, `swipes`, `matches`, `user_embeddings`, `job_embeddings`

## AI Match Pipeline

1. **Profile Update** triggers `recomputeProfileStrength()` which:
   - Generates a Gemini embedding from profile text
   - Stores in `user_embeddings` table as VECTOR(768)
2. **Job Feed** queries `job_embeddings <=> user_embeddings` cosine distance
3. **Distance → Score** mapping:
   - 0.00-0.15 → 100-85 (Strong Match)
   - 0.15-0.25 → 85-60 (Good Match)
   - 0.25-0.40 → 60-0 (Explore)
   - No vector → keyword fallback (skills 40% + role 30% + location 20% + experience 10%)

## Swagger

When `SWAGGER_ENABLED=true` (default), visit `http://localhost:4000/docs` for interactive API documentation.

The dev Google login page is available at `http://localhost:4000/dev/google-login` (blocked in production).

## Tests

```bash
npm test
```

- `__tests__/health.test.js` - Health endpoint test
- `src/services/embedder.test.js` - AI embedder with mocked SDK
- `src/services/match.test.js` - Match scoring logic (vector + fallback)

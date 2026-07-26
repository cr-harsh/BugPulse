# BugPulse — Project Plan

## Project Overview

**BugPulse** is an AI-powered JavaScript error-monitoring platform inspired by Sentry. It helps developers capture, group, and analyze runtime errors in their applications, with AI-assisted root-cause analysis powered by Groq.

## Main Objective

Build a portfolio-ready, full-stack error-monitoring platform that demonstrates:

- MERN stack proficiency (MongoDB, Express, React, Node.js)
- Python/FastAPI microservice integration
- JWT authentication and protected routing
- SDK design for client-side error capture
- AI-powered error analysis using LangChain and Groq

## Architecture

```text
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   Server    │────▶│  AI Service │
│  (React)    │     │  (Express)  │     │  (FastAPI)  │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                    ┌──────▼──────┐
                    │   MongoDB   │
                    └─────────────┘

┌─────────────┐
│     SDK     │────▶ Server (error ingestion)
│ (JavaScript)│
└─────────────┘
```

| Component    | Technology                          | Port  |
|--------------|-------------------------------------|-------|
| Frontend     | React, Vite, React Router, Axios    | 5173  |
| Backend      | Node.js, Express, Mongoose, JWT     | 5000  |
| AI Service   | Python, FastAPI, LangChain, Groq    | 8000  |
| Database     | MongoDB                             | 27017 |
| SDK          | Vanilla JavaScript (dependency-free)| —     |

## Implementation Stages

### Stage 1 — Foundation, Authentication, Dashboard Layout ✅

- [x] Project folder structure
- [x] React frontend with Vite
- [x] Express backend with MVC structure
- [x] FastAPI AI service foundation
- [x] SDK package foundation
- [x] MongoDB connection setup
- [x] User registration and login
- [x] JWT authentication (backend + frontend)
- [x] Protected frontend routing
- [x] Basic authenticated dashboard layout
- [x] Health endpoints (server + AI service)
- [x] Environment configuration (.env.example files)
- [x] Root documentation (README, PROJECT_PLAN)

### Stage 2 — Projects, SDK, & Error Ingestion ✅

- [x] Project CRUD (create, list, update, delete)
- [x] API key generation per project
- [x] SDK `init` and `captureException` implementation
- [x] Error event ingestion endpoint
- [x] Error fingerprinting and grouping
- [x] Basic error event storage

### Stage 3 — Issues Dashboard, Analytics, AI Analysis

- [ ] Issues dashboard with list and detail views
- [ ] Error analytics (charts, trends, counts)
- [ ] Groq AI root-cause analysis endpoint
- [ ] Issue resolve and reopen workflow
- [ ] AI analysis results display in dashboard

### Stage 4 — Validation, Polish, Deployment

- [ ] End-to-end validation
- [ ] UI polish and responsive design
- [ ] Comprehensive documentation
- [ ] Deployment readiness (env guides, production config)
- [ ] Final integration review

## Planned MongoDB Models

| Model        | Stage | Key Fields                                              |
|--------------|-------|---------------------------------------------------------|
| User         | 1 ✅  | name, email, password, timestamps                       |
| Project      | 2     | name, apiKey, owner (User ref), timestamps              |
| ErrorEvent   | 2     | message, stack, url, project (Project ref), fingerprint |
| Issue        | 2     | title, fingerprint, project (Project ref), status, count |
| AIAnalysis   | 3     | issue (Issue ref), rootCause, suggestion, timestamps    |

## Planned API Routes

### Auth (Stage 1 ✅)

| Method | Route              | Description           |
|--------|--------------------|-----------------------|
| POST   | /api/auth/register | Register new user     |
| POST   | /api/auth/login    | Login user            |
| GET    | /api/auth/me       | Get current user      |
| GET    | /api/health        | API health check      |

### Projects (Stage 2)

| Method | Route                    | Description        |
|--------|--------------------------|--------------------|
| POST   | /api/projects            | Create project     |
| GET    | /api/projects            | List user projects |
| GET    | /api/projects/:id        | Get project        |
| PUT    | /api/projects/:id        | Update project     |
| DELETE | /api/projects/:id        | Delete project     |

### Errors (Stage 2)

| Method | Route                    | Description           |
|--------|--------------------------|-----------------------|
| POST   | /api/errors/ingest       | Ingest error (SDK)    |
| GET    | /api/errors              | List error events     |

### Issues (Stage 3)

| Method | Route                         | Description      |
|--------|-------------------------------|------------------|
| GET    | /api/issues                   | List issues      |
| GET    | /api/issues/:id               | Get issue detail |
| PATCH  | /api/issues/:id/resolve       | Resolve issue    |
| PATCH  | /api/issues/:id/reopen        | Reopen issue     |
| POST   | /api/issues/:id/analyze       | Trigger AI analysis |

## Planned SDK Flow

```text
1. Developer installs @bugpulse/sdk
2. BugPulse.init({ apiKey: '...', projectId: '...' })
3. SDK registers global error handlers (window.onerror, unhandledrejection)
4. On error: BugPulse.captureException(error)
5. SDK sends error payload to POST /api/errors/ingest
6. Server fingerprints error and creates/updates Issue
```

## Planned AI Analysis Flow

```text
1. User views an issue in the dashboard
2. User clicks "Analyze with AI"
3. Server sends issue context to AI service
4. FastAPI + LangChain + Groq generates root-cause analysis
5. Analysis stored in AIAnalysis model
6. Results displayed in issue detail view
```

## Completed Features

- Project foundation and folder structure
- User authentication (register, login, JWT)
- Protected frontend routing with Context API
- Basic dashboard layout with placeholder cards (Projects count enabled)
- Express MVC backend with health endpoint
- FastAPI AI service with health endpoint
- MongoDB connection configuration
- Environment variable templates
- Project CRUD endpoints and React pages (Projects grid, creation form, details view)
- API Key credentials copy and regeneration (bp_live_ prefix)
- Ingestion endpoint (/api/events) with x-api-key authentication
- SHA-256 fingerprint grouping & rule-based severity classifier
- Crash-free dependency-free JavaScript SDK (auto-listeners, recursion-guard)

## Pending Features

Everything in Stages 3 and 4 (see above).

## Out of Scope

- Docker / containerization
- Redis caching
- WebSockets / real-time updates
- Redux state management
- Next.js / NestJS / Prisma
- Automated test suites
- Separate testing applications
- Payment / billing
- Multi-tenant organization support
- Email verification / password reset
- OAuth / social login
- Mobile applications

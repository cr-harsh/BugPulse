# BugPulse

An AI-powered JavaScript error-monitoring platform inspired by Sentry. BugPulse helps developers capture, group, and analyze runtime errors with AI-assisted root-cause analysis.

**Current stage: Stage 2 of 4** — Complete project management system, API-key authentication, JavaScript SDK, public event ingestion API, fingerprint-based issue grouping, and MongoDB models.

---

## Stage 2 Features

- **MongoDB Models**: Developed `Project`, `Issue`, and `ErrorEvent` schemas with compound indexing (`project` + `fingerprint` on `Issue`).
- **Project CRUD MVC**: Created full controller, service, and routes layers for project lifecycle actions, JWT protected, ensuring users only access their own projects.
- **API Key Lifecycle**: Implemented secure API key generation using the Node `crypto` library. Keys are prefixed with `bp_live_` for readability. A plain-text copy is stored in MongoDB for easy developer retrieval (with code comments detailing hashing practices in production). Includes an option to regenerate project keys.
- **Public Ingestion API**: Implemented a public POST `/api/events` endpoint authenticated via the custom HTTP header `x-api-key` (bypassing JWT).
- **Fingerprint Grouping**: Built a custom fingerprinting utility that:
  - Normalizes messages by downcasing and stripping dynamic variables (UUIDs, timestamps, large numeric IDs).
  - Extracts the first non-browser/non-extension application frame from stack traces.
  - Combines these elements into a SHA-256 fingerprint hash to merge similar error events into a single grouped `Issue`.
- **Severity Classifier**: Built a rule-based utility to categorize issues into `low`, `medium`, `high`, or `critical` severity based on error details.
- **User Agent Parser**: A lightweight, dependency-free utility to parse browser name and operating system details.
- **JavaScript SDK**: Fully implemented a lightweight, dependency-free library that:
  - Initializes via `BugPulse.init({ apiKey, environment, endpoint })`.
  - Automatically hooks into `window.onerror` and `window.onunhandledrejection` events.
  - Guards against duplicate initialization event listeners.
  - Employs transmission loop checks to prevent recursive reporting cycles.
  - Isolates errors to ensure network transmission issues never crash the host application.
- **Frontend Pages**: Added CRUD pages for Project management:
  - **Projects page**: Grid layout listing project environment badges, metadata, and creation dates.
  - **Create Project page**: Interactive form configuration.
  - **Project Details page**: Shows details, interactive copyable SDK snippets, API key options (Copy, Regenerate), and Project Delete options.
  - **Dashboard Integration**: Counts actual project data and displays the real value in the Projects card widget.

---

## Technology Stack

| Layer       | Technologies                                      |
|-------------|---------------------------------------------------|
| Frontend    | React, Vite, React Router, Axios, Context API     |
| Backend     | Node.js, Express, MongoDB, Mongoose, JWT, bcrypt |
| AI Service  | Python, FastAPI, Uvicorn, LangChain, Groq         |
| SDK         | Vanilla JavaScript (dependency-free)              |

---

## Folder Structure

```text
BugPulse/
├── client/          # React frontend (Vite)
├── server/          # Express backend (MVC)
├── ai-service/      # FastAPI AI microservice (Stage 3+)
├── sdk/             # JavaScript error-capture SDK
├── .gitignore
├── PROJECT_PLAN.md
└── README.md
```

---

## Technical Workflows

### 1. API Key Authentication Flow
1. Developer generates/regenerates a key for their project (format: `bp_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`).
2. The key is retrieved from the Project detail settings.
3. The SDK is configured using this API key.
4. HTTP request payloads are sent to `/api/events` with the header `x-api-key: bp_live_...`.
5. The backend validates the key against the stored project, identifying the project context without user authentication checks.

### 2. SDK Exception Reporting Flow
```text
[Global Event (Error/UnhandledRejection)]
                  │
                  ▼
       [BugPulse SDK Handler]
                  │
                  ├─► Check: Is SDK already transmitting? (Recursion Guard)
                  │   ├─► Yes: Quit handler.
                  │   └─► No: Lock transmitter flag.
                  ▼
     [Construct Error Payload]
 (message, type, stackTrace, url, UA, metadata)
                  │
                  ▼
         [Fetch POST Send]
                  │
                  ├─► Catch Network Error (Prevent host app crash)
                  ▼
        [Unlock transmitter]
```

### 3. Fingerprint Grouping Mechanism
To keep issues organized, the backend aggregates individual `ErrorEvent`s into grouped `Issue`s using a SHA-256 hash. The hash is calculated as:
`SHA-256(errorType + "|" + normalizedMessage + "|" + applicationFrame)`
- **Normalized Message**: Converted to lowercase. Dynamic values (like UUIDs, timestamps, and numbers $\ge 6$ digits) are replaced with generic placeholders (`<uuid>`, `<timestamp>`, `<id>`).
- **Application Frame**: The stack trace is parsed top-to-bottom. The first frame that is not from internal node modules, browser extensions, or common framework rendering engines (like react-dom) is selected.

---

## Local Setup

### 1. Environment Configuration

Copy each `.env.example` to `.env` and fill in values:

```bash
# Server
cp server/.env.example server/.env

# Client
cp client/.env.example client/.env
```

**Server `.env`:**
```ini
PORT=5000
MONGODB_URI=mongodb://localhost:27017/bugpulse
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AI_SERVICE_URL=http://localhost:8000
NODE_ENV=development
```

**Client `.env`:**
```ini
VITE_API_BASE_URL=http://localhost:5000/api
```

### 2. Install & Run

**Terminal 1 — Server (port 5000):**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 — Client (port 5173):**
```bash
cd client
npm install
npm run dev
```

---

## Current Limitations

- **No AI Analysis**: AI-powered root-cause suggestions are not yet implemented (Stage 3).
- **Dashboard Charts**: Analytics widgets, error occurrences graphs, and breakdown charts are not yet populated (Stage 3).
- **Issue Actions**: Resolve and reopen workflow controls are not implemented (Stage 3).
- **Notifications**: Email or webhook alerts are not yet set up (Stage 4).
- **Deployment Configs**: Docker containers and production host scripts are out of scope for this stage (Stage 4).

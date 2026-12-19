# IssueFlow — Developer Issue Tracker

IssueFlow is a small MERN application for developers and small project teams to record bugs, prioritise fixes and track progress, instead of relying on scattered notes.

## Features

- Create, read, edit and delete issues with titles, descriptions, assignees, areas and priorities.
- Track Open, In Progress and Resolved statuses; change status from the list.
- Search and filter by status, priority or area; dashboard counts update after changes.
- Server-side input validation, consistent API errors and MongoDB persistence.
- Responsive interface, accessible form labels, loading/empty states and deletion confirmation.

## Technologies

React 18 + Vite; Node.js + Express 5; MongoDB + Mongoose 8; Node's built-in test runner; npm and Git.

## Architecture

~~~text
Browser (React)
  | HTTP / JSON
  v
Express (server/app.js)
  | validation + HTTP routes
  v
Issue router (server/routes/issues.js)
  | repository interface
  v
Mongo repository (server/repositories/mongoIssues.js)
  | Mongoose model and schema
  v
MongoDB (issues collection)
~~~

The repository interface separates routes from persistence. API tests inject an in-memory test double; the actual app always uses MongoDB. The optional demo starts a **real temporary MongoDB process**, not a mock.

~~~text
client/               React frontend
  src/App.jsx         CRUD, filters, dashboard, form
  src/api.js          API helper and error handling
  src/styles.css      responsive styles
server/
  app.js              Express app factory and error middleware
  index.js            persistent MongoDB entry point
  start.js            shared connection/server lifecycle
  demo.js             temporary MongoDB + example issues
  models/Issue.js     Mongoose schema and index
  routes/issues.js    HTTP endpoints
  repositories/       database operations
  validation/         allowlisted input and query validation
tests/                validation, HTTP and MongoDB integration tests
docs/                 verification notes and Code0 activity log
~~~

## Run locally

Prerequisites: Node.js 20.19+ (Node 22+ recommended), npm and VS Code. Run the commands from the project root.

### Quick demo (real temporary MongoDB)

~~~powershell
npm ci
npm run demo
~~~

Open http://localhost:5173. The first launch downloads a compatible MongoDB binary and requires internet access and permission to run local processes. Example issues are seeded on startup. **Demo data is temporary and resets when stopped.** Press Ctrl+C to stop.

### Persistent database (normal mode)

Install and start MongoDB Community Server, or configure an existing MongoDB Atlas database. Do not publish database credentials.

~~~powershell
Copy-Item .env.example .env
npm ci
npm run dev
~~~

Set MONGODB_URI in .env (default: mongodb://127.0.0.1:27017/issueflow). Open http://localhost:5173. Backend: http://127.0.0.1:5000/api/health. Normal MongoDB storage retains data across application restarts. A fresh database starts empty. For bash/macOS/Linux, use cp .env.example .env. If PowerShell blocks npm.ps1 use npm.cmd ci, npm.cmd run demo and npm.cmd test.

### Production build (local demonstration)

~~~sh
npm run build
npm start
~~~

Start MongoDB first; open http://127.0.0.1:5000. The server serves the built UI and API from the same origin and binds to loopback, not the public network. Authentication is not included.

## API

Successful JSON issue responses have a data property. Errors return an error object with message and optional field errors.

| Method | Endpoint | Response |
|---|---|---|
| GET | /api/health | 200 if DB connected; 503 otherwise |
| GET | /api/issues?q=&status=&priority=&area= | 200 array; optional literal search and filters |
| GET | /api/issues/:id | 200 issue, 400 invalid ID or 404 absent |
| POST | /api/issues | 201 created issue, 400 invalid payload |
| PATCH | /api/issues/:id | 200 updated issue, 400 invalid payload/ID, 404 absent |
| DELETE | /api/issues/:id | 204, 400 invalid ID or 404 absent |

Example POST body:

~~~json
{
  "title": "Fix empty title validation",
  "description": "Prevent issues consisting only of whitespace.",
  "area": "Testing",
  "priority": "High",
  "assignee": "Vishal"
}
~~~

Default status Open. Title is trimmed, 3–100 chars; description max 1,500, assignee max 60. Enum values are allowlisted. Unknown fields rejected. IDs must be valid 24-hex-character ObjectIds.

## Testing

~~~sh
npm test
npm run build
npm run test:mongo
~~~

npm test runs 14 tests covering validation and HTTP CRUD/filter/error handling (injected test-double repository). npm run test:mongo runs a separate real MongoDB integration using a temporary instance; optionally configure MONGODB_TEST_URI to a test MongoDB server. The test uses a unique database and cleans up only that database. See [Testing and verification](docs/TESTING.md). The production build passed in the development environment. On 20 December 2026, the candidate ran the validation/API tests on Windows (14/14 passed), then the real MongoDB integration test (1/1 passed). Total: 15 passed, 0 failed. The earlier sandbox startup restriction was not reproduced on the candidate’s laptop. See the [actual Windows terminal output](docs/evidence/windows-test-results.txt).

## Screenshots / demonstration

The candidate successfully ran the React frontend, Node/Express API and temporary MongoDB on Windows. The screenshot below documents the initial five seeded issues, correct status totals and successful API connection. Creating an issue and updating its status were also reported working by the candidate.

![IssueFlow running locally on Windows, 20 December 2026](docs/evidence/dashboard.webp)

[Testing and verification](docs/TESTING.md) distinguishes observed, candidate-reported and unexecuted checks.

## Code0 AI development experience

Code0 (CodeZero AI IDE) was attempted for application architecture and request-flow analysis. The extension was still using the earlier Requests repository, so it searched the wrong project and did not produce a source-grounded IssueFlow explanation. The OpenRouter free-model daily request limit was also reached. No Code0-generated implementation or verified architecture answer is claimed. ChatGPT assisted with the initial implementation; the candidate independently ran the application and the automated tests on Windows.

The [Code0 development activity log](docs/CODE0_ACTIVITY_LOG.md) records this attempted activity, the actual outcome, and three proposed follow-up activities. The requested 3–5 successful Code0 activities remain incomplete due to the observed repository context and provider limitation.

## Known limitations

- Local single-user demonstration; no authentication, authorisation or real-time collaboration.
- Listing fetches all issues. API supports filters; pagination and indexing for large datasets are future work.
- Demo data is temporary. Use normal mode for persistent data.
- No public deployment claimed. Real MongoDB integration passed on Windows; some manual browser workflows have not been independently recorded.
- Search is literal matching, not full-text search.

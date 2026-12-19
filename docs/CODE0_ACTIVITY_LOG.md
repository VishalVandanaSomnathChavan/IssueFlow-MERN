# Code0 development activity log

Use installed frigga.code0 (CodeZero AI IDE). Open this project in VS Code; Frigga account and OpenRouter provider must be ready. Code0 can inspect the local checkout even before indexing. Never paste secrets or .env into chat. These are tasks to execute, not claims of completed Code0 work.

For each activity save a real screenshot of prompt and answer; record independent checks and resulting changes. Use read-only prompts first. If Code0 proposes a change, review before applying and rerun tests.

| Activity | Copy-paste prompt | Independent verification |
|---|---|---|
| A01 Architecture understanding | Explain the IssueFlow architecture, including frontend, Express routes, validation, Mongoose repository and database startup. Cite exact files. Do not modify files. | Inspect client/src/App.jsx, server/app.js, server/routes/issues.js, server/repositories/mongoIssues.js and server/start.js. Verify path. |
| A02 API review | Review validateIssue() in server/validation/issue.js and the POST/PATCH handlers. Identify one missing edge case or confirm covered cases using tests. Suggest a minimal regression test only if needed. Do not modify files. | Compare tests/validation.test.js and tests/api.test.js. Test suggested case locally. Implement only relevant test then run npm test. |
| A03 Database integration/debugging | Inspect server/start.js, server/models/Issue.js and tests/mongo.integration.test.js. Explain persistence, demo storage and how to diagnose MongoDB startup. Do not read .env or modify files. | Run npm run test:mongo. Confirm health and browser refresh. Record actual result, not AI claim. |
| A04 Refactoring/testing | Review client/src/App.jsx and server/routes/issues.js for a concrete usability or error-handling issue; propose a minimal change or test. Cite lines. Do not modify files without approval. | Verify source/behavior, apply only justified fix or test, run npm test and npm run build. Record changed files or reason for no change. |

## Actual results and completion status

| Activity | Actual answer summary | Independent check | Outcome/changes | Evidence |
|---|---|---|---|---|
| A01 | Attempted architecture analysis; Code0 listed psf/requests, not IssueFlow; IssueFlow search returned no matches. The provider subsequently reported daily free-model request quota exhausted. | The actual IssueFlow dashboard and project files are separate from the Requests repository; Windows API and database tests pass. | BLOCKED: no IssueFlow architecture answer returned; no code changed. | Candidate-provided Code0 transcript summary below |
| A02 | Not executed | Not applicable | Pending | None |
| A03 | Not executed | Real MongoDB test passed independently, not as Code0 assistance | Pending | None |
| A04 | Not executed | Not applicable | Pending | None |

Do not use previous Requests QA screenshots as development evidence. Use fresh IssueFlow screenshots. When finished, update log and README with actual activities and outcomes.

## Evidence from attempted session (20 December 2026)

Prompt: Explain the architecture of this MERN IssueFlow application. Trace how creating an issue in the React frontend passes through Express APIs, input validation, Mongoose and MongoDB. Identify the actual files and functions involved. Do not modify any files.

Actual output summary: Code0 listed AUTHORS.rst, pyproject.toml, src and tests from psf/requests and identified it as a Python HTTP library. Searching IssueFlow returned zero matches. OpenRouter then reported 55 of 50 daily free-model requests used. No code was generated or changed.

Next action: open the correct IssueFlow folder, add/index its repository and start a fresh Code0 session when an available provider can respond. Git Tree, Graph and Functions can assist source exploration with independent verification where supported. Only record activities actually executed. Earlier Requests QA/Product Management activity is not evidence for this development assignment.

# Testing and debugging

## Observed checks and local verification

| Check | Actual result |
|---|---|
| Dependency install | 204 packages resolved using npm; package-lock.json supplied. |
| npm run build | PASS — Vite production assets generated. |
| npm test | PASS — 14/14 validation and HTTP tests, using in-memory test double for data operations. |
| npm run test:mongo | Initial sandbox run BLOCKED (database process exit 100; open: Operation not permitted). Retest on candidate’s Windows laptop PASS — 1/1 real MongoDB integration test. |
| Browser and UI smoke | Dashboard PASS on Windows (screenshot); issue creation and status change reported working. Other manual workflows not evidenced. |
| Code0 use on this project | Attempted architecture analysis, but previous repository remained selected and OpenRouter quota was exhausted. Follow-up activities incomplete. |

Debugging: first automated test run passed 11/14. Three assertions used field-message strings as assert.throws predicates; Node requires boolean true. Assertions corrected to return Booleans; rerun passed 14/14. This was a test harness issue, not defective API validation. Real MongoDB startup issue was an environment blocker, not reproduced on Windows. All 15 tests passed on Windows. See [terminal results](evidence/windows-test-results.txt). A Vite proxy connection error occurred while the first MongoDB download was incomplete; after startup the dashboard loaded successfully.

## Local workflow verification

Local execution was completed in demo mode on 20 December 2026. Integration used a real temporary MongoDB process. PASS (reported) is a candidate-reported observation; pending rows have no recorded manual evidence.

| ID | Action | Expected | Local result |
|---|---|---|---|
| M01 | Open http://localhost:5173 | Dashboard loads; existing/demo rows shown | PASS — screenshot |
| M02 | Create a new issue with blank title | Title error; no record created | Pending |
| M03 | Create issue "Fix login validation" in Frontend with High priority | New row, total increments; Open | PASS (reported) |
| M04 | Search "Verify create" | Matching issue only | Pending |
| M05 | Set status In Progress from row | Status and count update | PASS (reported) |
| M06 | Edit title and assignee | Edited details displayed | Pending |
| M07 | Refresh browser | Data still in running MongoDB | Pending |
| M08 | Delete issue; confirm | Row disappears and count updates | Pending |
| M09 | In persistent mode restart server | Record survives restart | Pending (demo intentionally resets) |
| M10 | Open http://127.0.0.1:5000/api/health | status ok, database connected | Pending |
| M11 | Run npm run test:mongo | Real integration passes including reconnect | PASS — terminal output |

Evidence: [initial dashboard](evidence/dashboard.webp) and [Windows automated test output](evidence/windows-test-results.txt). The screenshot shows initial seed data, not the later create/update actions. Pending manual checks are listed transparently.

## Test coverage

Validation: defaults, required title, length, enum, unknown and non-string fields, PATCH semantics, invalid IDs/queries.
HTTP: CRUD, 200/201/204/400/404/413/503, malformed JSON, missing routes, filtering, unavailable DB response. Isolated HTTP tests use a test double, not MongoDB.
Real Mongo integration: unique database, model creation, literal search including regex characters, update, reconnect persistence, deletion, cleanup (passed on Windows).

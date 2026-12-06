# PSG Wealth Portal - Implementation Plan

## Purpose and scope

Build a small, educational adviser/client portal that demonstrates a typical
Angular + ASP.NET Core workflow: client records, compliance status, investment
holdings, calculated portfolio values, and an adviser-facing overview.

This is a learning project, not a production wealth-management system. Use
synthetic data only. Authentication, authorization, real client information,
trade execution, external fund integrations, audit-grade compliance, and
production deployment are out of scope unless explicitly added later. The
visual design may be PSG-inspired, but the project should not imply that it is
an official PSG system or connected to PSG services.

## Current state

Status below is based on the source reviewed on 2026-12-06. “Implemented” means
the code exists; it does not mean the behavior has been verified end to end.

| Area | Status | Notes |
|---|---|---|
| Client model and seeded example data | Implemented | API has `Client`, `PortfolioHolding`, and a computed total. |
| List clients and retrieve one client | Implemented | `GET /api/clients` and `GET /api/clients/{id}` are present. |
| Add a client | Implemented; test status unknown | Angular form/service and API `POST` exist. |
| Delete a client | Partly implemented | Angular method and API endpoint exist; directory has no Delete button yet. |
| Edit a client | In progress | Angular edit methods exist, but the `editingClient` signal and edit UI are missing. API `PUT` currently omits `IsFicaVerified`. |
| Manage holdings | Not started | Holdings appear in seeded data/model, but there are no holdings API routes or UI. |
| Adviser summary, filters, compliance guard | Not started | No AUM/search/filter/compliance workflow yet. |
| Durable storage | Not started; optional phase | The API uses a static in-memory list, so changes disappear when the API process restarts. |
| Build and behavior verification | Unknown | Do not treat generated build artifacts as proof that the current source builds. Run checks at the start of the next coding session. |

The working tree already contains an uncommitted change in
`PsgClientPortal/src/app/app.ts`. Preserve it and review it before editing that
file; do not discard or overwrite unrelated user work.

## Target behavior and design rules

1. **Clients are the parent records.** Each client has zero or more holdings.
2. **The API is authoritative.** Angular may calculate display-only summaries,
   but the API validates writes and calculates/persists domain data.
3. **Portfolio totals are derived.** Do not accept a client-supplied
   `totalPortfolioValue` as a value to store. Calculate it from holding values.
4. **FICA is a server-enforced rule.** The UI should explain why adding a
   holding is unavailable for an unverified client, and the API must reject the
   same request independently. UI checks alone are not enforcement.
5. **Keep the first version simple.** Continue with the existing standalone
   Angular component, `ClientService`, signals, template-driven forms, and
   controller-based API. Introduce extra layers only when they solve a concrete
   need.
6. **Keep API and UI contracts aligned.** Define request/response behavior and
   validation before implementing each feature. Return useful HTTP status codes
   and surface failures in the UI.
7. **Use synthetic sample data only.** Do not enter real client or financial
   information into this learning app.

## Roadmap

### Phase 0 - Establish a clean baseline

**Goal:** Know which source changes are present and whether the current
frontend/backend compile before building on them.

- Inspect the working-tree diff, especially the existing change to
  `PsgClientPortal/src/app/app.ts`; retain the user's changes.
- Run the Angular build and tests, and the .NET build. Record failures as
  baseline issues rather than silently attributing them to new work.
- Start the API and Angular app and verify the current client list and
  create-client flow if the local environment permits.
- Confirm the API base URL and launch profile agree.

**Acceptance:** The current state and any pre-existing build/test failures are
known. No user changes are lost.

### Phase 1 - Finish client CRUD (current next milestone)

**Goal:** Complete and verify client creation, reading, updating, and deletion.

- Declare `editingClient` as `Client | null` state in the Angular component.
- Add Edit, Save, Cancel, and Delete controls to the client directory. Use an
  isolated edit draft so Cancel discards unsaved changes; preserve the
  holdings collection when editing client profile fields.
- Keep the edit form bound to full name, risk profile, and FICA status. Reject
  a blank/whitespace-only name and show the error without losing the draft.
- Update the API `PUT` action to persist all editable profile properties,
  including `IsFicaVerified`; reject a route/body ID mismatch and return
  `404 Not Found` for an unknown client.
- Keep DELETE behavior consistent: return `204 No Content` on success and
  `404 Not Found` if the client does not exist. Decide how deletion affects
  dependent holdings when persistence is introduced; for now they are in the
  in-memory parent object.
- On successful writes, update the Angular signal immutably and clear the
  relevant error state. On failed writes, keep the user informed and do not
  present an unsaved change as successful.

**Acceptance checks:**

- Add a client; verify it appears with the selected profile and FICA status.
- Edit a client, change fields, then Cancel; verify the displayed record is
  unchanged.
- Save changes to each editable field, including FICA status; verify the
  updated values remain after reloading the client list while the API process
  is still running.
- Delete a client; verify it disappears. Verify unknown IDs return `404`.
- Confirm API errors are visible and do not incorrectly update the UI.

**Status:** In progress. Angular delete/edit methods are partly present; the
missing edit signal and directory controls, plus the API FICA update, remain.

### Phase 2 - Client portfolio and holdings

**Goal:** Select a client and manage that client's holdings.

- Add a selected-client state and a master-detail view: client directory on
  one side/area, selected client's holdings and total in another.
- Display each holding's fund name, asset class, and current value in ZAR.
- Add and remove holdings for the selected client.
- Add API routes scoped to a client, following the existing controller style:
  - `GET /api/clients/{clientId}/holdings`
  - `POST /api/clients/{clientId}/holdings`
  - `DELETE /api/clients/{clientId}/holdings/{holdingId}`
- Define API behavior for missing clients/holdings. Reject a holding creation
  for a client whose FICA status is not verified (recommended response:
  `409 Conflict` with a clear error message). Validate required fund/asset
  labels and reject negative current values.
- Generate holding IDs on the server. Recalculate the client total from the
  holdings; return updated client/holding data in a consistent, documented
  shape so the UI can refresh state correctly.
- In the UI, explain that FICA verification is required and disable or block
  the add action for unverified clients. Still handle the API rejection in case
  state is stale or a caller bypasses the UI.

**Acceptance checks:**

- Select different clients and verify each one's holdings are shown.
- Add a holding for a verified client and confirm the holding and total update.
- Remove a holding and confirm the total decreases accordingly.
- Attempt to add a holding for an unverified client through the UI and API;
  verify the UI explains the restriction and the API rejects the request.
- Verify unknown client/holding IDs return appropriate not-found responses.

### Phase 3 - Adviser dashboard, filters, and visual polish

**Goal:** Make the client book useful at a glance while keeping derived UI state
consistent with the loaded client data.

- Add an AUM summary card. Use Angular `computed()` for the client-side total
  over the currently loaded clients; make the scope explicit as “total value of
  clients currently in this directory,” not a claim about a real firm's AUM.
- Add search by client name and filters for risk profile and FICA status.
  Compose these from source signals with computed state rather than maintaining
  a second mutable copy of filtered clients.
- Show FICA status with readable text as well as color so the status is not
  communicated by color alone.
- Add empty, loading, and error states where needed; ensure filtering to zero
  results has a distinct helpful message from an empty client book.
- Apply a restrained, responsive visual system (navy/slate palette, clear
  spacing, cards, and accessible contrast). Treat “PSG-inspired” as a visual
  learning direction, not official branding.
- Check labels, keyboard interaction, focus visibility, and sensible layout at
  narrow widths.

**Acceptance checks:**

- AUM equals the sum of the displayed clients' portfolio totals and updates
  after client/holding changes.
- Search and each filter work alone and in combination; clearing them restores
  the full list.
- Empty data, no filter matches, and API errors have understandable messages.
- Key actions can be operated by keyboard and status remains understandable
  without color.

### Phase 4 - Optional persistence upgrade (EF Core + SQLite)

**Goal:** Replace process-local sample state with a small local database so
changes survive API restarts.

- Add EF Core SQLite dependencies compatible with the project's .NET target
  and configure a `DbContext`.
- Map clients and holdings as a one-to-many relationship, including a foreign
  key and a clear delete behavior for dependent holdings.
- Replace static-list reads/writes with asynchronous EF Core operations.
  Eager-load holdings where responses need them; calculate totals from
  holdings instead of storing an independently editable total.
- Add a migration and deterministic sample-data seeding. Keep the SQLite file
  in an intentional local-data location and ensure generated database files
  are not accidentally committed unless that is explicitly desired.
- Verify startup/migration behavior and document how to create/reset the local
  database without destroying user data unexpectedly.

**Acceptance checks:**

- Build and run migrations successfully from a clean database.
- Create/update/delete clients and holdings, restart the API, and confirm
  records persist.
- Confirm relationship behavior and totals after restart.
- Run API tests against a temporary/test database so tests do not alter a
  developer's local data.

**Status:** Optional and not started. It can be moved earlier if persistence is
needed before the UI work; otherwise finish and verify the in-memory workflow
first.

## Suggested verification routine

Run the smallest relevant checks after each phase:

- Frontend: `npm run build` and `npm test` from `PsgClientPortal`.
- Backend: `dotnet build` from `PsgWealthApi`; add focused API tests for new
  validation and endpoint behavior as those features are implemented.
- Integration: exercise successful and rejected HTTP requests, then verify the
  UI reflects server responses. Use the existing API launch profile and
  synthetic data.

Do not claim a phase is complete solely because it compiles. Complete its
acceptance checks, note any environment limitation, and update the status
section of this document as work progresses.

## Recommended next action

Start with **Phase 0**, inspect the pre-existing Angular diff, then finish
**Phase 1**. Do not start holdings or EF Core until client update/delete
behavior is coherent and verified.

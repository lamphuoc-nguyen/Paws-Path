# GitNexus Engineering Plan

> Task: Make live class sessions work end to end — the teacher's map broadcasts camera and selections, enrolled students follow them, and (optional) student discoveries are logged for the teacher.
> Evidence verified at commit 5984b021621f66362d17aa0de8948fbd1e29be43; GitNexus index refreshed this session (`node .gitnexus/run.cjs analyze --index-only --pdg`, analyzer 1.6.12, runner identity "current"). The MCP server kept reporting "3 commits behind" after the refresh (cached registry reading); every load-bearing claim below is source-verified, so this does not weaken the plan.
> Evidence provenance schema 2; global dirty digest 0a9c85780067d9afcd0764f307b60891e3cee927ee11eaeb5ec7826d10fd82cd; cited-path manifest 21 sorted entries; exact generated plan path excluded.

## 1. Objective

Today a "live class session" only opens a status panel on the teacher's map: nothing is broadcast and no student ever connects. After this change:

1. In monitoring mode (`/map?classId=…`) the teacher's map publishes its camera (throttled), a heartbeat, and selections (landmark open/close, country/province select) to `/app/classes/{classId}/sessions/sync`.
2. A student enrolled in that class who is on `/map` while the session is live sees a "Following your teacher" banner. Their camera follows the teacher's, and the teacher's landmark and province selections open on their screen. The student can step out ("Explore on my own") and rejoin.
3. Students who join mid-session get the current state (the A16 late-joiner path, already in place).
4. Student discoveries during a live session are written to `student_earth_activity`, so the teacher's activity endpoints return data (phase 3, in scope by user decision 2026-10-06).

Acceptance criteria are listed in §13.

## 2. Current Behaviour

- **Teacher entry.** `ClassManagement.startSession` calls `POST /teacher/classes/{id}/sessions/start`, then navigates to `/map?classId={id}` (`frontend-app/src/pages/ClassManagement.tsx:161-173`) [verified].
- **Teacher map.** `MapContainer` reads `classId` from the URL (`frontend-app/src/components/MapContainer.tsx:112`) and calls `useStompMonitoring(classId)`, keeping only `status` and `events` (`:272`). The returned `publish` is never used. No `publish(` call exists anywhere outside the hook (repo grep) [verified].
- **Hook.** `useStompMonitoring` connects, subscribes to `/topic/classes/{id}/presentation` plus the `/app/...` late-joiner destination, keeps the last 50 messages, and exposes `publish()` to `/app/classes/{id}/sessions/sync` (`frontend-app/src/hooks/useStompMonitoring.ts:46-192`; publish at `:181-189`; subscriptions at `:101-130`) [verified]. Its `EarthSyncMessage` type (`:9-16`) uses `slug`, `cameraPosition {longitude, latitude, zoom}` and a string `timestamp`. These **do not match** the backend DTO (§4) [verified].
- **Student map.** A student's `/map` never has `classId`, so the hook stays `idle`. Student-only features are gated on `!classId`: the tutorial (`MapContainer.tsx:366-372`), passport stamping (`:425-445`) and wonders (`:448`) [verified]. No code fetches the student's class or live session.
- **Backend broadcast.** `EarthPresentationWebSocketController.handleSync` rebroadcasts a teacher's message to `/topic/classes/{id}/presentation` and caches it as last-known state (`…/session/controller/EarthPresentationWebSocketController.java:59-96`). `handleSubscribe` answers late joiners with the cached message or `NO_DATA_YET` (`:40-53`) [verified].
- **Session lifecycle.** `LiveSessionService` (`…/session/service/LiveSessionService.java`) [verified]:
  - `startSession` marks the session ACTIVE (`:37-58`); neither it nor `endSession` (`:60-75`) broadcasts anything.
  - On a teacher socket disconnect, `handleTeacherDisconnect` marks the session PAUSED and broadcasts `TEACHER_DISCONNECTED` (`:107-119`).
  - `updateLastKnownState` turns PAUSED back to ACTIVE and broadcasts `TEACHER_RESUMED` (`:77-94`).
  - `cleanupOrphanSessions` pauses any class with **no sync for 2 minutes** (`:123-149`).
- **Activity log.** `StudentEarthActivity` (session nullable, class, student, actionType, targetSlug, occurredAt) exists and is read by teacher and parent endpoints. Nothing ever writes it (repo grep for save/builder/new found none) [verified].

## 3. Relevant Architecture

- **STOMP over raw WebSocket** at `/ws`, using an Authorization header on CONNECT (`common/config/WebSocketConfig.java`).
- **Subscribe authorization.** Subscriptions are allowed only on `^/(topic|app)/classes/{id}/presentation$`, and only for the class's teacher (`teacherOwnsClass`) or an enrolled student (`studentBelongsToClass`) (`WebSocketConfig.java:84-143`; `…/session/service/WebSocketAuthorizationService.java:24-35`). Students are already allowed in; no backend auth change is needed [verified].
- **Enrolment.** A student belongs to at most one class, through `SchoolStudentRepository.findByStudentId` (`…/student/service/StudentHomeworkService.java:92-100`) [verified].
- **REST styles.**
  - `TeacherController` (`/api/teacher`, `hasRole('TEACHER')`) returns raw DTOs: `ClassSessionDto` from `sessions/start`, `sessions/active` and so on (`…/teacher/controller/TeacherController.java:67-91`).
  - `StudentHomeworkController` (`/api/student`, `hasRole('STUDENT')`) also returns raw bodies (`…/student/controller/StudentHomeworkController.java:19-66`) [verified].
  - New student endpoints should follow that raw style. The frontend `teacherService` already reads `response.data.data || response.data` (`frontend-app/src/services/teacherService.ts:166-173`).
- **Map camera.** react-map-gl's `MapRef` is `mapRef` (`MapContainer.tsx:329`). The `<Map>` has `onZoom` but no move-end handler (`:1054-1084`). Landmark opening goes through `openLandmarkAt(id, lng, lat)`, which selects and flies (`:522-528`); closing goes through `closeLandmark` (`:415-419`) [verified].

## 4. GitNexus Findings

- `context({name: "useStompMonitoring"})` returned one incoming caller, `MapContainer`. Outgoing: `buildWsUrl`, `pushEvent`, `refreshAccessToken`, `getAccessToken`. `publish` appears only as a definition ("uses"), with no callers [graph, source-confirmed].
- `query("live class session start end active session student class lookup")` returned the processes `StartSession → ClassSession`, `ClassManagement → GetActiveSession` and others, and the symbol `TeacherController.getActiveSession` (`:85-91`). There is **no student-facing active-session endpoint** [graph, source-confirmed].
- `impact({target:"LiveSessionService", direction:"upstream", maxDepth:3, summaryOnly:true})`: risk LOW; d=1 count 3, d=2 1, d=3 1. The d=1 dependents, confirmed by grep, are `EarthPresentationWebSocketController`, `TeacherController` and `TeacherService`; the test is `LiveSessionServiceTest` [verified].
- `impact({target:"EarthSyncMessage", direction:"upstream", file_path:…/dto/EarthSyncMessage.java})`: risk LOW; d=1 = `EarthPresentationWebSocketController` (+ `handleSubscribe`), `SchoolAdminController.java` and `SchoolAdminService.java`. The two SchoolAdmin entries are only `import …session.dto.*` wildcards that never touch the class [verified]. An additive field is safe for all four.
- `impact({target:"recordDiscovery", direction:"upstream", file_path:…/DiscoveryService.java, summaryOnly:true})`: risk LOW; d=1 = 1 (`DiscoveryController.recordDiscovery`, `…/user/controller/DiscoveryController.java:26-41`), with 5 process hits [graph].
- **Related tests located:**
  - `backend-service/src/test/java/com/pawspath/features/school/session/service/LiveSessionServiceTest.java` covers start, end, `updateLastKnownState` resume and late-joiner state.
  - `backend-service/src/test/java/com/pawspath/common/config/WebSocketConfigAuthTest.java` has 11 cases, including `subscribe_enrolledStudent_isAllowed` and `subscribe_studentOfAnotherClass_isRejected`.
  - There is no `DiscoveryService` test and no frontend test runner (`frontend-app/package.json` has `build` = `tsc -b && vite build` and `lint` = `eslint .`, nothing else) [verified].

## 5. Statement-Level PDG Findings

PDG layer present (refreshed with `--pdg`). Slices were taken for the two backend functions that gate the feature. The frontend hook is TypeScript closure code, which `pdg_query` anchors coarsely; it was source-read instead.

**`EarthPresentationWebSocketController.handleSync`** — `pdg_query({mode:"controls", target:"handleSync"})`, 11 edges:
- Three early-return guards, in order: unauthenticated (`:66` → `return` at `:68`), role ≠ TEACHER (`:75` → `:77`), not the class owner (`:82` → `:84`).
- The side effects (`socketSessionToClassMap.put` `:89` → `updateLastKnownState` `:92` → `convertAndSend` `:95`) depend only on the F arm of `:82`, so all three guards pass before anything is cached or broadcast.
- *Implication:* student-originated messages to `sessions/sync` are dropped silently. Students must never publish; the follow mode is receive-only. The teacher socket is registered for disconnect handling only once it has sent at least one sync. Today it never sends one, so a teacher closing the tab currently never pauses the session [inferred].

**`LiveSessionService.cleanupOrphanSessions`** — `pdg_query({mode:"controls", target:"cleanupOrphanSessions"})`, 6 edges:
- The only gate on `handleTeacherDisconnect` + `cleanupCache` (`:134-136`) is `lastActive.isBefore(cutoff)` (`:133`). `lastActive` is written only by `startSession` (`:49`) and `updateLastKnownState` (`:80`).
- *Implication:* a teacher who stops moving for more than 2 minutes is reported to students as disconnected, and the late-joiner cache is wiped. **The teacher map must send a heartbeat sync at an interval well under 2 minutes** (30 s proposed). The next sync after a pause resumes the session through `updateLastKnownState` (`:83-93`) [verified source].

**`LiveSessionService.updateLastKnownState`** (source-read, `:77-94`): every sync runs `sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED")`, which is **one DB query per message**. Camera publishing must therefore be throttled (move-end plus at most one message per 250 ms; heartbeat at 30 s). An in-memory paused flag is deferred (§12).

**`DiscoveryService.recordDiscovery`** (source-read, `…/user/service/DiscoveryService.java:33-58`): `@Transactional`. Order of operations: unknown province → 400 (`:35-37`); already discovered → `AlreadyDiscoveredException` (`:38-40`); save (`:51`); XP (`:55`); coins (`:56`).
- *Implication:* activity logging must sit after `:51` and must not be able to roll back the discovery. Either catch the failure without a `@Transactional` boundary on the logger, or use `REQUIRES_NEW` [inferred].

## 6. Proposed Changes

**A. Backend: message contract and lifecycle broadcasts**

1. **`…/session/dto/EarthSyncMessage.java` · `EarthSyncMessage.CameraPosition`** — add `private double zoom;`, additively. Keep `lat`, `lng`, `altitude`, `pitch` and `heading`. The frontend sends `{lat, lng, zoom, pitch, heading}`. Jackson leaves `altitude` at 0. No other consumer reads `CameraPosition` (impact above).
2. **`…/session/service/LiveSessionService.java` · `startSession`, `endSession`**:
   - After saving, broadcast `{"action":"SESSION_STARTED","sessionId":…}` (start) and `{"action":"SESSION_ENDED"}` (end) on `/topic/classes/{id}/presentation`. Use the same `Map.of(...)` pattern as `handleTeacherDisconnect` (`:117-118`).
   - Without the end broadcast, followers never leave follow mode.
   - Broadcast only after the status change is saved. Inside a `@Transactional` method the message can arrive before commit; that is acceptable, because the student only toggles UI and re-checks by REST.
3. **New: `LiveSessionService.getLiveSessionForStudent(UUID studentId)`**:
   - Resolve the class with `schoolStudentRepository.findByStudentId`. This means injecting `SchoolStudentRepository`, the same repository `WebSocketAuthorizationService` uses.
   - Return `StudentLiveSessionDto {classId, sessionId (nullable), status (ACTIVE | PAUSED | null)}`, or empty when the student isn't enrolled.
   - Reuse `findBySchoolClassIdAndStatus` for ACTIVE, then PAUSED.
4. **New: `StudentHomeworkController` · `GET /api/student/live-session`** (or a small new `StudentSessionController` under `/api/student`). Returns 200 with the DTO, or 204 when the student isn't enrolled. Raw body, consistent with the controller's style. `hasRole('STUDENT')` comes from the class-level annotation.

**B. Frontend: shared contract and teacher publishing**

5. **`frontend-app/src/hooks/useStompMonitoring.ts` · `EarthSyncMessage`** — align the type with the backend:
   - `targetSlug`, plus `cameraPosition {lat, lng, zoom, pitch, heading}`.
   - `timestamp: number`.
   - Actions: `CAMERA_MOVE | HEARTBEAT | TARGET_CLICK | PANEL_CLOSE | NO_DATA_YET | SESSION_STARTED | SESSION_ENDED | TEACHER_DISCONNECTED | TEACHER_RESUMED`.

   Then update the one consumer of the old fields, `frontend-app/src/components/HUD/TeacherMonitorPanel.tsx`, which renders the event feed. Keep the hook's name and signature; it stays role-agnostic.
6. **`MapContainer.tsx` · teacher publishing** (only when `classId && user?.role === 'TEACHER'`):
   - Take `publish` from the hook (`:272`).
   - Add an `onMoveEnd` handler on `<Map>` (`:1054-1084`). It publishes `CAMERA_MOVE` with the current camera, throttled to at most one message per 250 ms (trailing).
   - Add a 30 s `HEARTBEAT` interval carrying the current camera.
   - In `openLandmarkAt` (`:522-528`), publish `TARGET_CLICK {targetType:'landmark', targetSlug:id}` with the camera. In `closeLandmark` (`:415-419`), publish `PANEL_CLOSE`.
   - When a country or province is selected (the `setSelectedProvince` / country-select path that feeds `selectedProvince`, `:355-363`), publish `TARGET_CLICK {targetType:'province' | 'country', targetSlug}`.
   - Every message carries the camera, so the single cached last message is enough for late joiners.
   - Put the publish logic in a new hook, `usePresentationPublisher`, to keep it out of the 1,500-line component.

**C. Frontend: student follow mode**

7. **New `frontend-app/src/services/liveSessionApi.ts`** — `getMyLiveSession()` → `GET /student/live-session`, returning null on 204, 403 or a network error.
8. **New `frontend-app/src/hooks/useFollowTeacher.ts`** (students only, `user.role === 'STUDENT' && !classId`):
   - On map mount, fetch the live session. If enrolled, open `useStompMonitoring(myClassId)` for the student's class.
   - Derive `following` from the newest message:
     - `SESSION_STARTED`, a sync, or late-joiner state → on.
     - `SESSION_ENDED` → off.
     - `TEACHER_DISCONNECTED` → banner shows "Teacher reconnecting…", still following.
   - Apply `CAMERA_MOVE` / `HEARTBEAT` with `map.easeTo({center:[lng,lat], zoom, pitch, bearing: heading, duration: 600})`, skipping it when the student opted out.
   - Apply `TARGET_CLICK` by calling `openLandmarkAt` / the province selector, and `PANEL_CLOSE` by calling `closeLandmark`.
   - Expose `{following, optedOut, setOptedOut, status}`.
   - **Never call `publish`** (the server drops it; §5).
9. **`MapContainer.tsx` · student wiring:**
   - Mount `useFollowTeacher`.
   - Render the banner "Following your teacher", with "Explore on my own" / "Follow again" buttons, top-centre on the globe. Add the new strings to `mapui` en/vi.
   - While following and not opted out, skip passport stamping and XP for teacher-opened landmarks, mirroring the `classId` guard at `:426`. Discovery XP from the student's own clicks stays as it is.
10. **ClassManagement entry (optional polish):** none required. Students don't need a link, because follow mode starts by itself on `/map`.

**D. Phase 3: activity logging (in scope; user decision 2026-10-06)**

11. **New `…/school/session/service/ClassActivityLogger` · `logIfInLiveSession(UUID studentId, String actionType, String targetSlug)`**:
    - Look up the student's class and its ACTIVE session. If one exists, save a `StudentEarthActivity`.
    - Wrap it in try/catch and log a warning; use `@Transactional(propagation = REQUIRES_NEW)` so a failure cannot roll back the caller.
    - Call it from `DiscoveryService.recordDiscovery` after `:51` (`actionType "DISCOVERY"`, `targetSlug provinceId:interactableId`) and from the passport stamp service.
12. **Before any UI reads these rows**, change the teacher and parent activity endpoints to return a DTO instead of the entity. `StudentEarthActivity` has lazy `session`, `schoolClass` and `student` relations, and `spring.jpa.open-in-view` is `false`, so serializing the entity is expected to fail. This also touches `TeacherController :95-110` and `ParentController.getChildActivities`.

## 7. Implementation Sequence

Each step leaves the tree building and existing behaviour intact.

1. **Backend contract.** Add `CameraPosition.zoom` (change 1). Run `./mvnw test -Dtest=LiveSessionServiceTest,WebSocketConfigAuthTest` — unchanged behaviour, still green.
2. **Lifecycle broadcasts.** Make the change-2 broadcasts in `startSession`/`endSession`. Extend `LiveSessionServiceTest` to verify `messagingTemplate.convertAndSend("/topic/classes/{id}/presentation", map with action SESSION_STARTED/SESSION_ENDED)`.
3. **Student endpoint.** Add `getLiveSessionForStudent` and `GET /api/student/live-session` (changes 3–4), with tests covering enrolled/ACTIVE, enrolled/none, and not enrolled.
4. **Frontend type alignment** (change 5) and `TeacherMonitorPanel` update. Run `npm run build` and `npm run lint` in `frontend-app`.
5. **Teacher publishing** (change 6). Verify manually with a teacher session: the backend logs show `handleSync` traffic, and the monitor panel feed shows the teacher's own echoed messages.
6. **Student follow mode** (changes 7–9). Verify with two browsers (teacher + `student.demo` in the same class).
7. **Activity logging** (changes 11–12): DTO endpoints first, then the logger.
8. **Bookkeeping.** Update `docs/auth-fix-checklist-2026-10-05.md` or a new note, then rebuild the Docker backend and frontend (`docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build --no-deps backend frontend` from `Paws-Path-Docker`).

## 8. Test Strategy

**Backend (JUnit + Mockito, existing patterns):**
- **`LiveSessionServiceTest`, add:**
  - `startSession_broadcastsSessionStarted`: owner → `convertAndSend` called with action `SESSION_STARTED` and the session id.
  - `endSession_broadcastsSessionEnded`: ACTIVE session → status ENDED, broadcast `SESSION_ENDED`, cache cleared.
  - `endSession_withoutActiveSession_stillBroadcastsEnded`, so stale followers leave follow mode.
  - `getLiveSessionForStudent`:
    - enrolled + ACTIVE → DTO with sessionId and ACTIVE.
    - enrolled + PAUSED only → PAUSED.
    - enrolled + none → classId with null session.
    - not enrolled → empty.
- **`WebSocketConfigAuthTest`:** unchanged. Re-run to prove students still subscribe only to their own class.
- **New `DiscoveryServiceTest`** (phase 3 only): discovery during an ACTIVE session saves one activity row; with no session it saves none; when the logger throws, the discovery and XP still commit.
- **Controller test for `GET /api/student/live-session`:** STUDENT → 200 or 204; TEACHER/PARENT → 403.

**Frontend (no unit runner):** `npm run build` (tsc + vite) and `npm run lint`. Then a manual two-browser check against Docker:
1. Teacher starts a session → the student on `/map` sees the banner within one message.
2. The teacher pans → the student's globe follows within ~1 s.
3. The teacher opens a landmark → the card opens for the student, with no stamp/XP toast.
4. The student clicks "Explore on my own" → panning stops following; "Follow again" resumes.
5. The teacher idles for 3 minutes → no `TEACHER_DISCONNECTED` (heartbeat works).
6. The teacher closes the tab → the student sees "Teacher reconnecting…".
7. The teacher clicks End session → the banner disappears.
8. A student joining mid-session jumps to the teacher's camera at once (A16).
9. A student of another class → no banner and no reconnect loop (A17).

**Commands:** `cd backend-service && ./mvnw test`; `cd frontend-app && npm run build && npm run lint`.

## 9. Risk and Impact Analysis

- **Direct dependents:**
  - `LiveSessionService` d=1: `EarthPresentationWebSocketController` (no signature change), `TeacherController` (start/end gain a broadcast as a side effect; responses unchanged), `TeacherService` (unaffected; constructor injection only).
  - `EarthSyncMessage` d=1: the controller (additive field) and the SchoolAdmin wildcard imports (no use).
  - `recordDiscovery` d=1: `DiscoveryController` (behaviour unchanged unless phase 3; the logger must be failure-isolated).
- **`MapContainer` is a 1,500-line hub.** Keep the new logic in hooks (`usePresentationPublisher`, `useFollowTeacher`) and only wire it up in the component.
- **Feedback loop.** A follower's `easeTo` fires that student's own `moveend`. That is harmless because students never publish, but the publisher hook must check `role === 'TEACHER' && classId`.
- **Camera fighting.** A following student who drags the map gets pulled back on the next message. Mitigation: treat a user-initiated drag (`originalEvent` present on `movestart`) while following as "Explore on my own".
- **DB load.** One `findBySchoolClassIdAndStatus` per sync. With throttling, expect ≤4 per second per active class; acceptable, and an in-memory flag is deferred.
- **Ordering.** `SESSION_ENDED` is sent inside the `endSession` transaction, so a follower could receive it just before commit. The UI only hides the banner, so this is harmless.
- **Late joiner after an idle pause.** Once `cleanupOrphanSessions` has wiped the cache, late joiners get `NO_DATA_YET` until the teacher's next message; the heartbeat prevents that.
- **Phase 3 serialization risk.** Teacher and parent activity endpoints return lazy entities with `open-in-view: false`. That must be fixed before rows exist, or those endpoints are expected to start failing with HTTP 500.
- **Deployment.** Frontend and backend must ship together. An old frontend sending `zoom` inside `cameraPosition` is harmless; an old backend ignores the new actions.

## 10. Files Expected to Change

| File | Symbols | Reason |
| --- | --- | --- |
| `backend-service/src/main/java/com/pawspath/features/school/session/dto/EarthSyncMessage.java` | `CameraPosition.zoom` | add zoom |
| `backend-service/src/main/java/com/pawspath/features/school/session/service/LiveSessionService.java` | `startSession`, `endSession`, `getLiveSessionForStudent` (new) | lifecycle broadcasts, student lookup |
| `backend-service/src/main/java/com/pawspath/features/school/session/dto/StudentLiveSessionDto.java` (new) | DTO | student endpoint body |
| `backend-service/src/main/java/com/pawspath/features/school/student/controller/StudentHomeworkController.java` | `getMyLiveSession` (new) | `GET /api/student/live-session` |
| `backend-service/src/test/java/com/pawspath/features/school/session/service/LiveSessionServiceTest.java` | new cases | §8 |
| `frontend-app/src/hooks/useStompMonitoring.ts` | `EarthSyncMessage` | align contract |
| `frontend-app/src/components/HUD/TeacherMonitorPanel.tsx` | feed rendering | new field names/actions |
| `frontend-app/src/hooks/usePresentationPublisher.ts` (new) | hook | teacher publish + heartbeat |
| `frontend-app/src/hooks/useFollowTeacher.ts` (new) | hook | student follow mode |
| `frontend-app/src/services/liveSessionApi.ts` (new) | `getMyLiveSession` | REST lookup |
| `frontend-app/src/components/MapContainer.tsx` | `MapContainer`, `openLandmarkAt`, `closeLandmark`, `<Map onMoveEnd>` | wiring + banner + XP guard |
| `frontend-app/src/i18n/locales/{en,vi}/mapui.json` | follow banner strings | copy |
| *(phase 3)* `…/user/service/DiscoveryService.java`, new `ClassActivityLogger`, `TeacherController`, `ParentController`, `TeacherService`, `ParentService` | activity logging + DTO endpoints | optional |

## 11. Reusable Implementation Context

```yaml
implementation_context:
  task_summary: >-
    Wire useStompMonitoring.publish into the teacher's monitoring map (throttled camera, 30s heartbeat,
    landmark/province selections); add SESSION_STARTED/ENDED broadcasts and GET /api/student/live-session;
    add a student follow mode (banner, camera follow, opt-out) in MapContainer; optionally log
    StudentEarthActivity on discoveries during live sessions.
  acceptance_criteria: "see plan §13"
  evidence_provenance: {
      "schema_version": 2,
      "head_commit": "5984b021621f66362d17aa0de8948fbd1e29be43",
      "generated_plan_path": "docs/plans/2026-10-06-gitnexus-plan-live-class-sessions.md",
      "global_dirty_digest": {
        "algorithm": "sha256",
        "canonicalization": "gitnexus-evidence-provenance-v2 NUL-framed UTF-8 records",
        "value": "0a9c85780067d9afcd0764f307b60891e3cee927ee11eaeb5ec7826d10fd82cd"
      },
      "cited_path_manifest": [
        {
          "path": "backend-service/src/main/java/com/pawspath/common/config/WebSocketConfig.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:db8c178772c1f569ee8e7d118babd72d4f9bd0e29d00b6f741fe4578fd6557cc",
          "index_digest": "sha256:db8c178772c1f569ee8e7d118babd72d4f9bd0e29d00b6f741fe4578fd6557cc",
          "worktree_digest": "sha256:db8c178772c1f569ee8e7d118babd72d4f9bd0e29d00b6f741fe4578fd6557cc",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/common/entity/ClassSession.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:c32f03785919e22b39ff64574717bb69633e99f8c104ffa6f101c69185cc76be",
          "index_digest": "sha256:c32f03785919e22b39ff64574717bb69633e99f8c104ffa6f101c69185cc76be",
          "worktree_digest": "sha256:295b9fb343d6ac0be7fb0d61029aefb6c6b26b6321f08b15d856fa77f64956b9",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/common/entity/StudentEarthActivity.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:662010f87f928eaad3282c051d787689940a6d4f3d7cae512e0802b0f72a0d91",
          "index_digest": "sha256:662010f87f928eaad3282c051d787689940a6d4f3d7cae512e0802b0f72a0d91",
          "worktree_digest": "sha256:18f984c6c5a76947a2e47b470e6ae03a510b48995c69272e086808c9c55acb6f",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/session/controller/EarthPresentationWebSocketController.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:8b9ae2f5b733dac5e8114a52789eb6417a8f1a69b3921e046fa20c79a612b558",
          "index_digest": "sha256:8b9ae2f5b733dac5e8114a52789eb6417a8f1a69b3921e046fa20c79a612b558",
          "worktree_digest": "sha256:c6eedb4936fbf0966ba33df3aef768a66a5428ead5e99b34df77001600016b63",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/session/dto/EarthSyncMessage.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:43903424c2ad7b6d66602e4355af6abceb661d152319e0d5b2fdbbe1e241ef5c",
          "index_digest": "sha256:43903424c2ad7b6d66602e4355af6abceb661d152319e0d5b2fdbbe1e241ef5c",
          "worktree_digest": "sha256:3889262f0d9735b02c2baf936d9e879cfcd33daf59e6eea048bd160ef9605248",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/session/service/LiveSessionService.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:acb59cd87cd2abcc56618b0acc903f07888890eb0cc99ce669a8c88e0c95f723",
          "index_digest": "sha256:acb59cd87cd2abcc56618b0acc903f07888890eb0cc99ce669a8c88e0c95f723",
          "worktree_digest": "sha256:1fc1bc11a35eeacab05563340210f5bdb63cf1b36cb4331c52f9c1ad06e24af4",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/session/service/WebSocketAuthorizationService.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:e0ee236d8790922c07464c61d1244a83229a408b2261afb1e50d17443beffbb8",
          "index_digest": "sha256:e0ee236d8790922c07464c61d1244a83229a408b2261afb1e50d17443beffbb8",
          "worktree_digest": "sha256:2425f69e88170ed7e1e87c513ff8dbbab7ec5595dc8ac02f01060fc68f6cc242",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/student/controller/StudentHomeworkController.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:e5cfd2d48e94f6ac415407427be7ed880019575ea43b7d43d63ee44f1756c742",
          "index_digest": "sha256:e5cfd2d48e94f6ac415407427be7ed880019575ea43b7d43d63ee44f1756c742",
          "worktree_digest": "sha256:299456e750cc776d8a0a96582e56347ceafe5b96a2e6b24ccdd270ebfbc90df2",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/student/service/StudentHomeworkService.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:1ac7dbc00051c423e4e78f3c59d5827e079bcc4a321847d82f0d58959b264a0f",
          "index_digest": "sha256:1ac7dbc00051c423e4e78f3c59d5827e079bcc4a321847d82f0d58959b264a0f",
          "worktree_digest": "sha256:96ab378b4885f5011082d1897c178d4939ded5b2063d9b3d05e6ba213fd53940",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/school/teacher/controller/TeacherController.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:41d14bdd765d965ef3d388faf2461718beaff1ab65bf2f920622a16ec9fae653",
          "index_digest": "sha256:41d14bdd765d965ef3d388faf2461718beaff1ab65bf2f920622a16ec9fae653",
          "worktree_digest": "sha256:0c120b3e1b66fe99fbbfb25c4e3f7cdbe972a669eb48c26ff29cc922ad0c719a",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/user/controller/DiscoveryController.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:dded918173a6765e022f1be0e6b8e71cf2b8eedef407f26f407791c85e319e7f",
          "index_digest": "sha256:dded918173a6765e022f1be0e6b8e71cf2b8eedef407f26f407791c85e319e7f",
          "worktree_digest": "sha256:5b8e4521be710d0980048ab735a51da7ccdd3ee9529f0a3ce26b71df17eacea4",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/main/java/com/pawspath/features/user/service/DiscoveryService.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:27d0c8d40d92601be7046c16c26fee78d80472b3b0f91bfc95d0fb7d0077237e",
          "index_digest": "sha256:27d0c8d40d92601be7046c16c26fee78d80472b3b0f91bfc95d0fb7d0077237e",
          "worktree_digest": "sha256:1aeca3fd9c5881406ba81082b96ab14a655bd2ee54bf4370638d595a23f2c0d5",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/test/java/com/pawspath/common/config/WebSocketConfigAuthTest.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:f0a5db05e6fac629fea35d5d2bebfb5929ba43de5de69998f60ce3c3619f0589",
          "index_digest": "sha256:f0a5db05e6fac629fea35d5d2bebfb5929ba43de5de69998f60ce3c3619f0589",
          "worktree_digest": "sha256:f0a5db05e6fac629fea35d5d2bebfb5929ba43de5de69998f60ce3c3619f0589",
          "untracked_digest": "absent"
        },
        {
          "path": "backend-service/src/test/java/com/pawspath/features/school/session/service/LiveSessionServiceTest.java",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:a3a7beec228adba477b1c3974f05ff454869fc83ddebfe8f7f89419acef79508",
          "index_digest": "sha256:a3a7beec228adba477b1c3974f05ff454869fc83ddebfe8f7f89419acef79508",
          "worktree_digest": "sha256:d37db1f57a4b808b55d1948e8f8f620297dd912c4c8dfa01af73060ee83b2a41",
          "untracked_digest": "absent"
        },
        {
          "path": "docs/auth-fix-checklist-2026-10-05.md",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:c4e46250c1e62c2c0278a2dc7b3d04fcae9a183e4a6b0978b316ca420a49f1d0",
          "index_digest": "sha256:c4e46250c1e62c2c0278a2dc7b3d04fcae9a183e4a6b0978b316ca420a49f1d0",
          "worktree_digest": "sha256:15d5f5326ab1e7a8c094972a59b2c446ec8b1041d32a61245236278ab9279d16",
          "untracked_digest": "absent"
        },
        {
          "path": "frontend-app/package.json",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:41a5b82e1a27274f5baf6c5a2b4f62b35e25c5a93006c357278640ca983d8bf4",
          "index_digest": "sha256:41a5b82e1a27274f5baf6c5a2b4f62b35e25c5a93006c357278640ca983d8bf4",
          "worktree_digest": "sha256:ec3b576487126dd515bd077f5982e6f883120de23fa0af193af9a840c57e28b8",
          "untracked_digest": "absent"
        },
        {
          "path": "frontend-app/src/components/HUD/TeacherMonitorPanel.tsx",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:461b3f89ef93587328cf65a954c5b0b93adc55a88a37b44c27bfef53d708f229",
          "index_digest": "sha256:461b3f89ef93587328cf65a954c5b0b93adc55a88a37b44c27bfef53d708f229",
          "worktree_digest": "sha256:4c74cb8b53c5d9729644181a56445dd60138eb5321d8b176821332105adcfb26",
          "untracked_digest": "absent"
        },
        {
          "path": "frontend-app/src/components/MapContainer.tsx",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:a5edab2171c1be981e7ec9370eab6bf0f4acaa5313da53980c91f4a4d815e8ab",
          "index_digest": "sha256:a5edab2171c1be981e7ec9370eab6bf0f4acaa5313da53980c91f4a4d815e8ab",
          "worktree_digest": "sha256:d1c15931ea710ef8078b77fdaffb02637af7620a8effddbf4f3ebc279afd5b97",
          "untracked_digest": "absent"
        },
        {
          "path": "frontend-app/src/hooks/useStompMonitoring.ts",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:f2e26bedee554f1d1cf2eb086c5b4be5229a4a0e56553073ba4010adb025b32c",
          "index_digest": "sha256:f2e26bedee554f1d1cf2eb086c5b4be5229a4a0e56553073ba4010adb025b32c",
          "worktree_digest": "sha256:34215dd9f8571fe445e63e77ff12c4a52068b439a35c0845f5123f65c0fc3b40",
          "untracked_digest": "absent"
        },
        {
          "path": "frontend-app/src/pages/ClassManagement.tsx",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:f2b4ae3cdf4322e7f3421d74041f9d06c980db365a29450408f79feb542efef8",
          "index_digest": "sha256:f2b4ae3cdf4322e7f3421d74041f9d06c980db365a29450408f79feb542efef8",
          "worktree_digest": "sha256:7142d9d7665a9a98e6d8d67a9a32ddbfff60bf983ec83ea1248639d3acaa1d17",
          "untracked_digest": "absent"
        },
        {
          "path": "frontend-app/src/services/teacherService.ts",
          "object_kind": {
            "head": "regular",
            "index": "regular",
            "worktree": "regular",
            "untracked": "absent"
          },
          "state": "clean",
          "rename_from": null,
          "rename_to": null,
          "head_digest": "sha256:18394cb80ccaa4f5a62df1d692cbf33d5ca9af0688d20aa344c1bcf27265730b",
          "index_digest": "sha256:18394cb80ccaa4f5a62df1d692cbf33d5ca9af0688d20aa344c1bcf27265730b",
          "worktree_digest": "sha256:d2027112b0b1bf2df6a806c58e5e79e8911874d50232f82d7e115e4536b210f8",
          "untracked_digest": "absent"
        }
      ]
    }
  primary_symbols:
    - {symbol: useStompMonitoring, file: frontend-app/src/hooks/useStompMonitoring.ts, lines: "46-192", role: "STOMP client; publish at 181-189 is unused today"}
    - {symbol: MapContainer, file: frontend-app/src/components/MapContainer.tsx, lines: "108-1540", role: "teacher monitoring + student map host; hook call at 272"}
    - {symbol: EarthPresentationWebSocketController.handleSync, file: backend-service/src/main/java/com/pawspath/features/school/session/controller/EarthPresentationWebSocketController.java, lines: "59-96", role: "teacher-only sync, cache, broadcast"}
    - {symbol: LiveSessionService, file: backend-service/src/main/java/com/pawspath/features/school/session/service/LiveSessionService.java, lines: "24-189", role: "session lifecycle, late-joiner cache, 2-minute orphan cleanup"}
    - {symbol: DiscoveryService.recordDiscovery, file: backend-service/src/main/java/com/pawspath/features/user/service/DiscoveryService.java, lines: "33-58", role: "optional activity-log hook point"}
  related_symbols:
    - {symbol: WebSocketAuthorizationService.studentBelongsToClass, relationship: "called by WebSocketConfig.handleSubscribe", relevance: "students already allowed to subscribe"}
    - {symbol: StudentHomeworkService.getMyClass, relationship: "enrolment lookup pattern", relevance: "reuse findByStudentId"}
    - {symbol: TeacherController.getActiveSession, relationship: "teacher-only twin of the new student endpoint", relevance: "DTO shape"}
    - {symbol: TeacherMonitorPanel, relationship: "renders MonitoringEvent feed", relevance: "update for new message fields"}
    - {symbol: ClassManagement.startSession, relationship: "teacher entry to /map?classId", relevance: "unchanged"}
  execution_path:
    - "Teacher: ClassManagement.startSession -> POST /teacher/classes/{id}/sessions/start (+ new SESSION_STARTED broadcast) -> /map?classId"
    - "Teacher map: onMoveEnd/heartbeat/openLandmarkAt -> publish -> /app/classes/{id}/sessions/sync -> handleSync guards -> updateLastKnownState -> /topic/classes/{id}/presentation"
    - "Student map: GET /student/live-session -> useStompMonitoring(myClassId) -> /app late-joiner state + /topic live -> useFollowTeacher -> easeTo / openLandmarkAt / closeLandmark"
    - "End: POST sessions/end -> SESSION_ENDED broadcast -> follower leaves follow mode"
  pdg_constraints:
    - description: "handleSync drops anything not from the owning TEACHER before caching/broadcasting"
      affected_statements: ["EarthPresentationWebSocketController.java:66", "EarthPresentationWebSocketController.java:75", "EarthPresentationWebSocketController.java:82", "EarthPresentationWebSocketController.java:89"]
      implementation_consequence: "students must never publish; follow mode is receive-only"
    - description: "orphan cleanup pauses a class after 2 minutes without updateLastKnownState"
      affected_statements: ["LiveSessionService.java:133", "LiveSessionService.java:134", "LiveSessionService.java:80"]
      implementation_consequence: "teacher map sends HEARTBEAT every 30s"
    - description: "every sync runs a PAUSED-session DB query"
      affected_statements: ["LiveSessionService.java:83"]
      implementation_consequence: "throttle camera publishing (moveend + 250ms)"
  architectural_patterns:
    - {pattern: "broadcast lifecycle events with Map.of(\"action\", ...)", example_location: "LiveSessionService.handleTeacherDisconnect", usage_guidance: "use for SESSION_STARTED/SESSION_ENDED"}
    - {pattern: "raw DTO bodies on /api/teacher and /api/student", example_location: "TeacherController.getActiveSession", usage_guidance: "student endpoint returns DTO or 204"}
    - {pattern: "student-only behaviour gated on !classId", example_location: "MapContainer.tsx:366-372, :425-445, :448", usage_guidance: "follow mode gates XP the same way"}
  files_to_modify:
    - {file: backend-service/src/main/java/com/pawspath/features/school/session/dto/EarthSyncMessage.java, symbols: [CameraPosition], intended_change: "add zoom"}
    - {file: backend-service/src/main/java/com/pawspath/features/school/session/service/LiveSessionService.java, symbols: [startSession, endSession, getLiveSessionForStudent], intended_change: "broadcast lifecycle; student lookup"}
    - {file: backend-service/src/main/java/com/pawspath/features/school/student/controller/StudentHomeworkController.java, symbols: [getMyLiveSession], intended_change: "new GET /api/student/live-session"}
    - {file: frontend-app/src/hooks/useStompMonitoring.ts, symbols: [EarthSyncMessage], intended_change: "match backend field names and actions"}
    - {file: frontend-app/src/components/HUD/TeacherMonitorPanel.tsx, symbols: [TeacherMonitorPanel], intended_change: "render new fields"}
    - {file: frontend-app/src/components/MapContainer.tsx, symbols: [MapContainer, openLandmarkAt, closeLandmark], intended_change: "wire publisher + follower hooks, banner, XP guard"}
  tests:
    - file: backend-service/src/test/java/com/pawspath/features/school/session/service/LiveSessionServiceTest.java
      scenarios:
        - "owner starts session -> SESSION_STARTED broadcast with session id"
        - "end with ACTIVE session -> ENDED + SESSION_ENDED broadcast + cache cleared"
        - "end without session -> SESSION_ENDED still broadcast"
        - "student enrolled+ACTIVE / PAUSED / none / not enrolled -> matching DTO or empty"
    - file: backend-service/src/test/java/com/pawspath/common/config/WebSocketConfigAuthTest.java
      scenarios: ["re-run unchanged: enrolled student allowed, other class rejected"]
  verification_commands:
    - "cd backend-service && ./mvnw test"
    - "cd frontend-app && npm run build"
    - "cd frontend-app && npm run lint"
  risks:
    - "camera fighting for students who drag while following -> auto opt-out on user drag"
    - "phase 3 lazy-entity serialization on activity endpoints (open-in-view false)"
    - "MapContainer hub size -> keep logic in new hooks"
  assumptions:
    - "Jackson ignores unknown/missing camera fields (Spring Boot default) -> check application.yml has no FAIL_ON_UNKNOWN_PROPERTIES"
    - "province/country selection setter path at MapContainer.tsx:355-363 is the single place to hook TARGET_CLICK -> read useMapInteraction before step 5"
    - "react-map-gl <Map onMoveEnd> fires after flyTo/easeTo and user gestures -> confirm in browser during step 5"
  open_questions:
    - "Should wonders be enabled in class mode? (currently disabled via !classId)"
  decisions:
    - "No XP/stamp for teacher-opened landmarks (user, 2026-10-06)"
    - "Phase 3 activity logging in scope now (user, 2026-10-06)"
    - "Students may opt out with an 'Explore on my own' / 'Follow again' button (user, 2026-10-06)"
  avoid:
    - "Do not repeat full repository discovery"
    - "Do not replace established patterns without evidence"
    - "Do not let students publish to /app/classes/{id}/sessions/sync"
    - "Do not grow MapContainer: put logic in hooks"
    - "Do not write StudentEarthActivity rows before the activity endpoints return DTOs"
```

## 12. Assumptions and Open Questions

**Assumptions**
- [assumed] Spring Boot's default Jackson config accepts the extra `zoom` field and missing `altitude`. Check `backend-service/src/main/resources/application.yml` for `fail-on-unknown-properties` before step 1.
- [assumed] Country/province selection funnels through the interaction hook wired at `MapContainer.tsx:355-363` (`setSelectedProvince` is passed in). Read `useMapInteraction` before step 5 to find the country-select setter.
- [assumed] react-map-gl `onMoveEnd` fires after programmatic `flyTo`/`easeTo` and after user gestures. Confirm in the browser during step 5.
- [inferred] Today a teacher's disconnect never pauses the session, because `socketSessionToClassMap` is filled only on the first sync. This becomes true after step 5 and changes student-visible behaviour (the "Teacher reconnecting…" banner).

**Decisions (user, 2026-10-06)**
- No XP or passport stamp when the teacher opens a landmark for a student (mirrors the teacher-mode guard).
- Phase 3 (activity logging + DTO endpoints) is in scope now.
- Students may step out with "Explore on my own" and rejoin with "Follow again".

**Open question (product)**
1. Wonders are disabled in class mode (`MapContainer.tsx:448`). Should the teacher be able to show wonders in a session? Out of scope until decided.

**Deferred follow-ups (not part of this task)**
- An in-memory paused-class flag, to avoid the per-message DB query in `updateLastKnownState`.
- `GET /api/student/class` returns the raw `SchoolClass` entity (`StudentHomeworkController.java:62-65`), which is the same lazy-entity risk as the activity endpoints.
- Showing live student activity in `TeacherMonitorPanel` (it needs a student → teacher channel or polling).
- **Plan publication:** the `write-plan` helper refuses on Windows (`win32 offers neither, so refusing an unanchored write`). At the user's explicit request this file was written directly to `docs/plans/` without the descriptor-anchored writer. The provenance snapshot itself came from the helper's `snapshot` command, which runs on Windows. An executor's `read-plan` call will likewise refuse on Windows, so load the plan with a normal file read.

## 13. Definition of Done

- `./mvnw test` passes, with the new `LiveSessionServiceTest` cases (start/end broadcasts, student lookup ×4).
- `GET /api/student/live-session`: 200 with `{classId, sessionId, status}` for an enrolled student during a live session; 200 with a null session when none is live; 204 when not enrolled; 403 for non-students.
- `npm run build` and `npm run lint` pass in `frontend-app` (allowing only the two pre-existing `no-explicit-any` errors in `parentService.ts`).
- Manual two-browser check against Docker passes all 9 scenarios in §8.
- The teacher's monitor panel shows the teacher's own sync messages, and a teacher idle for over 2 minutes is not reported as disconnected.
- No student-originated message reaches `/topic/classes/{id}/presentation`.
- Teacher and parent activity endpoints return DTOs, discoveries during a live session create rows, and a logging failure never blocks a discovery.

## 14. Progress (2026-10-06)

| Step | Status | Commit |
| --- | --- | --- |
| 1. Backend contract (`CameraPosition.zoom`) | done | `70f2f8d` |
| 2. Lifecycle broadcasts | done | `0e83a36` |
| 3. `GET /api/student/live-session` | done | `c173886` |
| 4. Frontend type alignment | done | `eba03b5` |
| 5. Teacher publishing (`usePresentationPublisher`) | done | `e672535` |
| 6. Student follow mode (`useFollowTeacher`, `FollowTeacherBanner`) | done | `7659371` |
| — `endSession` also ends PAUSED sessions (found in step 6) | done | `c8e17fb` |
| 7. Activity logging (`StudentActivityDto`, `ClassActivityLogger`) | done | `e3a6167` |
| 8. Bookkeeping, Docker rebuild | done | this commit |

**Deviations from §6**
- Selections are sent as one `SELECT` message carrying the whole `{country, province, landmark}` as JSON in `targetSlug` (`targetType: "selection"`), instead of separate `TARGET_CLICK` / `PANEL_CLOSE`. Every message carries the full state, so the cached last message is enough for late joiners.
- Students in the lobby see "Your class is live!" with a **Join class** button; following starts on the globe only.
- Passport visits are logged as `LANDMARK_VISIT` (every visit, not only first stamps); discoveries as `DISCOVERY`.

**Verified**
- `./mvnw test`: 251 tests, 0 failures (2 skipped, as before).
- `npm run build` passes. `npm run lint`: 49 errors in 12 files, none in lines this work touched (the "two errors" in §13 was out of date).
- Against Docker (scripted STOMP + REST): the student endpoint reports ACTIVE while live and null after; the student receives the teacher's `SELECT` (camera + selection) and `SESSION_ENDED`; a student's own publish is dropped; no activity row outside a session; one `LANDMARK_VISIT` row during one, returned as a DTO by both teacher endpoints.

**Not yet verified**
- The manual two-browser check (§8, scenarios 1–9) in a real browser: banner, camera follow, opt-out on drag, no stamp for teacher-opened landmarks, idle heartbeat, teacher reconnecting, end session.
- The parent activity endpoint with real data (see A19 in `docs/auth-fix-checklist-2026-10-05.md`: the seeded parent gets 403 for `student.demo` on every child endpoint).

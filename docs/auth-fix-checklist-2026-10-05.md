# Paws-Path Authentication / Authorization Fix Checklist (2026-10-05)

Branch `feature/parent`. Built from a static review of the auth code plus GitNexus impact analysis (index refreshed at `3b6f34a`, 11,424 nodes). No code has been changed yet.
BE = `backend-service/src/main/java/com/pawspath`, FE = `frontend-app/src`.

**Impact column:** risk and upstream callers come from `node .gitnexus/run.cjs impact <symbol> -f <file> --direction upstream`. `UNKNOWN` means the index could not resolve callers (Spring/framework calls). Each `UNKNOWN` was checked with a text search, and the callers found are listed.

**Rules for every item (from CLAUDE.md):**
1. Re-run `impact` on the symbol before editing it.
2. Warn the user on HIGH or CRITICAL risk.
3. Run `detect_changes --scope all` before each commit.

**Progress (2026-10-05):**
- **Phase 1 (A1–A3):** committed as `598d743`.
- **Phase 2 + 3 (A4–A6, A8–A13):** implemented, not committed (latest run below). Waiting on decisions: A7 (payments) and A14 (teacher default password).
  - Latest `mvnw verify`: **BUILD SUCCESS**. 219 surefire tests pass (2 skipped) and all 6 `AuthIT` tests pass. `detect-changes` (scope all): risk **low**, 30 files, 0 affected processes, not partial or truncated.
  - Frontend: `tsc` and `vite build` pass. No new ESLint errors (the existing `any`s in `parentService.getDashboard` and the `useStompMonitoring` effect errors were already there).
- **Phase 2 run (before Phase 3):**
  - `mvnw verify`: **BUILD SUCCESS**. 206 surefire tests pass (2 skipped) and all 6 `AuthIT` tests pass.
  - Fixed the 4 outdated `AuthIT` tests: register returns 201, the error body uses `error`, and login sends `identifier`.
  - `detect-changes` (scope all): risk **low**, 18 files, 0 affected processes. The scan was not partial or truncated.
  - GitNexus rated the `JwtUtil` constructor CRITICAL before editing. That came from mis-resolved edges: the depth-1 caller was a test, and the depth-2 callers (`BadgeService`, `SubscriptionController`) never construct it. The real risk of A5 is the app refusing to start without `JWT_SECRET`, which the change handles on purpose.

---

## Phase 1: High (do first, in this order)

### [x] A1. Refresh token can be used as an access token, and still works after logout (done 2026-10-05)
- **Where:** BE/common/security/JwtUtil.java:35-52 (`generateAccessToken`, `generateRefreshToken`, `buildToken`), BE/common/security/JwtAuthFilter.java:45, BE/features/auth/service/AuthService.java:117-146
- **Why:** both token types use the same key and carry no type claim. `JwtAuthFilter` accepts any token with a valid signature, so the 7-day refresh token works as a Bearer token. Logout only sets `refreshTokenRevoked`, and the filter never reads that flag.
- **Impact:**
  - `generateAccessToken` / `generateRefreshToken`: **HIGH** (7). Called by `buildAuthResponse`, which serves `login`, `register` and `refreshToken` in AuthService and AuthController.
  - `isValid`: LOW (5). Called by `doFilterInternal`, `handleConnect` and `refreshToken`.
  - `doFilterInternal`: UNKNOWN. Text search: registered only in `SecurityConfig.java:71`.
- ⚠️ **HIGH risk:** this touches every login, register and refresh. Keep the method signatures unchanged and only add a claim.
- **Fix:**
  - [x] `buildToken`: add claim `typ` = `access` / `refresh`.
  - [x] Add `JwtUtil.isAccessToken(token)` / `isRefreshToken(token)`. Leave `isValid` as signature + expiry only.
  - [x] `JwtAuthFilter`: authenticate only when `isAccessToken`.
  - [x] `WebSocketConfig.handleConnect`: same check.
  - [x] `AuthService.refreshToken`: require `isRefreshToken`.
  - [x] Rollout: chose the transition option. A token without `typ` that has a `role` claim counts as an access token, and one without `role` counts as a refresh token. Nobody is forced to log in again. Remove this fallback after 7 days, once all old refresh tokens have expired.
- **Test:**
  - [x] Using a refresh token as a Bearer on `/api/users/me` returns 401.
  - [x] Using an access token on `/auth/refresh` returns 401.
  - [x] Added `AuthIT.refreshTokenCannotBeUsedAsBearerToken` and `accessTokenCannotBeUsedToRefresh` (both pass) and `JwtUtilTest` (6 tests). `P2_MiscApiTest` was not changed; it still passes.

### [x] A2. Deactivated users keep access (done 2026-10-05, one integration test still open)
- **Where:** BE/common/security/JwtAuthFilter.java:49, BE/features/auth/service/AuthService.java:117, BE/common/config/WebSocketConfig.java:87, BE/features/school/admin/service/SchoolAdminService.java (`updateTeacherStatus`)
- **Why:** login rejects inactive users, because `DaoAuthenticationProvider` checks `isEnabled()`. But the JWT filter, the refresh endpoint and WebSocket CONNECT never check it, so a disabled teacher can refresh forever.
- **Impact:** `refreshToken` LOW (1: `AuthController.refresh`). `handleConnect` LOW (1: `preSend`). `doFilterInternal` UNKNOWN (see A1).
- **Fix:**
  - [x] Filter: skip authentication when `!userDetails.isEnabled()`.
  - [x] `refreshToken`: throw `unauthorized` when `!user.isActive()`.
  - [x] `handleConnect`: reject when the user is not enabled.
  - [x] `updateTeacherStatus`: when deactivating, set `refreshTokenRevoked = true`.
- **Test:**
  - [x] `P2_MiscApiTest.testAuthentication_DeactivatedTeacherLosesAccess`: after a school admin deactivates a teacher, the still-valid access token gets 401, `/auth/refresh` gets 401, and login gets 403. WS CONNECT is covered in `WebSocketConfigAuthTest`. *(Found here: a disabled user logging in used to get a 500. `GlobalExceptionHandler` now maps `AccountStatusException` to 403.)*

### [x] A3. WebSocket allows anonymous connections and unrestricted class subscriptions (done 2026-10-05)
- **Where:** BE/common/config/WebSocketConfig.java:81-132 (`handleConnect`, `handleSubscribe`), BE/features/school/session/service/WebSocketAuthorizationService.java:22
- **Why:**
  - CONNECT without a token or with a bad token is only logged, not rejected.
  - `handleSubscribe` returns early (allows the subscription) when there is no principal.
  - Only the STUDENT role is checked, so any parent or teacher can subscribe to any `/topic/classes/{id}/presentation`.
  - Other `/topic/**` destinations are not checked at all.
- **Impact:** `handleConnect` and `handleSubscribe`: LOW (1 each: `preSend`).
- **Frontend:** `hooks/useStompMonitoring.ts:80` already sends `Authorization: Bearer` on CONNECT, so rejecting tokenless CONNECT is safe.
- **Fix:**
  - [x] `handleConnect`: throw `MessageDeliveryException` when the token is missing or invalid, is not an access token, or the user is disabled.
  - [x] `handleSubscribe`: throw when there is no authenticated `User`.
  - [x] `/topic/classes/{id}/**`: allow only the owning TEACHER (add `teacherOwnsClass` to `WebSocketAuthorizationService`) or an enrolled STUDENT. Deny other roles.
  - [x] Deny any `/topic/**` destination that doesn't match a known pattern (default deny).
  - [x] *(Found during the fix)* The `@SubscribeMapping` late-joiner channel `/app/classes/{id}/presentation` had no check. It now goes through the same class check.
  - [x] *(Found during the fix)* `handleConnect` no longer sets `SecurityContextHolder`. The inbound thread is a shared pool, so one user's login could leak into another user's messages. The handlers read the user from `accessor.setUser`.
- **Test:**
  - [x] Added `WebSocketConfigAuthTest` (12 tests: CONNECT without a token, with a refresh token, or as a disabled user; SUBSCRIBE as anonymous, parent, other teacher or student of another class, `/app` late-joiner, unknown destination). Extended `WebSocketAuthorizationServiceTest` with `teacherOwnsClass`.

---

## Phase 2: Medium

### [x] A4. Any teacher can read any class (IDOR) (done 2026-10-05)
- **Where:** BE/features/school/teacher/controller/TeacherController.java:53-58 (`getClassById`)
- **Why:** this is the only teacher endpoint that doesn't verify ownership.
- **Impact:**
  - Controller method: UNKNOWN (HTTP route). Text search: called by `FE/services/teacherService.ts:145`.
  - `ClassService.getClassById`: LOW (2). Called by `TeacherController.getClassById` and `EarthPresentationWebSocketController.handleSync`.
- **Fix:**
  - [x] Added `ClassService.getClassForTeacher(teacherId, classId)` (403 when another teacher owns the class). `TeacherController.getClassById` now uses it.
  - [x] Do **not** change `ClassService.getClassById`: `handleSync` depends on it.
  - [ ] Optional: return a DTO instead of the `SchoolClass` entity. The owner request now returns 200 with the class (the test was tightened to `200` + `id`), so this is cleanup only.
- **Test:**
  - [x] `P2_MiscApiTest.testAuthorization_TeacherCannotReadAnotherTeachersClass`: a second teacher gets 403, and the owner gets 200 with the right `id`. Plus 2 `ClassServiceTest` cases.

### [x] A5. Default JWT secret and DB password in `application.yml` (done 2026-10-05)
- **Where:** backend-service/src/main/resources/application.yml:9, 36. BE/common/security/JwtUtil.java:24-32 (constructor).
- **Why:** if `JWT_SECRET` is ever unset, the public default `pawspath-default-secret-key-...` is used, and anyone can forge an ADMIN token. Docker `.env` sets it (and is untracked, which is good), but nothing enforces it.
- **Impact:** `JwtUtil` class: LOW (3): WebSocketConfig, AuthService, AuthController.
- **Fix:**
  - [x] Remove the `:default` fallbacks for `jwt.secret` and `POSTGRES_PASSWORD`.
  - [x] The `JwtUtil` constructor now **fails at startup** when the secret is missing, under 32 bytes, or equal to the old default. It only **logs a warning** for the `.env.example`/dev-guide placeholders, so a deploy cannot go down without warning. Change that to a hard failure once production is confirmed to use a real secret.
  - [x] `BaseIntegrationTest` sets `jwt.secret` via `@DynamicPropertySource`. The example env files and dev-guide now leave `JWT_SECRET` blank and say how to generate one.

### [x] A6. Expired session returns 403, the frontend only handles 401, and there is no refresh flow (done 2026-10-05)
- **Where:** BE/common/config/SecurityConfig.java:53-74 (`filterChain`), FE/services/apiClient.ts:30-52, FE/services/authService.ts
- **Why:** there is no `authenticationEntryPoint`, so Spring answers unauthenticated requests with 403 (verify at runtime). `apiClient` only logs out on 401, and nothing ever calls `/auth/refresh`, so sessions end abruptly after 24 hours.
- **Impact:** `filterChain`: UNKNOWN (Spring bean). Text search: no direct callers. It applies to every request.
- **Fix:**
  - [x] BE: `SecurityConfig` returns a JSON `ApiResponse` with 401 (`authenticationEntryPoint`) and 403 (`accessDeniedHandler`).
  - [x] FE: in the `apiClient` response interceptor, on a 401 from a non-`/auth/` request, call `/auth/refresh` once (one shared promise so parallel requests wait), store the new tokens, and retry. If refresh fails, clear storage and redirect to `/login`.
  - [x] FE: `useStompMonitoring` reads the token from `authService.getAccessToken()` in `beforeConnect` on every (re)connect. The duplicate `jwt_token` key is no longer written, and logout and the end-of-session path remove it.
- **Test:**
  - [x] Request with no token returns a JSON 401 (`P2_MiscApiTest.testAuthentication_MissingTokenReturns401Json`). A refresh token used as a Bearer now gets exactly 401 (`AuthIT`).
  - [ ] The frontend refreshes silently and the original request succeeds. **Not tested in a browser yet.** `tsc` and `vite build` pass. ESLint shows 2 errors in `useStompMonitoring.ts` that were already in the committed version.

### [ ] A7. Simulated payments grant premium for free; card data sent to the backend
- **Where:** BE/features/subscription/service/SubscriptionService.java:72-110 (`purchasePlan`), FE/services/parentService.ts:178-186
- **Why:** ownership is checked correctly (`managedById`), but no charge happens. Card number and CVV are sent to and accepted by our API (PCI scope).
- **Impact:** `purchasePlan`: LOW (1: `SubscriptionController.purchasePlan`).
- **Fix:**
  - [ ] Short term: disable premium purchase in production (feature flag), or restrict it to ADMIN.
  - [ ] Real fix: hosted payment gateway (VNPay/MoMo/Stripe Checkout). Activate the subscription only from a verified webhook.
  - [ ] Remove the card fields from `PurchaseRequest` and the frontend payload.

### [x] A8. AI gateway accepts any bearer token (done 2026-10-05, not run)
- **Where:** ai-module/DeepSeek_Web/meejob_gateway.py:23 (`verify_token`)
- **Impact:** LOW (1: `create_chat_completion`).
- **Fix:**
  - [x] `meejob_gateway.py` compares the token to env `MEEJOB_API_KEY` using `hmac.compare_digest`. It also no longer hardcodes the upstream key; it reads env `API_KEY`, the same variable `server.py` uses.
  - [x] Refuses to start (`RuntimeError`) if `MEEJOB_API_KEY` is unset. Added to `.env.example`. Syntax-checked only: FastAPI is not installed locally, so this has not been run.
  - [x] No caller to update: the backend does not call this gateway and docker-compose does not start it. **Same issue elsewhere:** `gptapi_gateway.py` and `server.py` fall back to public default keys (`sk-my-gateway-key`, `sk-my-secret-key-1`), and `gptapi_gateway.py` prints its key at startup.

---

## Phase 3: Low

### [x] A9. JWT subject resolved by email/username before ID (done 2026-10-05)
- **Where:** BE/common/security/UserDetailsServiceImpl.java:17-31
- **Why:** the subject is a UUID, but it is looked up as email/username first. A username equal to another user's UUID string would resolve to the wrong account.
- **Impact:** `loadUserByUsername`: UNKNOWN (interface dispatch). Text search callers:
  - `SecurityConfig.java:79` (login provider)
  - `JwtAuthFilter.java:49`
  - `WebSocketConfig.java:87`
- **Fix:**
  - [x] Added `UserDetailsServiceImpl.loadUserById(String)`, used by `JwtAuthFilter` and WS `handleConnect`. Both now depend on `UserDetailsServiceImpl`.
  - [x] `loadUserByUsername` is login-only (email/username). The UUID fallback is removed, so a raw user ID is no longer a login identifier. Tests: `UserDetailsServiceImplTest` (4).
  - [x] Not needed: with ID-only lookup, a username that looks like a UUID can no longer take over another user's token.

### [x] A10. School admin can never reset a student password; failures return HTTP 200 (done 2026-10-05)
- **Where:** BE/features/user/service/UserService.java:207-240 (`resetStudentPassword`)
- **Impact:** LOW (1: `UserController.resetStudentPassword`).
- **Fix:**
  - [x] `SCHOOL_ADMIN` may reset a student only if the student is enrolled (`SchoolStudent`) in the school the admin owns. A reset also revokes the student's refresh token.
  - [x] Failures now throw `AppException` (400, 403, 404, 401) instead of returning 200. The raw-string request body is unchanged. Tests: `UserServiceResetPasswordTest` (6).

### [~] A11. Token storage (duplicate key removed in A6)
- **Where:** FE/services/authService.ts:71, 92, FE/hooks/useStompMonitoring.ts:70, FE/services/apiClient.ts:37
- **Fix:**
  - [x] Drop the duplicate `jwt_token` key (its only reader is `useStompMonitoring`; see A6).
  - [ ] Longer term: move the refresh token to an httpOnly, Secure, SameSite cookie.

### [x] A12. Fake "change password" in the parent dashboard (done 2026-10-05)
- **Where:** FE/services/parentService.ts:13, 209-223 (checks against the hardcoded `"123456"`). There is no backend endpoint.
- **Fix:**
  - [x] `PUT /api/users/me/password` (any role) uses `AuthService.changePassword`:
    - checks the current password with BCrypt;
    - applies the registration rule (8+ characters, one uppercase letter) and rejects reusing the same password;
    - a wrong current password returns **400, not 401**, so the frontend does not log the user out;
    - returns new tokens, so the old refresh token stops working.
  - [x] `parentService.changePassword` calls the endpoint and stores the new tokens (`authService.storeTokens`). `ProfilePage` validation and the en/vi text now match the backend rule.
  - [x] Delete `MOCK_PASSWORD`.

---

---

## Found while fixing

### [x] A13. Two tokens issued in the same second were identical (done 2026-10-05)
- **Where:** BE/common/security/JwtUtil.java (`buildToken`)
- **Why:** `iat`/`exp` have one-second precision, and nothing else made a token unique. A refresh token that had been "replaced" (by a password change, a refresh, or a second login in the same second) was byte-for-byte identical to the new one, so it still matched the stored token. Found by the new change-password integration test.
- **Impact:** goes through `generateAccessToken` / `generateRefreshToken`, rated **HIGH** (login, register, refresh). The change only adds a claim, and nothing reads `jti`.
- [x] Every token now gets a random `jti` (`setId(UUID)`). Test: `JwtUtilTest.tokensIssuedInTheSameSecond_areUnique` (it failed before the fix).

### [ ] A14. Every teacher created by a school admin gets the same password
- **Where:** BE/features/school/admin/service/SchoolAdminService.java:182 (`createTeacher`): `passwordEncoder.encode("Teacher123!")` with `mustChangePassword(false)`.
- **Why:** anyone who knows a teacher's email can log in as that teacher until they change it, and nothing forces a change.
- **Needs a decision:** how the admin gets a temporary password to the teacher (show it once in the response, as `createStudent` does with `temporaryPassword`, or email it).
- [ ] Generate a random temporary password per teacher and set `mustChangePassword(true)`.
- [ ] Enforce `mustChangePassword` at login (frontend: redirect to the change-password form; `PUT /api/users/me/password` already clears the flag).

## Already correct (no action)
- BCrypt passwords. `password` and `refreshToken` are `@JsonIgnore` on `User`.
- Self-registration as ADMIN/STUDENT is blocked (`AuthService.register`).
- `@EnableMethodSecurity`, plus class-level `@PreAuthorize` on the teacher, school-admin, parent, student-homework and admin-earth controllers.
- Ownership checks exist in TeacherService (`verifyClassOwnership`), LiveSessionService, SchoolAdminService (`verifySchoolOwnership`, `verifyClassBelongsToSchool`), ParentService (`verifyChildOwnership`), PlayLimitService (`requireLinked`), `CurrentUser.requireSelf*` (progress/discoveries) and `SubscriptionService.purchasePlan`.
- Manual XP grant is ADMIN-only.
- WS `handleSync` verifies the sender is the owning teacher.
- `.env` files are untracked; only `.env.example` is committed.

## Done criteria
- [ ] All Phase 1 items merged, with tests.
- [ ] `node .gitnexus/run.cjs detect-changes --scope all --repo .` is clean (not `partial`/`truncated`) before each commit.
- [ ] `mvn test` and the frontend `tsc` + build pass.
- [ ] Manual check:
  - Log in as each role (PARENT, TEACHER, SCHOOL, STUDENT); confirm the session expires and refreshes.
  - Join a live class as an enrolled student; confirm a non-enrolled student is rejected.

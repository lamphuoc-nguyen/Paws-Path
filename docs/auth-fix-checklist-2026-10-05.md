# Paws-Path Authentication / Authorization Fix Checklist (2026-10-05)

Branch `feature/parent`. Built from a static review of the auth code plus GitNexus impact analysis (index refreshed at `3b6f34a`, 11,424 nodes). No code has been changed yet.
BE = `backend-service/src/main/java/com/pawspath`, FE = `frontend-app/src`.

**Impact column:** risk and upstream callers come from `node .gitnexus/run.cjs impact <symbol> -f <file> --direction upstream`. `UNKNOWN` means the index could not resolve callers (Spring/framework calls). Each `UNKNOWN` was checked with a text search, and the callers found are listed.

**Rules for every item (from CLAUDE.md):**
1. Re-run `impact` on the symbol before editing it.
2. Warn the user on HIGH or CRITICAL risk.
3. Run `detect_changes --scope all` before each commit.

**Progress (2026-10-05):**
- **Latest round (uncommitted): A16 late-joiner state and A17 no reconnect loop.**
  - Checked on the same isolated stack (headless Chrome, plus a STOMP teacher client): see the A16 and A17 tests.
  - `detect-changes` (scope all): low, 2 files, 0 flows. `useStompMonitoring` and `refreshAccessToken` changed on purpose; `publish` and `refreshInFlight` are a line shift and a comment.
  - `refreshAccessToken` was rated **CRITICAL** (every API call uses it through the interceptor). The only change is `export`; its body and the interceptor are unchanged.
  - `tsc` passes. ESLint shows only the 2 existing `useStompMonitoring` errors.
- **Manual-check round (teacher, school-admin and student roles, plus A15):** committed as `07c7928` (not pushed yet).
  - Ran on an isolated stack: the current commit's jar on `:8081` with a 60 s access token, a fresh Postgres on `:5433`, and Vite on `:5174`. The Docker stack on `:8080` predates `0219fc9` and was left untouched. Driven by headless Chrome (Playwright), because the browser extension was not connected.
  - Found and fixed A15 (the live-class WebSocket URL ignored `VITE_API_BASE_URL`). Recorded A16 and A17 (not fixed).
  - `detect-changes` (scope all): low, 1 symbol (`buildWsUrl`), 0 flows. `tsc` passes. ESLint shows only the 2 existing `useStompMonitoring` errors.
- **A11 round (refresh cookie, linked parents can pay, summary-card fix):** committed as `0219fc9` (not pushed yet).
  - `mvnw verify`: **BUILD SUCCESS**. 233 surefire tests pass (2 skipped) and all 9 `AuthIT` tests pass.
  - Found while testing: a cookie-only `POST /auth/refresh` sent as form data returned 500. Two fixes: the endpoint no longer binds `@RequestBody` (it reads the cookie, plus a legacy JSON body), and `GlobalExceptionHandler` maps `HttpMediaTypeNotSupportedException` to 415.
  - `detect-changes` (scope all): critical, 14 files, 17 flows (refresh, change-password, parent checkout, payment view). All of them are intended; the other touched symbols are line shifts only. Not partial or truncated.
  - Frontend: `tsc` and `vite build` pass. No new lint errors.
- **Phase 1 (A1–A3):** committed as `598d743`.
- **Phase 2 + 3 (A4–A6, A8–A13):** implemented, not committed (latest run below). A7 implemented with VNPay; A14 is an accepted risk.
  - Latest `mvnw verify` (with VNPay): **BUILD SUCCESS**. 230 surefire tests pass (2 skipped) and all 6 `AuthIT` tests pass.
  - `detect-changes` (scope all): risk **critical**, 36 files, 40 flows, not partial or truncated. Every flow traces to the intended payment and billing changes (see A7).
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
  - [-] DTO not needed: `SchoolClass.school` and `SchoolClass.teacher` are `@JsonIgnore`, so the response only carries id, name, grade, academicYear and timestamps. The owner request returns 200 (checked by the test).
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
  - [x] The frontend refreshes silently and the original request succeeds. Browser check (2026-10-05), with a 60 s access token: after expiry, six dashboard calls got 401, then exactly **one** `POST /auth/refresh` (200), the six retries returned 200, and the page stayed on `/parent`. The new token has `typ: access`, and the legacy `jwt_token` key is gone. `tsc` and `vite build` pass. ESLint shows 2 errors in `useStompMonitoring.ts` that were already in the committed version.

### [x] A7. Simulated payments grant premium for free; card data sent to the backend (done 2026-10-05: VNPay)
- **Where (before):** BE/features/subscription/service/SubscriptionService.java (`purchasePlan`), FE/services/parentService.ts (`purchasePlan`), and the school's no-op `POST /school-admin/billing/payment` (receipt upload).
- **Why:** ownership was checked, but no charge happened, and card number and CVV were sent to our API. The school billing was fully mocked ("Active", next renewal one year from today).
- **Decision:** VNPay, for both parent plans and the school plan.
- **Impact:**
  - `purchasePlan` LOW (1).
  - `SchoolAdminService.getDashboard` **CRITICAL** (15; every school-admin endpoint returns it). Only the billing block was replaced, by a private `buildBilling`; the `SchoolBillingDto` shape is unchanged.
  - `detect-changes`: critical, 40 flows. All of them are the removed endpoints, the `getDashboard` callers, or the new frontend checkout. Verified by diff hunks.
- **Fix:**
  - [x] New `features/payment`:
    - `VnPayClient` (v2.1.0, HMAC-SHA512 over sorted, URL-encoded `vnp_*`, constant-time check);
    - `PaymentService`;
    - `PaymentController`;
    - `PaymentTransaction` entity on the existing `payment_transactions` table. V46 makes `subscription_id` nullable and adds `txn_ref` (unique), `owner_type`, `plan_id`, `payer_id`, `updated_at`.
  - [x] Endpoints:
    - `POST /api/payments/vnpay/parent-checkout` (PARENT, the managing parent only);
    - `POST /api/payments/vnpay/school-checkout` (SCHOOL_ADMIN, own school);
    - public `GET /api/payments/vnpay/ipn` (returns `{RspCode, Message}`: 00/01/02/04/97/99);
    - public `GET /api/payments/vnpay/return`.
  - [x] The plan is activated only by a signed callback (IPN or return URL), after checking the signature, the order and the amount (×100). Processing is idempotent and row-locked, so either callback can arrive first. Paying again for the same running plan extends it from its current end date.
  - [x] Removed `POST /subscriptions/purchase`, `PurchaseRequest`, the card form, `POST /school-admin/billing/payment` and the receipt upload. No card data reaches our servers.
  - [x] School billing now comes from the real `SCHOOL` subscription (`Active` + end date, or `Not Activated`). Auto-renew is stored as a preference only; VNPay is one-off.
  - [x] A paid plan whose `expired_at` has passed no longer counts as active (`SubscriptionService.findCurrent`).
  - [x] Frontend:
    - "Continue to VNPay" on the parent and school payment pages;
    - new public `/payment/result` page that verifies the return and shows success, failed or error;
    - en/vi text.
  - [x] Config:
    - `vnpay.*` in `application.yml` (`VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_PAY_URL`, `VNPAY_RETURN_URL`), passed through docker-compose and added to both `.env.example` files;
    - without credentials, checkout returns 503 and the rest of the app runs.
- **Tests:**
  - [x] `VnPayClientTest` (6), including a reference signature computed independently in Python.
  - [x] `P3_PaymentFlowTest` (5) against the real database:
    - parent pays, then the IPN activates premium;
    - tampered signature (97), wrong amount (04) and unknown order (01) change nothing;
    - a retried IPN gets 02, and the return URL shows SUCCESS;
    - a cancelled payment is recorded as FAILED and grants nothing;
    - non-parent and FREE-plan checkout are rejected;
    - the school pays and its billing becomes Active.
  - [x] Browser check (2026-10-05), on an isolated local stack with a fake merchant:
    - "Continue to VNPay" redirects to the sandbox. VNPay answers error 72 (merchant not found), as expected for `TESTTMN1`.
    - A correctly signed return shows "Payment successful". The return was called twice (StrictMode) and the plan was activated once: FREE expired, PREMIUM_MONTHLY active for one month.
    - The dashboard shows the child as Premium.
    - A tampered amount shows "We couldn't confirm this payment".
  - [ ] Not tested against the real VNPay sandbox (needs a TMN code + hash secret).
  - [x] *(Found in the browser)* The parent order-summary card was white text on white, because `Card` always adds `bg-white`. It was the same in the old card form. Fixed with `!bg-ink`.
  - [x] *(Found in the browser; decided: allow linked parents to pay)* The child card showed "Upgrade" for **linked** school-created children, but checkout only allowed children the parent created. `PaymentService.createParentCheckout` now accepts the managing parent **or** a parent with an ACTIVE `parent_student_links` row, the same parents who see the child. Tests: `PaymentServiceCheckoutTest` (creator allowed, linked parent allowed, unrelated parent 403 with no transaction created).
- **Before going live:**
  - [ ] Register the IPN URL `https://<domain>/api/payments/vnpay/ipn` in the VNPay merchant portal.
  - [ ] Set `VNPAY_RETURN_URL=https://<domain>/payment/result`.
  - [ ] Switch `VNPAY_PAY_URL` to production.
  - [ ] Existing schools without a paid subscription now show "Not Activated" (they showed a mocked "Active" before).

### [x] A8. AI gateway accepts any bearer token (done 2026-10-05, not run)
- **Where:** ai-module/DeepSeek_Web/meejob_gateway.py:23 (`verify_token`)
- **Impact:** LOW (1: `create_chat_completion`).
- **Fix:**
  - [x] `meejob_gateway.py` compares the token to env `MEEJOB_API_KEY` using `hmac.compare_digest`. It also no longer hardcodes the upstream key; it reads env `API_KEY`, the same variable `server.py` uses.
  - [x] Refuses to start (`RuntimeError`) if `MEEJOB_API_KEY` is unset. Added to `.env.example`. Syntax-checked only: FastAPI is not installed locally, so this has not been run.
  - [x] No caller to update: the backend does not call this gateway and docker-compose does not start it.
  - [x] Same issue fixed in the other two: `gptapi_gateway.py` and `server.py`.
    - They no longer fall back to `sk-my-gateway-key` / `sk-my-secret-key-1` and refuse to start without `GPTAPI_API_KEY` / `API_KEY`.
    - They compare keys with `hmac.compare_digest` and print only the last 4 characters at startup.
    - `.env.example`, README, HuongDan and the manual test clients now use placeholders or read the key from the environment.
    - Syntax-checked only; the Python dependencies are not installed locally.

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

### [x] A11. Token storage (done 2026-10-05)
- **Where:** FE/services/authService.ts:71, 92, FE/hooks/useStompMonitoring.ts:70, FE/services/apiClient.ts:37
- **Fix:**
  - [x] Drop the duplicate `jwt_token` key (its only reader is `useStompMonitoring`; see A6).
  - [x] The refresh token is now an httpOnly cookie: `pp_refresh`, `Secure`, `SameSite=Strict`, `Path=/api/auth`, lasting as long as the refresh token.
    - Backend: `RefreshTokenCookie` sets the cookie on login, register, refresh and password change, and removes the token from the response body. `/auth/refresh` reads the cookie. `/auth/logout` clears it, and revokes through the cookie when the access token has already expired (`AuthService.logoutByRefreshToken`). `AuthMapper.toAuthResponse` (rated **HIGH**, 9 callers) is unchanged.
    - Frontend: `apiClient` uses `withCredentials`; the refresh token is no longer stored; logout always calls the backend so the cookie gets cleared.
    - Migration: for one release, `/auth/refresh` also accepts the old body field. A session that still has a stored refresh token sends it once, gets the cookie, and the stored copy is deleted. **Remove the body fallback after 7 days.**
    - Config: `auth.refresh-cookie.secure` (`AUTH_COOKIE_SECURE`, default `true`; browsers accept Secure cookies from `http://localhost`).
    - Tests (`AuthIT`): the cookie flags, no token in the body, refresh rotates the cookie, the legacy body still works, and logout with only the cookie revokes the session. `P2_MiscApiTest` refresh, logout, deactivation and password-change flows now use the cookie.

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

### [-] A14. Every teacher created by a school admin gets the same password (accepted risk, 2026-10-05)
- **Where:** BE/features/school/admin/service/SchoolAdminService.java:182 (`createTeacher`): `passwordEncoder.encode("Teacher123!")` with `mustChangePassword(false)`.
- **Why:** anyone who knows a teacher's email can log in as that teacher until they change it, and nothing forces a change.
- **Decision (2026-10-05): keep the fixed passwords.** Teachers get `Teacher123!` and students get `Student123@`. Parents rely on knowing `Student123@`, because the add-child screen discards the response. `mustChangePassword` is set but never enforced. Revisit before any real (non-demo) rollout.
- [-] (not doing) Generate a random temporary password per teacher and set `mustChangePassword(true)`.
- [-] (not doing) Enforce `mustChangePassword` at login (frontend: redirect to the change-password form; `PUT /api/users/me/password` already clears the flag).

### [x] A15. Live-class WebSocket pointed at `localhost:8080` in every build (done 2026-10-05)
- **Where:** FE/hooks/useStompMonitoring.ts (`buildWsUrl`)
- **Why:** it derived the socket URL from `VITE_API_URL`, but nothing sets that variable. The Dockerfile, docker-compose and the dev guide only set `VITE_API_BASE_URL` (the one `apiClient` reads). So the production build connected to `ws://localhost:8080/ws` instead of `wss://pawsandpath.tech/ws`, and live classes could not work for real users. Found during the manual check: the student page opened its socket against the old backend on `:8080` instead of the one under test.
- **Impact:** `buildWsUrl` LOW (called by `useStompMonitoring`, then `MapContainer`). Production nginx already proxies `/ws` to the backend.
- [x] `buildWsUrl` now reads `VITE_API_BASE_URL`; `VITE_WS_URL` still overrides it. Checked in the browser: the socket goes to the configured backend.

### [x] A16. A student joining mid-session gets no current state (done 2026-10-05)
- **Where:** FE/hooks/useStompMonitoring.ts (`onConnect`), BE/features/school/session/controller/EarthPresentationWebSocketController.java (`handleSubscribe`)
- **Why:** the late-joiner state is served by `@SubscribeMapping("/classes/{id}/presentation")`, which only answers subscriptions to `/app/classes/{id}/presentation`. The client subscribes only to `/topic/classes/{id}/presentation`, so it never gets the cached state (or `NO_DATA_YET`). It sees nothing until the teacher's next sync. Not a security issue; the `/app` path is already authorized (A3).
- **Impact:** `useStompMonitoring` LOW (one caller: `MapContainer`).
- [x] On every (re)connect the hook also subscribes to `/app/classes/{id}/presentation` and shows its reply as the current state. It skips `NO_DATA_YET`, and skips the reply if a live `/topic` message already arrived on that connection (the live one is newer).
- **Test (isolated stack):** the teacher synced `EARLY_STATE` before any student joined. The enrolled student got `EARLY_STATE` right after CONNECTED, then the later `LIVE_AFTER_JOIN`.

### [x] A17. A rejected student reconnects every 3 seconds forever (done 2026-10-05)
- **Where:** FE/hooks/useStompMonitoring.ts (`reconnectDelay: 3000`, `onStompError`)
- **Why:** after `ERROR: Not allowed to subscribe to this class`, stompjs reconnects and is rejected again, indefinitely, for as long as the page is open.
- **Impact:** `useStompMonitoring` LOW. `refreshAccessToken` **CRITICAL**, but it was only exported (see the progress notes).
- [x] An ERROR frame now stops the client (`deactivate`), and the status stays `error` instead of going back to `idle`.
- [x] Exception: `Invalid token` (usually an expired access token) refreshes once through the shared `refreshAccessToken` and lets the client reconnect. `beforeConnect` waits for that refresh, so the reconnect sends the new token. If the refresh fails, the client stops.
- **Test (isolated stack):**
  - The outsider got one CONNECTED and one ERROR in 15 s (before: a new pair every 3 s).
  - A student with a tampered access token got `ERROR: Invalid token`, then one `POST /auth/refresh` (200), then CONNECTED, the cached state and the live sync.
  - When the refresh returned 401 (a stale cookie), there was one ERROR and no retries.

### [x] A18. Ending a class left a PAUSED session behind (done 2026-10-06)
- **Where:** BE/features/school/session/service/LiveSessionService.java (`endSession`)
- **Why:** `endSession` closed only ACTIVE sessions. A session is PAUSED when the teacher's socket drops, so a teacher who closed the tab and then ended the class from the dashboard left the row PAUSED. `GET /student/live-session` (live-class plan, `docs/plans/2026-10-06-gitnexus-plan-live-class-sessions.md`) kept reporting it, so students would wait on "Teacher reconnecting…" indefinitely. The next session's first sync also resumed it as a second ACTIVE session. Found during the live-class check: Class 8A had a stale PAUSED session.
- **Impact:** `endSession` LOW (one caller: `TeacherController.endSession`).
- [x] `endSession` ends ACTIVE and PAUSED sessions. New test `endSession_alsoEndsPausedSessions`.
- **Not fixed:** `startSession` does not close an ACTIVE or PAUSED session already open for the class, so starting twice leaves two open rows. `endSession` closes both.

### [~] A19. Parent activity endpoint cannot be checked with the seeded accounts (noted 2026-10-06)
- **Where:** BE/features/school/parent/service/ParentService.java (`verifyChildOwnership`)
- **Why:** parent ownership is checked against the child's `managedById` / `managedByType = PARENT`, not against `parent_student_links`. `student.demo` is linked to `parent@pawspath.com` but managed by the school, so every `/api/parent/children/{id}/...` call for it returns 403, including `/feedbacks` and `/activities`. Unchanged; confirm whether school-managed children should be visible to their linked parent.

## Already correct (no action)
- BCrypt passwords. `password` and `refreshToken` are `@JsonIgnore` on `User`.
- Self-registration as ADMIN/STUDENT is blocked (`AuthService.register`).
- `@EnableMethodSecurity`, plus class-level `@PreAuthorize` on the teacher, school-admin, parent, student-homework and admin-earth controllers.
- Ownership checks exist in TeacherService (`verifyClassOwnership`), LiveSessionService, SchoolAdminService (`verifySchoolOwnership`, `verifyClassBelongsToSchool`), ParentService (`verifyChildOwnership`), PlayLimitService (`requireLinked`), `CurrentUser.requireSelf*` (progress/discoveries) and `SubscriptionService.purchasePlan`.
- Manual XP grant is ADMIN-only.
- WS `handleSync` verifies the sender is the owning teacher.
- `.env` files are untracked; only `.env.example` is committed.

## Done criteria
- [~] All Phase 1 items done, with tests, and pushed to `origin/review/v1-authen`. Not merged into `main` yet (no PR).
- [x] `detect-changes --scope all` was run before each commit. None were partial or truncated, and every HIGH/CRITICAL result was traced to intended changes (see the progress notes).
- [x] `mvnw verify` (unit + integration) and the frontend `tsc` + build pass.
- [x] Manual check (2026-10-05; parent in the browser, the other roles in headless Chrome on the isolated stack):
  - [x] Log in as each role (PARENT, TEACHER, SCHOOL, STUDENT); confirm the session expires and refreshes. For SCHOOL (`/school`), TEACHER (`/teacher-dashboard`) and STUDENT (`/map`):
    - `pp_refresh` is httpOnly, Secure, SameSite=Strict, Path=/api/auth;
    - localStorage holds no refresh token and no `jwt_token`;
    - after the 60 s expiry and a reload, the calls got 401 (2, 6 and 30 of them), then exactly **one** `POST /auth/refresh` (200) rotated the cookie and every retry returned 2xx;
    - the page stayed on its route, with no page errors.
  - [x] Join a live class as an enrolled student; confirm a non-enrolled student is rejected. While a session ran for Class 8A:
    - `student.demo` (enrolled) connected and received the teacher's sync message;
    - a parent-created student outside the class got CONNECTED, then `ERROR: Not allowed to subscribe to this class`, and no sync message (see A17 for the reconnect loop).

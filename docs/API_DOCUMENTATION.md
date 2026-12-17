# API DOCUMENTATION: Old Panteka Digital

| Item | Value |
|---|---|
| Gate | **Gate 3: Technical Architecture. PENDING OWNER APPROVAL** |
| Author | Agent 4, Backend & Database Architect |
| Date | 17 December 2026 |
| Status | Design catalogue. No endpoints implemented. Paths and payloads may be refined at implementation with Agent 4 approval; any change to `/api/v1` after release follows the versioning policy (§3.7). |

---

## 1. API architecture

The platform exposes three kinds of HTTP interface:

| Interface | Base | Consumers | Auth | Format |
|---|---|---|---|---|
| **Web routes** (server-rendered) | `/` | Browsers (public site, `/dashboard`, `/helpdesk`) | Session cookie (`web` guard) + CSRF | HTML; form POST + redirect (PRG); Livewire requests |
| **Admin panel** | `/{ADMIN_PATH}` | Back-office staff | Session cookie (`admin` guard) + 2FA + CSRF | Filament (HTML/Livewire). **Not a public API.** |
| **JSON API v1** | `/api/v1` | Front-end enhancements (search autocomplete, filters, contact reveal), future mobile app, approved partners | Public (read), Sanctum cookie (same-origin) or Sanctum bearer token (mobile) | JSON |
| **Webhooks (inbound)** | `/webhooks/...` | SMS, WhatsApp, email providers | Provider signature / shared secret | JSON / form |

Principles
- Web, admin and API all call the **same Actions and Policies** (see `SYSTEM_ARCHITECTURE.md` §5), so validation and authorisation are identical across interfaces.
- The JSON API exposes only **C0 public data** anonymously. Personal data (C2/C3) requires authentication and policy checks; C3 data (documents) is never returned inline, only via short-lived signed URLs to authorised users.
- Admin operations are deliberately **not** in the JSON API at v1.

---

## 2. Web route catalogue (server-rendered)

Legend for Auth: **P** public · **G** guest only · **U** any signed-in user · **V** OTP-verified phone · role names as in `SYSTEM_ARCHITECTURE.md` §8 · **own** = ownership policy · **M** = Help Desk with active mandate.

### 2.1 Identity and account

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/register` | G | Choose pathway (icons) |
| POST | `/register` | G | Start registration (phone, name, role pathway); sends OTP |
| GET/POST | `/register/verify` | G | Enter OTP; creates account |
| GET | `/login` | G | Phone login (default) |
| POST | `/login/otp/request` | G | Send login OTP (SMS/WhatsApp/voice) |
| POST | `/login/otp/verify` | G | Verify OTP; optional "trust this device" |
| POST | `/login/password` | G | Phone or email + password (if user set one) |
| GET/POST | `/login/email` | G | Email + password (institutions, providers, partners, Help Desk) |
| GET/POST | `/two-factor-challenge` | G (pending 2FA) | TOTP for Help Desk agents and others with 2FA |
| GET/POST | `/forgot-password`, `/reset-password/{token}` | G | Email password reset |
| POST | `/logout` | U | End session |
| GET | `/dashboard` | U | Role-aware home |
| GET/PUT | `/dashboard/profile` | U | Basic profile, language |
| POST | `/dashboard/security/phone` | U (step-up OTP) | Change phone (OTP to new number + notice to old) |
| PUT | `/dashboard/security/password` | U | Set/change optional password |
| GET/DELETE | `/dashboard/security/devices`, `/dashboard/security/devices/{id}` | U | List / revoke trusted devices |
| GET | `/dashboard/privacy` | U | Consents, helpers (mandates), rights |
| POST | `/dashboard/privacy/consents/{purpose}` | U | Grant/withdraw a consent |
| DELETE | `/dashboard/privacy/mandates/{public_id}` | U | Revoke Help Desk mandate |
| POST | `/dashboard/privacy/export` | U (step-up) | Request data export (DSR access/portability) |
| POST | `/dashboard/privacy/delete-account` | U (step-up) | Request erasure |
| GET/PUT | `/dashboard/notifications`, `/dashboard/notifications/preferences` | U | Notifications and channel choices |
| POST | `/language/{locale}` | P | Switch EN/HA |

### 2.2 Help Desk (assisted registration)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/helpdesk` | help_desk_agent (2FA) | Queue, "people I helped", stats |
| GET/POST | `/helpdesk/register` | help_desk_agent | Step 1: artisan details (name, phone, trade, photo) |
| POST | `/helpdesk/register/{draft}/consent-otp` | help_desk_agent | Send consent OTP to the artisan's phone |
| POST | `/helpdesk/register/{draft}/confirm` | help_desk_agent | Submit OTP or paper-consent evidence + consent choices → creates user, consents, mandate |
| GET | `/helpdesk/artisans/{public_id}` | M | Artisan overview |
| GET/PUT | `/helpdesk/artisans/{public_id}/profile` | M (`profile`) | Edit profile on behalf |
| GET/POST/PUT | `/helpdesk/artisans/{public_id}/listings[/{id}]` | M (`listings`) | Photo-first listing on behalf |
| GET/POST | `/helpdesk/artisans/{public_id}/enquiries[/{id}/reply]` | M (`enquiries_read` / `enquiries_reply`) | Read/reply on behalf |
| POST | `/helpdesk/artisans/{public_id}/verification` | M (`verification_upload`) | Upload verification documents (agent cannot view after upload) |
| GET | `/helpdesk/artisans/{public_id}/poster.pdf` | M | Print shop poster with QR |

### 2.3 Directory

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/directory` | P | Search/browse artisans & businesses |
| GET | `/directory/sections/{slug}`, `/directory/trades/{slug}` | P | By trade section / trade |
| GET | `/directory/artisans/{slug}` | P | Artisan profile (published + public only) |
| GET | `/directory/businesses/{slug}` | P | Business profile |
| GET/PUT | `/dashboard/artisan` | artisan (own) | Manage artisan profile, contact buttons |
| GET/POST | `/dashboard/businesses` | business_owner | List / create business |
| GET/PUT | `/dashboard/businesses/{public_id}` | own (owner/manager) | Edit business |
| POST | `/dashboard/businesses/{public_id}/claim` | V | Claim a pre-listed business (starts verification) |
| GET/POST/DELETE | `/dashboard/businesses/{public_id}/members[/{id}]` | own (owner) | Manage team |
| GET/POST | `/dashboard/verification` | own | Start/track verification; upload documents |
| POST | `/dashboard/verification/{public_id}/submit` | own | Submit for review |
| GET | `/dashboard/share` | artisan/business (own) | Share link, QR, poster |

### 2.4 Marketplace

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/marketplace` | P | Browse/filter products & services |
| GET | `/marketplace/category/{slug}` | P | Category listing |
| GET | `/marketplace/products/{slug}`, `/marketplace/services/{slug}` | P | Detail with contact bar |
| GET/POST | `/marketplace/products/{slug}/enquire`, `/marketplace/services/{slug}/enquire` | V | Send enquiry |
| GET | `/dashboard/listings` | artisan/business (own) | My listings |
| GET/POST | `/dashboard/listings/new` | artisan/business | Photo-first wizard (steps saved as draft) |
| GET/PUT/DELETE | `/dashboard/listings/{public_id}` | own | Edit / archive |
| POST | `/dashboard/listings/{public_id}/publish`, `/hide` | own | Status changes |
| GET | `/dashboard/enquiries` | U | Sent and received |
| GET/POST | `/dashboard/enquiries/{public_id}`, `/dashboard/enquiries/{public_id}/messages` | participant | Thread, reply |
| POST | `/dashboard/enquiries/{public_id}/close`, `/spam` | participant | Close / mark spam |
| POST | `/report` | P (rate-limited) / U | Report content (reportable type + id + reason) |

### 2.5 Skills Hub

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/skills` | P | Skills Hub landing |
| GET | `/skills/apprenticeships`, `/skills/apprenticeships/{slug}` | P | Opportunities |
| GET/POST | `/skills/apprenticeships/{slug}/apply` | V | Apply (minor → guardian OTP step) |
| POST | `/skills/apprenticeships/applications/{public_id}/guardian-confirm` | P + OTP | Guardian confirms consent |
| GET/POST/PUT | `/dashboard/apprenticeships/opportunities[/{public_id}]` | verified artisan/business (own) | Manage opportunities |
| GET | `/dashboard/apprenticeships/opportunities/{public_id}/applicants` | own host | Applicants |
| POST | `/dashboard/apprenticeships/applications/{public_id}/transition` | host or applicant (per state machine) | `shortlist`, `schedule_interview`, `offer`, `reject`, `accept`, `decline`, `withdraw` |
| GET/POST | `/dashboard/apprenticeships/placements/{public_id}[/logs]` | host, apprentice | Placement and progress logs |
| GET | `/skills/training`, `/skills/training/{slug}` | P | Training opportunities (+ disclaimer) |
| POST | `/skills/training/{slug}/register` | V | Register interest |
| GET/POST/PUT | `/dashboard/training/programmes[/{public_id}]` | verified training_provider (own) | Manage programmes |
| GET | `/skills/innovation`, `/skills/innovation/{slug}`, `/skills/innovation/showcase` | P | Calls and showcase |
| GET/POST | `/skills/innovation/{slug}/submit`, `/skills/innovation/showcase/submit` | V | Submit entry |
| GET/POST/PUT | `/dashboard/innovation/calls[/{public_id}]` | verified development_partner | Manage calls (pre-moderated) |

### 2.6 SIWES

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/skills/siwes`, `/skills/siwes/{slug}`, `/skills/siwes/institutions` | P | Opportunities, how it works, participating institutions |
| GET/POST/PUT | `/dashboard/siwes/student-profile` | siwes_student | Student profile (institution, matric) |
| GET/POST | `/skills/siwes/{slug}/apply` | siwes_student (profile complete) | Apply |
| POST | `/dashboard/siwes/applications/{public_id}/transition` | per state machine | `submit`, `withdraw`, `accept`, `decline` (student); `offer`, `reject` (host); `endorse`, `not_endorse`, `cancel` (coordinator) |
| GET/POST/PUT | `/dashboard/siwes/opportunities[/{public_id}]` | verified host (own) | Manage slots |
| GET | `/dashboard/institution/students` | institution_coordinator (scoped) | Own institution's students |
| POST | `/dashboard/institution/students/{public_id}/confirm` | coordinator (scoped) | Confirm student identity |
| GET | `/dashboard/institution/applications`, `/placements`, `/reports` | coordinator (scoped) | Endorsements, placements, reports |
| POST | `/dashboard/siwes/placements/{public_id}/attendance`, `/complete`, `/terminate` | host | Placement lifecycle |
| GET/POST | `/dashboard/siwes/placements/{public_id}/logbook[/{week}]` | student (write), host supervisor (sign-off), coordinator (read) | Supplementary logbook (flag) |

### 2.7 Content and utility

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/`, `/about`, `/history`, `/history/timeline`, `/history/trades`, `/history/sources` | P | Content pages |
| GET | `/news`, `/news/{slug}`, `/events`, `/events/{slug}` | P | News and events |
| GET | `/leadership`, `/leadership/{slug}`, `/leadership/governance` | P | Leadership (consented profiles only) |
| GET/POST | `/contact` | P (Turnstile, rate-limited) | Contact form |
| GET | `/privacy`, `/terms`, `/cookies`, `/disclaimer`, `/accessibility` | P | Legal pages |
| GET | `/search` | P | Search results page |
| GET | `/p/{code}` | P | Short link → 301 canonical |
| GET | `/p/{code}/qr.png`, `/p/{code}/qr.svg` | P | QR image |
| GET | `/p/{code}/poster.pdf` | own / M | Printable poster |
| GET | `/og/{type}/{public_id}.png` | P | Open Graph image |
| GET | `/sitemap.xml`, `/sitemaps/{type}.xml`, `/robots.txt`, `/manifest.webmanifest`, `/offline` | P | Discoverability / PWA |
| GET | `/media/private/{uuid}` | policy-checked | Audit + redirect to 5-minute signed URL |

---

## 3. JSON API v1 conventions

### 3.1 Base and format
- Base URL: `https://{domain}/api/v1`. HTTPS only (HSTS).
- Request/response: `application/json; charset=utf-8`. Dates ISO 8601 UTC (`2026-12-17T10:00:00Z`). Money as `{ "amount_kobo": 1500000, "currency": "NGN", "formatted": "₦15,000" }`; `null` amount when price is on request with `"price_type": "on_request"`.
- Locale: `Accept-Language: ha` or `?lang=ha`; translatable fields returned in the resolved locale plus `"locale"` and `"fallback_used": true|false`. `?include_translations=1` returns `{ "en": ..., "ha": ... }` objects (for editors/mobile).
- IDs: `public_id` (ULID) or `slug`; internal numeric IDs are never exposed.

### 3.2 Response envelope

```json
{
  "data": { "...": "..." },
  "meta": { "request_id": "01J...", "locale": "en" },
  "links": { "self": "/api/v1/products/alternator-12v-01J..." }
}
```

Collections:

```json
{
  "data": [ { "...": "..." } ],
  "meta": { "per_page": 20, "next_cursor": "eyJpZCI6...", "prev_cursor": null, "total": null },
  "links": { "next": "/api/v1/products?cursor=eyJpZCI6...", "prev": null }
}
```

### 3.3 Pagination, filtering, sorting
- **Cursor pagination** by default (`?cursor=`, `?per_page=` default 20, max 50); stable on changing data and cheap on Postgres. Page-number pagination (`?page=`) only where totals are needed (admin-style lists in dashboard), max 50.
- Filtering: `?filter[category]=alternators&filter[trade_section]=auto-electrical&filter[verified]=1&filter[has_whatsapp]=1`.
- Sorting: `?sort=-published_at` (prefix `-` for descending); allowed fields documented per endpoint.
- Sparse fields / includes: `?include=business,images` from an allowlist only.

### 3.4 Errors
Problem-details style (RFC 9457) with a stable machine `code` and translated `title`/`detail`:

```json
{
  "type": "https://{domain}/docs/errors/validation",
  "title": "Some information is missing",
  "status": 422,
  "code": "validation_failed",
  "detail": "Please check the highlighted fields.",
  "errors": { "phone": ["Enter a valid Nigerian phone number."] },
  "request_id": "01J..."
}
```

| Status | `code` examples | When |
|---|---|---|
| 400 | `bad_request` | Malformed JSON / parameters |
| 401 | `unauthenticated` | Missing/expired session or token |
| 403 | `forbidden`, `verification_required`, `mandate_required` | Policy denies |
| 404 | `not_found` | Also returned instead of 403 for private resources (avoid disclosure) |
| 409 | `invalid_transition`, `duplicate` | State-machine violation, duplicate application |
| 410 | `gone` | Deleted / unpublished resource with known slug |
| 419 | `csrf_mismatch` | Web/cookie mode only |
| 422 | `validation_failed`, `otp_invalid`, `otp_expired` | Validation |
| 429 | `rate_limited`, `otp_budget_exhausted` | With `Retry-After` header |
| 500/503 | `server_error`, `maintenance` | No stack traces or internals in production |

OTP endpoints always return the same generic success message whether or not a number is registered (no account enumeration).

### 3.5 Authentication modes
| Mode | Use | Details |
|---|---|---|
| Anonymous | Public read endpoints | Rate-limited per IP |
| Sanctum **cookie** (stateful) | Same-origin JS calls from the website (autocomplete, contact reveal, Livewire helpers) | Requires `X-XSRF-TOKEN` header (CSRF), `SANCTUM_STATEFUL_DOMAINS` set to own domain only |
| Sanctum **bearer token** | Future mobile app | Obtained via OTP login (`/auth/otp/verify` with `device_name`); abilities scoped (e.g. `profile:write`, `listings:write`, `enquiries:read`); expiry 30 days rolling, revocable from `/dashboard/security/devices` |
| Partner API keys | Future, owner approval needed | Read-only aggregate endpoints; not in v1 |

### 3.6 Rate limits (initial values; settings-driven)

| Limiter | Key | Limit |
|---|---|---|
| `api-public` | IP | 120 req/min |
| `api-auth` | user | 300 req/min |
| `search-suggest` | IP | 60 req/min |
| `otp-send` | phone number | 3 per 15 min; 5 per 24 h |
| `otp-send-ip` | IP | 10 per hour |
| `otp-global` | platform | Daily SMS/WhatsApp budget cap (₦, owner-set); circuit breaker → voice/email only or "try later" |
| `otp-verify` | OTP record | 5 attempts, then invalidated |
| `login-password` | phone/email + IP | 5 per min; progressive delay |
| `register` | IP | 5 per hour |
| `enquiry-create` | user | 10 per day; 3 per seller per day |
| `enquiry-message` | user | 60 per hour |
| `contact-reveal` | IP + session | 20 per hour; Turnstile after 5 |
| `report` | IP / user | 10 per day |
| `helpdesk-register` | agent | 60 per day |
| `upload` | user | 60 files per hour |

Responses include `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `Retry-After` on 429.

### 3.7 Versioning
- Path versioning: `/api/v1`. Additive changes (new fields/endpoints) do not bump the version. Breaking changes → `/api/v2`, with v1 supported for at least 6 months after v2 release; deprecations announced via `Deprecation` and `Sunset` headers.
- Clients must ignore unknown fields.

### 3.8 Other conventions
- **CSRF**: all state-changing web routes and cookie-mode API calls require a CSRF token (Laravel `VerifyCsrfToken`); bearer-token API calls are exempt (no ambient credentials).
- **CORS**: API allows only the platform's own origins at v1 (no wildcard).
- **Idempotency**: `POST` endpoints that create enquiries, applications, submissions and listings accept `Idempotency-Key` header (stored 24 h) to avoid duplicates on flaky mobile connections.
- **Caching**: public GET responses send `ETag` and `Cache-Control: public, max-age=60` (or more per resource); authenticated responses `private, no-store`.
- **Uploads**: `multipart/form-data`, one file per request, returns a `media` object with `scan_status: "pending"`; attach to records by `media.uuid`.
- **Request IDs**: every response carries `X-Request-Id`; logged for support.
- **Security headers**: as listed in `SECURITY_DOCUMENTATION.md` §6.

---

## 4. JSON API v1 endpoint catalogue

Auth legend as §2. All list endpoints support §3.3 conventions.

### 4.1 Meta and taxonomy

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/health` | P | Liveness (no internals) |
| GET | `/api/v1/config` | P | Public settings: locales, feature flags safe for clients, OTP channels available |
| GET | `/api/v1/trade-sections` | P | Trade sections (translated, icons) |
| GET | `/api/v1/categories?type=product` | P | Category tree |
| GET | `/api/v1/translations/{locale}` | P | UI strings bundle for mobile (cached) |

### 4.2 Auth (mobile / token mode; web uses §2.1)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/otp/request` | G | `{ phone, purpose: login|register, channel }` → generic 202 |
| POST | `/api/v1/auth/otp/verify` | G | `{ phone, code, device_name, name? , role_pathway? }` → token + user |
| POST | `/api/v1/auth/login` | G | Email/phone + password → token (if password set) |
| POST | `/api/v1/auth/logout` | U | Revoke current token |
| GET | `/api/v1/me` | U | Current user, roles, locale, verification state |
| PATCH | `/api/v1/me` | U | Update name, locale, OTP channel |
| GET/PATCH | `/api/v1/me/notification-preferences` | U | Channel preferences |
| GET | `/api/v1/me/consents` | U | Consent state |
| POST | `/api/v1/me/consents` | U | Grant/withdraw `{ purpose, granted }` |

### 4.3 Search

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/search?q=&type=&filter[...]` | P | Cross-module search over `search_documents` |
| GET | `/api/v1/search/suggest?q=` | P | Autocomplete (min 2 chars), EN/HA |

### 4.4 Directory

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/artisans` | P | Published public artisan profiles |
| GET | `/api/v1/artisans/{slug}` | P | Profile (no phone number in payload; see contact reveal) |
| GET | `/api/v1/businesses`, `/api/v1/businesses/{slug}` | P | Businesses |
| GET/PATCH | `/api/v1/me/artisan-profile` | artisan | Own profile |
| GET/POST | `/api/v1/me/businesses` | business_owner | Own businesses |
| PATCH | `/api/v1/me/businesses/{public_id}` | own | Update |
| GET | `/api/v1/me/share/{type}/{public_id}` | own | Share link, QR URLs |
| POST | `/api/v1/me/verification-requests` | own | Create request `{ subject_type, subject_public_id, level }` |
| POST | `/api/v1/me/verification-requests/{public_id}/documents` | own | Upload document (multipart; private) |
| POST | `/api/v1/me/verification-requests/{public_id}/submit` | own | Submit |
| GET | `/api/v1/me/verification-requests` | own | Status list |

### 4.5 Marketplace

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/products`, `/api/v1/products/{slug}` | P | Published products |
| GET | `/api/v1/services`, `/api/v1/services/{slug}` | P | Published services |
| POST | `/api/v1/contact-reveal` | P (rate-limited, Turnstile on abuse) | `{ share_code, channel: call|whatsapp }` → `{ href }` and increments click counter |
| GET/POST | `/api/v1/me/listings` | artisan/business | List / create (photo-first: `{ category_id, media_uuids[], title?, price_type?, price_kobo? }`) |
| GET/PATCH/DELETE | `/api/v1/me/listings/{public_id}` | own | Read / update / archive |
| POST | `/api/v1/me/listings/{public_id}/publish` | own | Publish (→ pending_review or published) |
| POST | `/api/v1/media` | U | Upload image (multipart) → `{ uuid, scan_status }` |
| GET | `/api/v1/me/enquiries?box=sent|received` | U | Enquiries |
| POST | `/api/v1/enquiries` | V | `{ enquirable_type, enquirable_public_id, message, preferred_contact, share_contact_with_seller }` |
| GET | `/api/v1/enquiries/{public_id}` | participant | Thread |
| POST | `/api/v1/enquiries/{public_id}/messages` | participant | Reply |
| POST | `/api/v1/enquiries/{public_id}/transition` | participant | `close`, `reopen`, `mark_spam` |
| POST | `/api/v1/reports` | P/U | Report content |

### 4.6 Skills, SIWES, training, innovation

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/apprenticeships`, `/api/v1/apprenticeships/{slug}` | P | Open opportunities |
| POST | `/api/v1/apprenticeships/{slug}/applications` | V | Apply |
| GET | `/api/v1/me/apprenticeship-applications` | U | Own applications |
| POST | `/api/v1/apprenticeship-applications/{public_id}/transition` | per state machine | Transition |
| GET | `/api/v1/siwes/opportunities`, `/api/v1/siwes/opportunities/{slug}` | P | SIWES slots |
| GET | `/api/v1/siwes/institutions` | P | Participating institutions |
| POST | `/api/v1/siwes/opportunities/{slug}/applications` | siwes_student | Apply |
| GET | `/api/v1/me/siwes-applications` | siwes_student | Own applications |
| POST | `/api/v1/siwes-applications/{public_id}/transition` | per state machine | Transition |
| GET | `/api/v1/institution/applications`, `/api/v1/institution/placements` | institution_coordinator (scoped) | Scoped lists |
| GET | `/api/v1/training`, `/api/v1/training/{slug}` | P | Programmes (always includes `certifying_body` block and `platform_disclaimer`) |
| POST | `/api/v1/training/{slug}/registrations` | V | Register interest |
| GET | `/api/v1/innovation`, `/api/v1/innovation/{slug}`, `/api/v1/innovation/showcase` | P | Calls and showcase |
| POST | `/api/v1/innovation/{slug}/submissions` | V | Submit |

Training response excerpt (illustrative shape only):

```json
{
  "data": {
    "title": "…",
    "outcome_type": "certificate_by_certifying_body",
    "certifying_body": { "name": "…", "type": "awarding_body", "verified": false },
    "platform_disclaimer": "Old Panteka Digital lists training opportunities. It does not award qualifications or certificates. Any certificate is issued by the certifying body named above."
  }
}
```

### 4.7 Content

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/news`, `/api/v1/news/{slug}` | P | Published news |
| GET | `/api/v1/events`, `/api/v1/events/{slug}` | P | Events (`?filter[upcoming]=1`) |
| GET | `/api/v1/history/timeline` | P | Timeline with `evidence_label` and `sources[]` per event |
| GET | `/api/v1/leadership` | P | Consented, published profiles only |
| GET | `/api/v1/pages/{slug}` | P | CMS page |
| GET | `/api/v1/announcements` | P/U | Active announcements for the caller's audience |

### 4.8 Notifications

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/me/notifications` | U | In-app notifications (`?filter[unread]=1`) |
| POST | `/api/v1/me/notifications/{id}/read`, `/api/v1/me/notifications/read-all` | U | Mark read |

### 4.9 Privacy (data subject rights)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/v1/me/data-export` | U (step-up OTP) | Request export → DSR record; download link sent when ready |
| POST | `/api/v1/me/erasure-request` | U (step-up OTP) | Request account deletion |
| GET | `/api/v1/me/mandates` | U | Help Desk mandates on my account |
| DELETE | `/api/v1/me/mandates/{public_id}` | U | Revoke mandate |

---

## 5. Inbound webhooks

| Method | Path | Verification | Purpose |
|---|---|---|---|
| POST | `/webhooks/sms/{provider}` | Provider signature or secret token in header + IP allowlist where offered | Delivery reports → `notification_deliveries` |
| GET/POST | `/webhooks/whatsapp` | Meta verify token (GET challenge) + `X-Hub-Signature-256` HMAC (POST) | Delivery status; inbound messages are **not** processed at MVP except "STOP"-style opt-outs |
| POST | `/webhooks/email/{provider}` | Provider signature | Bounces/complaints → suppress email channel |

Webhook handlers are idempotent (dedupe by provider event ID), respond 2xx quickly and process in queued jobs; they are exempt from CSRF but not from signature checks.

---

## 6. Admin operations (not part of the public API)

Back-office operations run inside the Filament admin panel and call the same Actions. Listed here for completeness and for Agent 8's test planning:

| Area | Operations |
|---|---|
| Verification | Assign, request info, approve, reject, revoke; view documents (audited) |
| Help Desk oversight | Review paper-consent registrations; suspend agent; revoke mandates |
| Moderation | Approve/reject/hide listings; resolve reports; suspend users |
| Skills / SIWES | Approve opportunities/programmes; verify accreditation evidence; verify institutions and coordinators |
| Content | CRUD pages, homepage blocks, history entries, timeline events, sources, news, events, leadership (consent-gated), announcements, translations |
| Users & roles | Grant/revoke roles (reason required; super_admin only for back-office roles) |
| Privacy | DSR workflow, retention dry-run and execution, breach register |
| Reports | Aggregate exports (small-number suppression) |
| Settings | Feature flags, limits, budgets, privacy contacts |

---

## 7. Open items

| Ref | Item |
|---|---|
| D-02 | WhatsApp OTP channel availability in `/auth/otp/request` depends on owner approval and Meta account |
| D-06 | No payment endpoints at v1 |
| D-16 | Voice-note uploads would extend `/api/v1/media` with audio types |
| D-18 | `?currency=USD` display parameter reserved for future multi-currency display |
| — | Partner API (aggregate statistics) requires owner approval and a separate data-sharing agreement |

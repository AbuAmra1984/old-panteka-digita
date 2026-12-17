# SECURITY DOCUMENTATION: Old Panteka Digital

| Item | Value |
|---|---|
| Gate | **Gate 3: Technical Architecture. PENDING OWNER APPROVAL** (draft) |
| Author | Agent 4, Backend & Database Architect. Independent review: Agent 8, Security & QA (pending) |
| Date | 17 December 2026 |
| Status | Design-level security plan. Not legal advice: the NDPA section references are a planning aid and must be confirmed by Nigerian data-protection counsel / the appointed DPO. |

---

## Contents
1. Scope and security principles
2. Assets and data
3. Threat model (STRIDE-lite)
4. Authentication and authorisation
5. OTP abuse controls
6. Admin hardening and web security headers
7. Upload security
8. Assisted registration (Help Desk) safeguards
9. NDPA 2023 compliance checklist
10. Audit logging policy
11. Secrets management
12. Encryption and backups
13. OWASP Top 10 mapping
14. Incident response outline
15. Security testing and review
16. Open decisions

---

## 1. Scope and security principles

Scope: the public website, `/dashboard`, `/helpdesk`, the admin panel, the JSON API, webhooks, background workers, database, object storage, backups and third-party integrations described in `SYSTEM_ARCHITECTURE.md`.

Principles
1. **Server-side truth.** Authentication, authorisation and validation happen on the server. No `localStorage` for auth or persistence.
2. **Least privilege.** Fine-grained permissions, ownership policies, scoped institution access, mandate-scoped Help Desk access, separate admin guard.
3. **Data minimisation.** Collect only what each workflow needs; most fields optional; no NIN at MVP; sensitive NDPA categories not collected.
4. **Defence in depth.** Cloudflare WAF → Nginx → framework middleware → policies → DB constraints.
5. **Attributable actions.** Every privileged or on-behalf action is audit-logged with actor and `on_behalf_of`.
6. **Secure by default.** Contact buttons, public profiles, marketing messages and reviews are **off** until opted in.
7. **Fail safe.** Uploads hidden until scanned; unknown state transitions rejected; private files never public.

---

## 2. Assets and data

| Asset | Classification | Primary threats |
|---|---|---|
| Admin accounts and sessions | Critical | Phishing, credential stuffing, session theft |
| Help Desk agent accounts | High | Misuse of mandates, impersonation of artisans |
| User accounts (phone-OTP) | High | SIM swap, OTP interception, social engineering |
| Verification documents (private bucket) | C3 | Exfiltration, insider browsing |
| Minors' and guardian data | C3 | Exposure, grooming risk via contact features |
| Consent evidence | C3 | Tampering, loss (undermines lawful basis) |
| Enquiry messages, applications, student data | C2 | Leakage via IDOR, over-broad staff access |
| Public listings and profiles | C0 | Fake profiles, scams, defacement, scraping of phone numbers |
| History and leadership content | C0 (integrity-critical) | Unauthorised edits, fabricated claims |
| SMS/WhatsApp budget | Financial | SMS pumping / toll fraud |
| Audit log | Integrity-critical | Tampering to hide misuse |
| Backups | C3 aggregate | Theft, unencrypted copies |
| Secrets (`APP_KEY`, provider keys) | Critical | Leakage via repo, logs, error pages |

---

## 3. Threat model (STRIDE-lite)

| Component | **S**poofing | **T**ampering | **R**epudiation | **I**nformation disclosure | **D**enial of service | **E**levation of privilege |
|---|---|---|---|---|---|---|
| Phone-OTP login | SIM swap; OTP phishing ("give me your code") → OTP message warns "never share this code"; step-up OTP + notice on phone change; Help Desk recovery has cooling-off | Code guessing → 6 digits, 5 attempts, 10-min TTL | Login events audited with device + IP | Account enumeration → generic responses | SMS flooding of a victim number → per-number limits | — |
| Admin panel | Phishing / stuffing → email+password+TOTP, optional Cloudflare Access | CSRF → tokens, SameSite | All admin actions audited | Over-broad staff access → permission matrix, R\* aggregates | Brute force → rate limits, WAF | Role self-grant → only super_admin grants, logged, reason required |
| Help Desk | Agent impersonates artisan → OTP consent to artisan's phone; mandates | Agent edits beyond scope → mandate scopes enforced in policies | `assisted_by` + `on_behalf_of` audit | Agent sees enquiries/documents → excluded from default scope; documents write-only | Mass registrations → per-agent limits | Agent verifies own registrations → forbidden (separation of duties) |
| Marketplace / Directory | Fake artisans/scams → verification badges, reports, moderation, pre-moderation of unverified sellers | Listing defacement → ownership policies | Moderation decisions audited | Phone scraping → contact reveal endpoint, rate limits, Turnstile, opt-in | Listing spam → limits, moderation | IDOR on listings → ULIDs + policies |
| Enquiries | Fake buyers → OTP-verified senders | Message edits → messages immutable | Thread history | Message leakage → participant-only policy; staff only on report | Enquiry spam → per-user/per-seller limits, spam scoring | — |
| Skills / SIWES | Fake institutions or coordinators → verification of institution + coordinator | Status forging → state machine, role checks per transition | `status_transitions` history | Student data visible to other institutions → scoped policies; minors never public | — | Coordinator sees other institutions → scope tests (Agent 8) |
| Uploads | Malicious file disguised as image | Polyglot files → re-encode, MIME sniffing | Uploader recorded | Documents in public bucket → separate private bucket, signed URLs | Huge uploads → size limits, Nginx `client_max_body_size` | Stored XSS via SVG/HTML → disallowed types, `nosniff`, attachment disposition |
| Content (history, leadership) | Fake editor → admin 2FA | Fabricated claims → evidence labels, sources required, leadership sign-off state | Content versions in audit log | Unconsented leadership data → DB constraint on publish | — | Editor publishes without approval → `approved` state required for history/leadership |
| API | Token theft → short expiry, revocation, abilities | Mass assignment → explicit validated fields | Request IDs | Over-exposure → resources whitelist fields, no C2 anonymous | Abuse → rate limits, WAF | Ability bypass → policy + ability checks |
| Webhooks | Forged delivery reports → signature verification | Replay → event-ID dedupe | Logged | — | Flood → rate limit, WAF | — |
| Infrastructure | Server login → SSH keys only, no root login, MFA on provider console | Config drift → infra as code in `deploy/` | Provider audit logs | Open DB/Redis ports → firewall, bind to localhost/private network | DDoS → Cloudflare | Vulnerable packages → `composer audit`, OS auto-updates |

---

## 4. Authentication and authorisation

### 4.1 Authentication controls

| Control | Public users | Institutions / providers / partners | Help Desk agents | Back office |
|---|---|---|---|---|
| Primary factor | Phone OTP (SMS/WhatsApp/voice) | Email + password | Email (or phone) + password | Email + password |
| Second factor | Trusted device cookie (possession); step-up OTP for sensitive actions | Optional TOTP | **Mandatory TOTP** | **Mandatory TOTP**; WebAuthn optional |
| Password storage | Argon2id (optional password) | Argon2id | Argon2id | Argon2id |
| Password rules | ≥ 8 chars, breached-password check, no forced composition/rotation | Same | ≥ 12 chars | ≥ 12 chars |
| Session | Redis, `HttpOnly`/`Secure`/`SameSite=Lax`, regenerate on login; trusted device 90 days | 30-day remember-me | 12 h max, 60 min idle | `admin` guard, 30 min idle, 8 h absolute, no remember-me |
| Throttling | §5 | 5/min per email+IP, progressive | Same | Same + alert after 10 failures/hour |
| Notifications | New device login notice (SMS/WhatsApp) | Email notice | Email notice | Email notice + admin security channel |

Additional rules
- Session ID regenerated on login, logout, role change and 2FA confirmation.
- Concurrent admin sessions limited (1 per admin by default).
- Phone number change requires OTP to the **new** number, step-up on the old session, and notice to the **old** number; a 24-hour cooling-off before the old number stops receiving security notices.
- Account recovery for lost phones via Help Desk requires identity check (ID document viewed in person, not stored, plus answers on profile data), a second staff approval, and notice to the old number.

### 4.2 Authorisation controls
- Permissions per `SYSTEM_ARCHITECTURE.md` §8; every controller/Livewire/API/Filament action calls a policy.
- **IDOR prevention**: ULIDs/slugs in URLs, policy checks on every load, 404 (not 403) for private resources.
- **Scope checks** for institution coordinators and Help Desk mandates implemented as query scopes **and** policies; Agent 8 writes negative tests for cross-scope access.
- **Mass assignment**: models use explicit `$fillable`; Form Requests return only validated fields.
- **Separation of duties**: verification officers cannot decide requests they submitted/assisted; Help Desk cannot verify; content editors cannot approve history/leadership publication (leadership sign-off state).

---

## 5. OTP abuse controls

Phone-OTP-first login makes OTP the most targeted and most expensive feature. Controls:

| Threat | Control |
|---|---|
| SMS pumping / international revenue-share fraud | Only Nigerian mobile numbers (+234, valid mobile ranges via libphonenumber) at launch; international numbers require email login; provider-side geo-permissions limited to Nigeria |
| Bot-driven sends | Cloudflare Turnstile before every OTP send (invisible mode; challenge on risk); WAF bot rules |
| Per-number flooding | 3 sends / 15 min; 5 / 24 h; 60 s resend cooldown |
| Per-IP flooding | 10 sends / hour per IP; carrier-grade NAT considered (limits per IP generous but combined with Turnstile) |
| Budget exhaustion | Global daily and monthly spend caps (`SMS_DAILY_BUDGET_NGN`, `SMS_MONTHLY_BUDGET_NGN`); alert at 50 %, 80 %; circuit breaker at 100 % (WhatsApp/voice/email fallback or "try later"); anomaly alert if hourly sends > 3× trailing average |
| Code guessing | 6-digit codes, 5 attempts, 10-min expiry, single use, invalidate previous code on resend, constant-time comparison, hashed at rest |
| Account enumeration | Identical responses and timing for registered/unregistered numbers |
| OTP phishing / social engineering | Message text (EN/HA): "Your Old Panteka code is 123456. Never share it. Our staff will never ask for it." For Help Desk consent OTP the text explicitly names the purpose and the agent |
| SIM swap | Step-up + notices on phone change; new-device login notice; high-risk actions (account deletion, mandate grant) need OTP + cooling-off for new SIM (where provider supports SIM-swap check: future option) |
| Replay / interception | Short TTL; codes bound to purpose and destination; WhatsApp authentication templates with copy-code button |
| Delivery failure (DND, network) | Transactional DND-compliant route; voice fallback; WhatsApp option; delivery reports monitored |
| Cost monitoring | `notification_deliveries.cost_estimate_kobo` aggregated on admin dashboard |

---

## 6. Admin hardening and web security headers

### 6.1 Admin panel
- Separate Filament panel at configurable `ADMIN_PATH`; not linked from public pages; `noindex`; obscure path is defence in depth only.
- Separate `admin` guard and cookie name; email + password + **mandatory TOTP** enrolled at first login; 10 single-use recovery codes (hashed).
- Optional (recommended) **Cloudflare Access** or IP allowlist (`ADMIN_IP_ALLOWLIST`) in front of the admin path (D-13).
- Re-authentication (password + TOTP) for: granting roles, viewing verification documents in bulk, exporting reports with personal data, changing settings, executing retention purges.
- Super Admin: maximum 2 named accounts + 1 break-glass account whose credentials are sealed (owner-held), use triggers alert.
- Back-office role grants require a reason and are visible in the audit log; quarterly access review by the owner/DPO.
- Bulk actions limited (e.g. max 100 records) and audited.
- Admin login alerts: new device/IP email; 10 failures in an hour → alert.
- Staff offboarding checklist: disable account, revoke sessions/tokens, rotate shared secrets they knew.

### 6.2 HTTP security headers (all responses)

| Header | Value (initial) |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (add `preload` after stabilisation, owner decision) |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data: https://{media-cdn}; script-src 'self' 'nonce-…' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self'; style-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` (tuned for Livewire/Alpine and map tiles at implementation) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(self), geolocation=(), microphone=()` (camera for photo capture; microphone only if voice notes approved) |
| `X-Frame-Options` | `DENY` (legacy; CSP `frame-ancestors` is primary) |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| Cookies | `Secure`, `HttpOnly`, `SameSite=Lax` (admin `Strict`) |

Production: `APP_DEBUG=false`, generic error pages, no stack traces, server tokens off.

---

## 7. Upload security

| Control | Detail |
|---|---|
| Allowlist | Images: JPEG, PNG, WebP (HEIC converted if supported). Documents: PDF, JPEG, PNG. Everything else rejected. **No SVG, HTML, XML, Office, archives, executables.** |
| Content checks | Extension + MIME sniffed from bytes (`finfo`) must agree; images must decode; PDFs checked for JavaScript/embedded files (reject or flag) |
| Size | Images ≤ 8 MB; documents ≤ 10 MB; Nginx and PHP limits aligned; per-user hourly upload limit |
| Re-encoding | All images re-encoded server-side; EXIF (incl. GPS) stripped |
| Malware scan | ClamAV via daemon socket in a queued job; `scan_status` gate; infected files quarantined (moved to quarantine prefix, not served), uploader and moderator notified; signature updates daily (`freshclam`) |
| Storage | Random UUID names; public vs private buckets; private bucket blocks all public access at bucket-policy level; no execution possible (object storage, not web root) |
| Serving | Public via CDN with `nosniff`; private only via audited controller → 5-minute signed URL, `Content-Disposition: attachment` |
| Duplicate / abuse | SHA-256 stored; known-bad hashes blocked |
| Rights | Licence/credit fields; "illustrative" captions; no photos of other markets presented as Old Panteka (content policy enforced by editors) |

---

## 8. Assisted registration (Help Desk) safeguards

| Risk | Safeguard |
|---|---|
| Registering someone without consent | OTP to artisan's own phone (preferred) or paper consent + witness (flagged for Verification Officer review before publishing) |
| Consent not informed | Plain-language consent script in EN/HA, read aloud; artisan chooses each consent separately (public profile, show phone, show WhatsApp, photo publication) |
| Agent overreach | Mandate scopes; enquiry bodies excluded by default; cannot change phone number; cannot view documents after upload; cannot verify |
| Covert changes | Artisan notified on publish and material changes; `/dashboard/privacy` shows helpers and allows revocation |
| Accountability | `assisted_by_user_id` on records; audit entries with `actor_user_id` + `on_behalf_of_user_id`; oversight dashboard; DPO sample audits monthly |
| Agent account compromise | Password + mandatory TOTP; rate limits; anomaly alerts (e.g. > 2× normal registrations) |
| Insider fraud (fake artisans) | Assisted profiles still need Verification Officer approval for badges; random call-back checks |
| Confidentiality | Agents sign a confidentiality undertaking and receive data-protection training (owner/DPO) |

---

## 9. NDPA 2023 compliance checklist

Section references are to the Nigeria Data Protection Act 2023 as understood for planning, and to guidance issued by the **Nigeria Data Protection Commission (NDPC)**, including the General Application and Implementation Directive (GAID) 2025. Counsel/DPO must confirm current requirements.

| # | Requirement (approx. reference) | How the platform supports it | Owner / DPO action | Status |
|---|---|---|---|---|
| 1 | Identify the **data controller** and any processors | Controller details are settings shown in privacy notice | Name controller (D-01); sign data processing agreements with hosting, SMS, WhatsApp, email providers | OPEN |
| 2 | Registration as a data controller/processor **of major importance** (if thresholds met) | — | Counsel to assess; register with NDPC if applicable | OPEN |
| 3 | Appoint a **Data Protection Officer** (s. 32) | `data_protection_officer` role; DPO contact in privacy notice | Name DPO (internal or outsourced) | OPEN |
| 4 | Processing principles: lawfulness, purpose limitation, minimisation, accuracy, storage limitation, security, accountability (s. 24) | Optional fields; retention jobs; data classification; audit | Approve retention schedule (D-10) | DESIGNED |
| 5 | **Lawful basis** for each processing purpose (s. 25) | Classification register maps purposes to bases (`DATABASE_SCHEMA.md` §8) | Counsel review | DESIGNED |
| 6 | **Consent** conditions: freely given, specific, informed, unambiguous, withdrawable; burden of proof on controller (s. 26) | Granular `consents` table (versioned, locale, method, evidence); withdraw at any time in `/dashboard/privacy`; assisted consent via OTP/paper | Approve consent texts (EN/HA) | DESIGNED |
| 7 | **Children** (under 18): parent/guardian consent and age verification (s. 31) | DOB on apprentice/student pathways; guardian OTP consent; minors never public; contact features restricted | Set minimum age and minors policy (D-07) | DESIGNED / OPEN |
| 8 | **DPIA** before high-risk processing (s. 28) | This architecture + data classification as DPIA input | DPO to complete DPIA covering: verification documents, minors, Help Desk assisted processing, phone-number display, any future NIN | OPEN (before launch) |
| 9 | Privacy notice / transparency (s. 27) | `/privacy` (EN/HA, plain language, layered); short notices at collection points; SMS link for assisted registrations | Approve notice | OPEN |
| 10 | **Data subject rights**: access, rectification, erasure, restriction, portability, objection, withdraw consent, not be subject to solely automated decisions (ss. 34–38) | Self-service export and deletion request; DSR workflow (`data_subject_requests`) with due dates; no solely automated decisions with legal effect (spam scoring only flags for human review) | Set DSR response SLA per NDPC guidance (target ≤ 30 days) | DESIGNED |
| 11 | **Security** of processing: appropriate technical and organisational measures (s. 39) | This document | Approve; budget for security review | DESIGNED |
| 12 | **Breach notification**: notify NDPC **within 72 hours** of becoming aware of a breach likely to risk data subjects' rights; notify affected data subjects without undue delay where high risk (s. 40) | `breach_register`; incident response §14; templates | Name breach lead; approve templates | DESIGNED |
| 13 | **Cross-border transfer** only with adequacy or appropriate safeguards (ss. 41–43) | Provider list documented; option for Nigeria-hosted tier | Decide residency (D-04); record transfer basis (e.g. contractual clauses) for each non-Nigerian processor (hosting, Cloudflare, email, Meta/WhatsApp, error tracking) | OPEN |
| 14 | Data processing agreements with processors (s. 29) | Integration list identifies processors | Sign DPAs | OPEN |
| 15 | Retention and deletion | Retention schedule + nightly jobs + backup expiry | Approve (D-10) | DESIGNED |
| 16 | Records of processing / accountability; annual compliance audit returns where applicable | Audit log, classification register, DSR and breach registers | Counsel to confirm audit filing obligations | OPEN |
| 17 | Staff training and confidentiality | Role-based access | Train Help Desk agents, moderators, officers | OPEN |
| 18 | Sensitive personal data | Not collected; free-text fields carry guidance not to include it | — | DESIGNED |
| 19 | Direct marketing opt-in/opt-out | `marketing_sms`/`marketing_whatsapp` consents off by default; STOP handling | — | DESIGNED |
| 20 | Publishing people's information (leadership, artisans) | `consent_to_publish` DB constraint; public profile consent | Collect signed consents | DESIGNED / OPEN |

---

## 10. Audit logging policy

| Aspect | Policy |
|---|---|
| What is logged | Authentication (login success/failure, OTP sent/verified/failed, 2FA, logout, device trust/revoke); account changes (phone/email/password, role grants); Help Desk actions (with `on_behalf_of`); verification actions and **every view/download of a private document**; moderation decisions; state transitions; content publish/unpublish with diffs; settings changes; data exports; DSR handling; retention purges; admin bulk actions; API token creation/revocation; failed authorisation attempts (sampled) |
| What is **not** logged | Passwords, OTP codes, 2FA secrets, session IDs, full document contents, enquiry message bodies, full phone numbers in `properties` (masked: `+234803****567`) |
| Integrity | Append-only (DB role has no UPDATE/DELETE); hash chain (`prev_hash`, `row_hash`); daily anchor of the latest hash to off-site storage; tampering checks weekly |
| Access | `auditor`, `data_protection_officer`, `super_admin` (read only); access to the audit log is itself logged |
| Retention | 3 years; security/admin events 5 years (D-10) |
| Time | UTC, NTP-synchronised server clock |
| Correlation | `request_id` shared with application logs and error tracker |
| Application logs | Structured JSON; PII scrubbing processor; 30-day retention on server, 90 days in log store; no request bodies logged |
| Alerts | Admin login failures, super_admin usage, break-glass use, bulk exports, document views by one user > threshold, OTP anomaly, Help Desk anomaly, malware detection |

---

## 11. Secrets management

- No secrets in the repository; `.env.example` lists names only (Agent 9). Secret scanning in CI (e.g. gitleaks).
- Production secrets in server environment files readable only by the app user (`chmod 600`), or a secrets manager if Tier 2+ adopts one; separate secrets per environment; staging never uses production keys or data.
- `APP_KEY` rotation supported with `APP_PREVIOUS_KEYS` (re-encrypt job for ENC columns). Separate `HASH_PEPPER` for HMAC lookups (`*_hash` columns).
- Provider API keys scoped minimally (e.g. SMS key without account-admin rights; object-storage keys limited to one bucket each; backup key write-only where supported).
- Database users: `app` (DML, no DDL, no UPDATE/DELETE on `audit_logs`), `migrator` (DDL, used only during deploy), `maintenance` (retention on audit log), `readonly` (reporting, optional).
- Rotation: on staff departure, suspected leak, and annually. Owner holds break-glass credentials offline.
- Error tracker and logs configured to scrub keys, tokens, phone numbers and emails.

---

## 12. Encryption and backups

| Area | Control |
|---|---|
| In transit | TLS 1.2+ (1.3 preferred) at Cloudflare and origin (Full Strict); HSTS; DB/Redis on localhost or private network with TLS if remote |
| At rest (infrastructure) | Provider disk encryption for VPS volumes and object storage (where offered; verify per provider) |
| At rest (application) | ENC columns (2FA secrets, guardian details, matric numbers, document reference numbers) with AES-256-GCM via Laravel encryption; C3 files in private bucket with server-side encryption |
| Backups | Encrypted **before** leaving the server (e.g. restic/age/GPG or pgBackRest encryption) with a key stored separately from the backup location; off-site in a different provider/region; immutability/object-lock where available |
| Backup access | Restricted to Agent 9 / named maintainer and owner; access logged at provider |
| Restore testing | Quarterly restore drill (`DEPLOYMENT_GUIDE.md`) |
| Deleted data | Disappears from backups when the snapshot expires (≤ 12 months); documented in privacy notice |

---

## 13. OWASP Top 10 mapping

Mapped to OWASP Top 10:2021. The 2025 edition reorganises these categories and adds emphasis on software supply chain failures and mishandling of exceptional conditions; both are covered below (A06/A08 and the "Error handling" row).

| OWASP 2021 | Risk in this platform | Controls |
|---|---|---|
| **A01 Broken Access Control** | IDOR on listings/enquiries/applications; coordinator cross-institution access; Help Desk overreach | Policies on every action, ULIDs, scoped queries, mandate scopes, 404 for private, negative tests by Agent 8 |
| **A02 Cryptographic Failures** | Exposure of documents, 2FA secrets, backups | TLS/HSTS, Argon2id, ENC columns, private bucket + signed URLs, encrypted backups |
| **A03 Injection** | SQL injection, XSS in user content, header injection | Eloquent/query bindings only; Blade auto-escaping; rich text from CMS sanitised (HTML purifier, allowlist); CSP with nonces; no raw user HTML |
| **A04 Insecure Design** | Fake profiles, scams, SMS fraud, unconsented publication | Verification workflow, pre-moderation, contact opt-in, OTP budget design, consent constraints, threat model (§3) |
| **A05 Security Misconfiguration** | Debug on, open ports, permissive CORS, public bucket | Hardened config checklist, `APP_DEBUG=false`, firewall, CORS own-origin, bucket policies, security headers, CI config checks |
| **A06 Vulnerable and Outdated Components** (incl. supply chain) | Outdated Laravel/Filament/packages, compromised dependencies | Lock files, `composer audit` and `npm audit` in CI, Dependabot/Renovate, only manifests changed via Agent 9, minimal JS dependencies, OS unattended security upgrades |
| **A07 Identification and Authentication Failures** | OTP brute force, credential stuffing, session fixation | §4–5 controls, 2FA for staff, session regeneration, breached-password check |
| **A08 Software and Data Integrity Failures** | Tampered deploys, unsigned webhooks, CI secrets theft | Protected branches, required reviews, CI secrets scoped, artifact built in CI, webhook signatures, audit hash chain |
| **A09 Security Logging and Monitoring Failures** | Undetected admin abuse or breach | §10 logging and alerts, error tracking, uptime, backup monitoring |
| **A10 Server-Side Request Forgery** | URL fields (website_url, external_registration_url), OG/poster generation | No server-side fetching of user-supplied URLs at MVP; if added, allowlist + block private IP ranges; PDF/OG renderer has no network access to user URLs |
| Error handling (2025 emphasis) | Failures exposing data or leaving inconsistent state | Transactions in Actions, state-machine guards, generic error pages, queued job retries with dead-letter + alert, fail-closed authorisation |

---

## 14. Incident response outline

| Phase | Actions | Owner |
|---|---|---|
| 0. Prepare | Named incident lead and deputy; contact sheet (owner, DPO, hosting, Cloudflare, SMS provider, counsel); runbooks; breach notification templates (NDPC, data subjects) in EN/HA; access to logs and backups verified | Owner + Agent 9 + DPO |
| 1. Detect & triage | Sources: alerts, user reports, provider notices. Classify severity: **SEV1** confirmed C3 exposure / admin compromise / site down; **SEV2** C2 exposure or active abuse; **SEV3** contained/no data impact. Open `breach_register` entry immediately for any suspected personal data breach (clock starts at awareness) | On-call maintainer |
| 2. Contain | Revoke sessions/tokens, disable compromised accounts, rotate keys, enable Cloudflare "under attack" mode, take admin offline, pause OTP sending (budget breaker), quarantine files | Incident lead |
| 3. Assess | Scope from audit/app logs: what data, how many people, which categories (minors? documents?), likely consequences | Incident lead + DPO |
| 4. Notify | If risk to data subjects is likely: **NDPC within 72 hours** of awareness (with what is known; update later). High risk: notify affected people in plain language (SMS/WhatsApp/email, EN/HA) with steps to protect themselves. Notify processors/partners as contracts require. Owner approves public statements | DPO + owner |
| 5. Eradicate & recover | Patch, restore from clean backup if needed (restore procedure in `DEPLOYMENT_GUIDE.md`), verify integrity (audit hash chain), monitor closely | Agent 9 / maintainer |
| 6. Review | Blameless post-incident review within 10 working days; update threat model, controls, runbooks; close `breach_register` entry with root cause | Incident lead + Agent 8 |

Annual tabletop exercise (e.g. "Help Desk agent account compromised", "verification documents bucket misconfigured").

---

## 15. Security testing and review (Agent 8)

- Automated: static analysis (Larastan), dependency audits, secret scanning, security-focused feature tests (authorisation matrix, scope isolation, mandate scopes, state-machine illegal transitions, OTP limits, upload rejection cases, CSRF), architecture tests.
- Dynamic: OWASP ZAP baseline scan against staging per milestone.
- Manual: review at each Gate 6 milestone; pre-launch penetration test by an independent tester recommended (budget decision for owner).
- Accessibility and privacy checks of consent flows with real users (including low-literacy users) during Gate 4/6 usability testing.

---

## 16. Open decisions

| Ref | Decision |
|---|---|
| D-01 | Data controller, DPO, incident lead |
| D-04 | Data residency and transfer safeguards |
| D-05 | NIN verification (would require DPIA and licensed provider) |
| D-07 | Minors policy and minimum age |
| D-10 | Retention periods |
| D-13 | Cloudflare Access / IP allowlist for admin |
| D-17 | Help Desk staffing, training, paper-consent fallback |
| — | Budget for independent pre-launch penetration test |
| — | HSTS preload submission (after domain is stable) |

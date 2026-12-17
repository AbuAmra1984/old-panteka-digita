# DEVELOPMENT ROADMAP: Gate 5

**Project:** Old Panteka Digital
**Status:** PENDING APPROVAL
**Prepared by:** Lead Architect
**Inputs (approved):** SYSTEM_ARCHITECTURE.md, DATABASE_SCHEMA.md, API_DOCUMENTATION.md, SECURITY_DOCUMENTATION.md, UI_UX_DESIGN_GUIDE.md, design/prototype, HISTORICAL_RESEARCH.md

---

## 1. Principles

1. **Milestone-gated.** Each milestone ends with tests, a QA review, documentation, a preview (screenshots and a runnable build) and a progress report. **The next milestone starts only after your explicit approval.**
2. **One owner per file.** File ownership follows `SYSTEM_ARCHITECTURE.md` §18 and `AGENT_ASSIGNMENTS.md`. Within a milestone, agents work in parallel only on folders they own. Shared files (`routes/web.php`, `User` model, `composer.json`/`package.json`, panel provider) change only through their owner.
3. **Approved design is the contract.** Agent 3 builds the design system once, in M1. Module agents use its components and do not restyle them.
4. **No invented facts.** Seeders contain only reference data supplied by you or OPMDA. Test factories use clearly fake data and are never seeded to production. History content comes only from the approved claims register, with ⚠ items hidden.
5. **Nothing goes public without approval.** All previews run locally or on a private staging environment. Public deployment is a separate approval at the end.
6. **Security from day one.** Agent 8 reviews every milestone. Authentication, authorisation, audit logging and validation are built in M1, not added at the end.

## 2. Environment (verified 17 Dec 2026)

The development container already provides **PHP 8.3** (with pgsql, intl, gd, mbstring, zip), **Composer**, **PostgreSQL 16**, **Redis** and **Node 22**. The stack can be built and fully tested here. The external services (SMS, email, storage) use local drivers in development:

- OTP and SMS are written to the log.
- Mail goes to a log or a local catcher.
- Files are stored on the local disk.

Real providers are wired in M6, once you supply the accounts.

## 3. Milestones

Effort is given in **agent-days**: focused working sessions of one agent, as a relative planning measure. It is not calendar time; actual calendar time also depends on your review turnaround.

### M1: Foundation and design system  · effort ≈ 8–10 agent-days

| Work package | Agent | Deliverables |
|---|---|---|
| WP1.1 Project scaffold | 9 | Laravel 12 project, PostgreSQL/Redis config, `.env.example`, quality tooling (Pint, Larastan, Pest), CI workflow file (not connected to any public host), dependency manifest |
| WP1.2 Identity & access | 4 | Users, roles and permissions (spatie), phone + OTP login (log driver), email + password for institutions and staff, trusted devices, rate limiting, 2FA for back office, policies skeleton |
| WP1.3 Platform services | 4 | Audit log, media service (private/public disks, image conversions, type/size validation), settings, feature flags, translatable-field base (en/ha), privacy and consent records |
| WP1.4 Admin shell | 4 + 7 | Filament panel at `/admin` (2FA, not linked publicly), dashboard placeholder, user and role management |
| WP1.5 Design system | 3 | Port the approved "Forge & Ledger" tokens and components into Blade components: header, footer, mobile bottom nav, EN/HA switch, cards, badges, buttons, forms, alerts, empty states. Self-hosted fonts. Base layouts. Language files en/ha. |
| WP1.6 Security & QA baseline | 8 | Test structure, architecture tests (module boundaries), auth and permission tests, security headers check |

**Exit criteria:**
- Registration and login work by phone (the OTP is visible in the log in development).
- An admin can log in with 2FA, and a non-admin is refused access to `/admin`.
- Every write action appears in the audit log.
- The shared layout matches the prototype on desktop and mobile.
- All tests pass.

### M2: Public content and CMS  · ≈ 6–8 agent-days

| Work package | Agent | Deliverables |
|---|---|---|
| WP2.1 Content domain + CMS | 7 | Pages, homepage blocks, history entries (with source refs and evidence labels), news, events, leadership profiles (`consent_to_publish` gate), announcements, media library. Draft → review → publish workflow in Filament. |
| WP2.2 Public pages | 7 + 3 | Home, About, History (timeline, sources, "under verification" badges), News and article, Events and event, Leadership (only consented profiles show), Contact, Privacy, Terms |
| WP2.3 SEO/sharing base | 4 | Meta, Open Graph, sitemap.xml, hreflang |
| WP2.4 Content load | 1 + 7 | Load **approved** Gate 2 draft copy only; ⚠ items saved as unpublished |
| QA | 8 | Content permissions, XSS in rich text, accessibility check, broken-link scan |

**Exit criteria:**
- Editors can create and publish every content type without developer help.
- Unconsented leadership profiles and unverified history claims never render publicly (covered by tests).

### M3: Directory and Marketplace  · ≈ 10–12 agent-days

| Work package | Agent | Deliverables |
|---|---|---|
| WP3.1 Directory | 5 | Artisan and business registration (minimal fields), profiles, trade sections and "Lines" taxonomy (empty until OPMDA data arrives; admin can add), business claim flow |
| WP3.2 Verification | 4 + 5 | Verification requests, document upload (private, signed URLs), officer review queue, Verified badge rules |
| WP3.3 Marketplace | 5 | Photo-first listing flow (1 photo + category; "price on request" default), product and service pages, moderation queue (unverified sellers pre-moderated), reports/flags |
| WP3.4 Enquiries & contact | 5 + 4 | Enquiry threads (OTP-verified buyer), opt-in Call/WhatsApp buttons, enquiry notifications |
| WP3.5 Search | 4 | Postgres full-text search (en/ha) across listings, businesses and content; filters by trade, Line and verified status |
| WP3.6 Sharing | 4 + 3 | Shareable profile URLs, printable QR poster |
| QA | 8 | Ownership checks (IDOR), upload security, spam/abuse limits, mobile flow tests |

**Exit criteria:**
- On a mobile screen, an artisan can register, list a product with one photo, and receive and answer an enquiry.
- A buyer can find the listing through search.
- A verification officer can approve the business, and the Verified badge then appears.

### M4: Skills Hub, Apprenticeship, SIWES, Training, Innovation  · ≈ 10–12 agent-days

| Work package | Agent | Deliverables |
|---|---|---|
| WP4.1 Skills Hub | 6 | Hub page, opportunity listings |
| WP4.2 Apprenticeship | 6 | Opportunities posted by master artisans; application workflow (state machine); guardian consent for minors; minors never public |
| WP4.3 SIWES | 6 | Student and institution registration, institution coordinator role (scoped to own students), slots, application → endorsement → acceptance → placement → completion; supplementary logbook (feature flag) |
| WP4.4 Training | 6 | Training programmes with **mandatory certifying-body fields** and the "We connect, we don't certify" notice; unverified certification claims flagged |
| WP4.5 Innovation & Enterprise | 6 | Opportunities and submissions under `/skills/innovation` |
| QA | 8 | Scoped access (coordinators see only their students), workflow transitions, minors' data protection, certification wording audit |

**Exit criteria:**
- The full SIWES cycle works end to end with three roles.
- No page anywhere implies that Old Panteka Digital awards a qualification. Tests check the wording.

### M5: Dashboards, Help Desk, notifications, analytics  · ≈ 7–9 agent-days

| Work package | Agent | Deliverables |
|---|---|---|
| WP5.1 User dashboards | 3 + module agents | 4-tile artisan dashboard; student, institution, buyer and partner views |
| WP5.2 Market Help Desk | 4 + 3 | Assisted registration with OTP consent from the artisan's phone (paper fallback with review), time-limited mandates, "acting for" audit trail |
| WP5.3 Notifications | 4 | In-app, SMS and email channels (log drivers in development), user preferences, monthly SMS budget cap |
| WP5.4 Admin dashboard & reports | 7 + 4 | Statistics (registrations, listings, enquiries, verifications, placements), CSV export, privacy-friendly analytics |
| WP5.5 Hausa | 3 + 7 | Hausa UI strings loaded (draft until translator review); switch behind `FEATURE_HAUSA` |
| QA | 8 | Help Desk abuse scenarios, notification rate limits, dashboard permissions |

**Exit criteria:**
- A help-desk officer can register an artisan who has only a basic phone. The artisan's consent is captured, and every action is audited.
- Admins can see platform statistics.

### M6: Hardening, performance, deployment preparation  · ≈ 6–8 agent-days

| Work package | Agent | Deliverables |
|---|---|---|
| WP6.1 Security review | 8 | Full OWASP pass, dependency audit, penetration-style tests on auth/admin/uploads, `TESTING_REPORT.md`, `SECURITY_DOCUMENTATION.md` update |
| WP6.2 Performance & accessibility | 3 + 8 | Page-weight budget checks on low-end mobile emulation, WCAG 2.1 AA audit, offline shell (PWA) |
| WP6.3 Backups & recovery | 9 | Automated backups, a **tested restore drill**, monitoring |
| WP6.4 Deployment preparation | 9 | Provisioning scripts, staging plan, production checklist, `DEPLOYMENT_GUIDE.md` final. Real SMS, email and storage providers wired once accounts are supplied |
| WP6.5 Handover | All | Admin user guide (plain language, with screenshots), Help Desk guide, maintainer README |

**Exit criteria:**
- No open high or critical findings.
- A restore drill has passed.
- Owner sign-off, followed by a **separate approval for public deployment**.

**Total estimated effort:** ≈ 47–59 agent-days across six milestones.

## 4. Dependency map

```
M1 Foundation ──► M2 Content/CMS ──┐
      │                            ├──► M5 Dashboards/Help Desk ──► M6 Hardening & Deploy prep ──► [Public launch approval]
      └──────► M3 Directory/Market ┤
                     │             │
                     └──► M4 Skills/SIWES ┘
```

- M2 and M3 can run in parallel after M1: different owners, different folders.
- M4 depends on M3's business/artisan profiles (host workplaces).
- **Owner inputs and when they're needed:**

| Input | Needed by |
|---|---|
| OPMDA trade/Lines list | M3 seed data (otherwise admins enter it manually) |
| Leadership consent | M2 publish (otherwise the page shows only consented profiles) |
| Hosting, domain, SMS account | M6 |
| Data controller and DPO (D-01) | **Launch** |

## 5. Testing procedure (every milestone)

| Layer | Tool | Owner | Gate rule |
|---|---|---|---|
| Unit and feature tests | Pest (PHP) | Module agent writes; Agent 8 reviews | 100% pass |
| Architecture tests | Pest arch | Agent 8 | Module boundaries enforced |
| Authorisation matrix tests | Pest | Agent 8 | Every role × protected route checked |
| End-to-end (mobile + desktop) | Playwright | Agent 8 | Critical user journeys pass at 390 px and 1440 px |
| Accessibility | axe-core via Playwright | Agent 8 | No serious or critical violations |
| Static analysis and style | Larastan, Pint | Agent 9 (CI) | Clean |
| Visual check | Screenshots vs approved prototype | Agent 2 review | Matches the approved design |
| Security review | Manual + checklists | Agent 8 | No open high/critical items |

## 6. Integration procedure

1. Each agent finishes its work package in its own folders and writes implementation notes (what was built, interfaces, known gaps).
2. The Lead Architect reviews the notes and code, resolves interface mismatches, and merges in dependency order.
3. Agent 8 runs the full suite on the integrated build. Failures go back to the owning agent.
4. The Lead Architect produces the milestone report (Part 12 format): status of every task, preview screenshots, a runnable build, issues, and decisions needed.
5. **STOP: owner approval before the next milestone.**

## 7. Version control

- The project folder is not yet a Git repository. I propose `git init` at the start of M1, with one commit per completed work package and a tag per milestone (`m1-foundation`, and so on).
- Pushing to a remote (e.g. GitHub) **only if you ask for it** and provide or approve the repository.

## 8. Risks during implementation

| Risk | Mitigation |
|---|---|
| Owner inputs arrive late | Build with empty taxonomies, consent gates and feature flags so nothing blocks development |
| Design drift | Agent 2 visual review at each milestone |
| Scope creep | Changes go into a change log for the next milestone, not mid-milestone |
| Real SMS cost or abuse at launch | Budget cap, rate limits and CAPTCHA built in M1/M5 |
| Content unverified at launch | History page launches with only verified or attributed items; ⚠ items stay hidden |

## 9. Decisions requested at Gate 5

1. **Approve this roadmap**, and authorise **M1 (Foundation and design system)** to begin. This includes scaffolding the Laravel project and installing its dependencies in the project folder.
2. **Approve `git init`** for local version control. There is no remote push unless you request it.
3. **Optional:** may M2 and M3 run in parallel after M1 is approved, to save time? Each would still be reported and approved separately.

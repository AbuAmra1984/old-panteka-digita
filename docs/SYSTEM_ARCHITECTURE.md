# SYSTEM ARCHITECTURE: Old Panteka Digital

| Item | Value |
|---|---|
| Gate | **Gate 3: Technical Architecture. PENDING OWNER APPROVAL** |
| Author | Agent 4, Backend & Database Architect (with Agent 9, Integration & Deployment) |
| Date | 17 December 2026 |
| Status | Draft for approval. **Documentation only.** No code written, no packages installed, nothing deployed. |
| Companion documents | `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `SECURITY_DOCUMENTATION.md`, `DEPLOYMENT_GUIDE.md` |

> **How to read this document.** Section 1 is the stack choice the owner is asked to approve. Section 2 records the owner's direction on users and how the architecture answers it. Sections 3 to 16 describe how the system works. Section 18 lists the assumptions made while owner decisions are still open, and Section 19 lists the decisions that need the owner's sign-off. Where a business fact is unknown, the design stays flexible (a setting, feature flag or configurable list) and does not assume an answer.

---

## Contents
1. Stack recommendation and alternatives
2. Owner direction: designing for non-technical users and global recognition
3. Architecture overview (diagram)
4. Frontend architecture and routes
5. Backend architecture (modular domains)
6. Authentication strategy
7. Assisted registration (Market Help Desk)
8. Authorisation (RBAC) and permission matrix
9. File storage and media
10. Discoverability: shareable profiles, QR codes, SEO, Open Graph
11. Search
12. Notifications and click-to-contact
13. Analytics and reporting
14. Caching and performance budget
15. Scalability path
16. Hosting tiers and indicative costs
17. Integrations
18. Repository and folder structure (with agent ownership)
19. Localisation (English / Hausa)
20. Assumptions and open decisions
21. Decisions requiring owner approval

---

## 1. Stack recommendation and alternatives

### 1.1 Recommendation

**Laravel (current stable major at build time, 12.x or newer) on PHP 8.3+, PostgreSQL 16+, Redis, Filament admin panel, Blade + Livewire 3 + Alpine.js server-side rendering, Tailwind CSS, and a light PWA layer.**

| Layer | Choice | Why |
|---|---|---|
| Language / framework | PHP 8.3+ / Laravel | Largest maintainer pool in Nigeria; batteries included (auth, queues, mail, notifications, validation, rate limiting, encryption, localisation) |
| Database | PostgreSQL 16+ | Strong integrity (check constraints, partial indexes), built-in full-text search, `pg_trgm` fuzzy matching, `jsonb` for English/Hausa translatable content, mature backup tooling (WAL archiving) |
| Cache / queue / rate limits | Redis 7 | One component for cache, queues, rate limiting and sessions |
| Admin / CMS | Filament (current stable, v4 or newer) | Admin and CMS screens built fast for non-technical staff; built-in multi-factor auth; resource policies reuse the same Laravel policies as the public site; supports translatable fields |
| Public UI | Blade + Livewire 3 + Alpine.js, Tailwind CSS | Server-rendered HTML is light on low-end Android phones; JavaScript only where a page is interactive |
| Background work | Laravel queues + Horizon | SMS/WhatsApp/email sending, image conversions, malware scans, search indexing, QR/poster generation, report generation |
| Key packages (to be confirmed by Agent 9 at Gate 5) | `spatie/laravel-permission`, `spatie/laravel-activitylog`, `spatie/laravel-medialibrary`, `spatie/laravel-backup`, `spatie/laravel-translatable`, Laravel Sanctum, `propaganistas/laravel-phone` (libphonenumber), a QR code library (e.g. `bacon/bacon-qr-code`) | Mature, widely used, well documented |
| PWA | Web app manifest + small service worker | "Add to home screen", offline fallback page, cached static assets |

### 1.2 Alternatives compared

Scores: ●●● strong, ●● adequate, ● weak (judgement, not measurement).

| Criterion | **Laravel + Filament + Livewire (recommended)** | Next.js + Payload CMS | Django + Wagtail |
|---|---|---|---|
| Nigerian maintainer pool (hiring, handover, cost) | ●●● PHP/Laravel very common among Nigerian agencies and freelancers | ●●● JS/React common, but Payload specifically is niche | ●● Python common in data roles; fewer Django web shops |
| Hosting cost | ●●● Runs on one modest VPS | ●● Node server + DB; serverless platforms bill in USD and can spike | ●●● One VPS |
| Low-bandwidth Android performance | ●●● SSR HTML; JS only where needed | ●● SSR possible, but React hydration adds JS on every page unless carefully tuned | ●●● SSR HTML |
| Admin usable by non-technical staff (incl. Help Desk agents) | ●●● Filament: forms, tables, filters, approval actions, dashboards | ●●● Good for content; workflow screens more hand-built | ●●● Wagtail editor excellent; workflow screens plainer |
| Workflow-heavy features (verification, assisted registration, SIWES state machines, RBAC) | ●●● Policies, gates, state enums, Filament actions | ●● Possible, more custom code | ●●● Django admin + permissions strong |
| Editorial CMS (pages, history with sources, news) | ●● Filament forms + block builder | ●●● Strong | ●●● Best-in-class |
| English/Hausa content | ●●● JSON translatable columns, Laravel localisation | ●●● Payload localisation built in | ●●● Wagtail localisation |
| SEO / Open Graph / sitemaps | ●●● Server-rendered meta tags | ●●● Strong | ●●● Strong |
| Security defaults (CSRF, hashing, encryption, rate limits) | ●●● Built in | ●● Assembled from libraries | ●●● Built in |
| NDPA 2023 support (audit, encryption, retention, exports) | ●●● Activity log, encrypted casts, scheduled pruning | ●● Hand-built | ●●● Similar to Laravel |
| Future mobile app / API | ●●● Sanctum tokens + JSON API v1 | ●●● Native | ●●● Django REST Framework |
| Risk of over-engineering | Low | Medium | Low |

**Reasoning.** The platform is workflow-heavy (verification, assisted registration, enquiries, apprenticeship, SIWES), must be cheap to run, must be maintainable by a local developer after handover, must load fast on low-end phones, and must be run day to day by non-technical staff. Laravel + Filament fits all five. Wagtail would give a better page editor, but the workflow and maintainer-pool advantages favour Laravel. Next.js + Payload is the better choice only if a rich, app-like front end becomes the priority.

**Fallback.** If the owner already has a maintainer committed to another stack, Django + Wagtail is the preferred second option; the schema and API in the companion documents are framework-neutral and carry over.

---

## 2. Owner direction: designing for non-technical users and global recognition

The owner's direction (received at Gate 3): most Old Panteka users are not tech-savvy and have little or no formal education; the goals are **global recognition for the market** and **making the artisans' work easier**; the UI must look international-standard and be easy to operate. The architecture answers each point as follows.

| # | Owner direction | Architectural response | Where specified |
|---|---|---|---|
| 1 | Phone number + SMS/WhatsApp OTP is the primary sign-up and login; passwords optional for artisans; email + password for institutions and admins | Phone-first OTP auth with long-lived trusted-device sessions (to limit SMS cost); password optional for public roles; email + password (+2FA) mandatory for back office; institution coordinators use email + password | §6; `SECURITY_DOCUMENTATION.md` §4–5 |
| 2 | Assisted registration by a "Market Help Desk Agent" with explicit consent capture, `assisted_by` field and audit log | New `help_desk_agent` role; assisted-registration workflow with consent confirmed by OTP to the artisan's own phone (or recorded paper consent); `assisted_by_user_id` on users, profiles, businesses, listings and consents; audit entries carry `on_behalf_of_user_id` | §7; `DATABASE_SCHEMA.md` §3.1, §3.2 |
| 3 | Photo-first, minimal-field listings; "price on request" | Listing needs only **one photo + a category**; title auto-suggested from category (editable); price optional with `price_on_request` default; everything else optional; draft saved after every step | §4.4; `DATABASE_SCHEMA.md` products/services |
| 4 | Hausa i18n in the data model from day one | All user-facing content columns are translatable `jsonb` (`{"en":…,"ha":…}`); UI strings in `lang/en` and `lang/ha`; Hausa switcher available at launch for UI strings, with content falling back to English where no translation exists | §19 |
| 5 | Shareable profile URLs with QR codes; SEO and Open Graph for global discoverability; multi-currency display later | Clean permanent URLs + short links (`/p/{code}`); QR code (PNG/SVG) and printable A5/A4 shop poster PDF per profile; schema.org structured data, Open Graph/Twitter cards with generated share images, XML sitemaps, `hreflang`; prices stored in NGN kobo, multi-currency **display** designed as a later add-on | §10 |
| 6 | Call and WhatsApp click-to-contact alongside enquiries | Profile and listing pages show **Call** (`tel:`) and **WhatsApp** (`wa.me`) buttons when the owner of the profile opts in, next to the **Send enquiry** button; number revealed on tap (rate-limited, anti-scraping); clicks counted as aggregate stats | §12.3 |

**UI/UX implications passed to Agents 2 and 3 (Gate 4):** icon-led navigation with text labels; large touch targets (≥ 48 px); one task per screen in forms; camera-first upload; voice-friendly short copy; plain language at a low reading level in English and Hausa; numeric keypad for phone/OTP fields; visible progress and "saved" feedback; no jargon (e.g. "Verified by Market Office" rather than "KYC approved"); international-standard visual quality (consistent design tokens, WCAG 2.2 AA).

---

## 3. Architecture overview

A **modular monolith**: one deployable application, internally split into domain modules with clear boundaries. This is the cheapest and simplest shape to run and hand over, and it can be split later if ever needed.

```mermaid
flowchart TB
    subgraph Clients
        A1[Android / mobile browser<br/>PWA]
        A2[Desktop browser<br/>global visitors]
        A3[Admin staff browser<br/>/admin + 2FA]
        A5[Help Desk agent<br/>tablet / phone]
        A4[Future mobile app]
        SOC[Social platforms & search engines<br/>WhatsApp, Facebook, X, Google<br/>read Open Graph / schema.org]
    end

    CF[Cloudflare<br/>DNS, CDN, WAF, TLS, Turnstile]

    subgraph Server["Application server (VPS)"]
        NG[Nginx]
        subgraph APP["Laravel modular monolith"]
            WEB[Public web routes<br/>Blade + Livewire SSR<br/>EN / HA]
            DASH[/dashboard<br/>role-aware user area/]
            HD[/helpdesk<br/>assisted registration/]
            ADM[Filament admin panel<br/>separate guard, 2FA]
            API[JSON API /api/v1<br/>Sanctum]
            WH[Webhooks<br/>SMS / WhatsApp / email delivery]
            subgraph DOM[Domain modules]
                D1[Identity]
                D2[Directory]
                D3[Marketplace]
                D4[Skills / Apprenticeship / Training]
                D5[SIWES]
                D6[Innovation]
                D7[Content]
                D8[Engagement / Notifications]
                D9[Platform: Audit, Search, Analytics,<br/>Settings, Sharing/QR]
            end
        end
        Q[Queue workers<br/>Horizon]
        SCH[Scheduler<br/>cron]
        AV[ClamAV daemon]
    end

    PG[(PostgreSQL<br/>source of truth)]
    RD[(Redis<br/>cache, queues, sessions, rate limits)]
    OS1[(Object storage<br/>PUBLIC bucket via CDN)]
    OS2[(Object storage<br/>PRIVATE bucket<br/>verification docs, consent evidence)]
    BK[(Off-site backups<br/>encrypted)]

    SMS[SMS / voice OTP provider]
    WA[WhatsApp Business API]
    EM[Transactional email]
    MON[Error + uptime monitoring]

    A1 & A2 & A3 & A4 & A5 --> CF --> NG
    SOC --> CF
    NG --> WEB & DASH & HD & ADM & API & WH
    WEB & DASH & HD & ADM & API --> DOM
    DOM --> PG & RD
    DOM -->|dispatch jobs| Q
    Q --> SMS & WA & EM
    Q --> AV
    Q --> OS1 & OS2
    CF -->|cached media| OS1
    SCH --> Q
    PG -->|WAL archive + nightly dump| BK
    OS1 & OS2 -->|replication| BK
    APP --> MON
```

**Key principles**
- PostgreSQL is the only source of truth. No `localStorage` for authentication or persistence.
- Every primary nav item is its own server-rendered route (no single long scrolling page).
- The admin panel is a separate entry point with a separate session guard, mandatory 2FA, and no link from the public site.
- Slow or external work (SMS, WhatsApp, email, image conversion, malware scan, indexing, QR/poster generation) always runs in queued jobs.
- Module code talks to other modules through public **Actions/Services** and **Events**, not by reaching into each other's tables.
- Everything done on someone's behalf (Help Desk, admin) is attributable: `assisted_by_user_id` on the record and `on_behalf_of_user_id` in the audit log.

---

## 4. Frontend architecture and routes

### 4.1 Rendering approach
- **Server-side rendering (Blade)** for every public page. Content pages ship with little or no JavaScript.
- **Livewire components** only where interaction helps: search filters, enquiry form, step-by-step registration and listing creation, dashboard tables, application forms.
- **Alpine.js** for small UI behaviour (menus, tabs, accordions).
- **Progressive enhancement**: core flows (browse, search, call/WhatsApp, submit enquiry, apply) work as plain HTML forms/links if JavaScript fails.
- **PWA layer**: manifest, icons, service worker that caches CSS/JS/fonts/logo and an offline fallback page; recently viewed public pages cached network-first. No offline form submission in MVP (candidate for phase 2: queued offline listing drafts).
- **"Lite mode"** (data saver): images replaced by tap-to-load placeholders; respects the browser `Save-Data` header automatically.
- **Low-literacy patterns**: icons with labels, step-by-step wizards (one question per screen), camera capture input (`capture="environment"`), numeric keypad for phone/OTP (`inputmode="numeric"`, `autocomplete="one-time-code"`), large buttons, minimal typing, sensible defaults.

### 4.2 Shared component library (Agent 3 owns, Agent 2 designs)
Blade components under `resources/views/components/`: layout shells (public, dashboard, helpdesk, auth), header with primary nav, mobile bottom nav, footer, breadcrumb, card (listing, profile, opportunity, news), badge (verification level; evidence label DOCUMENTED / REPORTED / UNVERIFIED), image (responsive `srcset`, lazy, placeholder, "illustrative image" caption), pagination, empty state, form controls with server-side error display, phone input (+234), OTP input, photo uploader (camera-first, client-side resize before upload to save data), contact bar (**Call · WhatsApp · Enquire**), share bar (copy link, WhatsApp share, QR), alert/flash, disclaimer block (training/qualifications), consent checkbox, language switcher (EN/HA), map embed (OpenStreetMap, click-to-load), SEO head partial (title, description, canonical, Open Graph, JSON-LD).

### 4.3 Public routes (each primary nav item is its own route)

| Nav item | Route(s) | Purpose | Auth | Cache (anonymous) |
|---|---|---|---|---|
| Home | `/` | Hero, featured trades/listings, skills calls, news, CMS homepage blocks | Public | Full-page, 5 min, purged on publish |
| Marketplace | `/marketplace`, `/marketplace/category/{slug}`, `/marketplace/products/{slug}`, `/marketplace/services/{slug}`, `/marketplace/products/{slug}/enquire` | Products and services, filters, detail, contact bar, enquiry | Public browse and Call/WhatsApp; enquiry needs OTP-verified phone (A-07) | Listing 5 min; detail 10 min |
| Directory | `/directory`, `/directory/sections/{slug}`, `/directory/trades/{slug}`, `/directory/artisans/{slug}`, `/directory/businesses/{slug}` | Artisans and businesses by trade section; profiles with verification badges, share bar, QR | Public | 10 min |
| Skills Hub | `/skills` | Landing for all skills pathways | Public | 10 min |
| ↳ Apprenticeships | `/skills/apprenticeships`, `/skills/apprenticeships/{slug}`, `/skills/apprenticeships/{slug}/apply` | Opportunities and applications | Apply needs account | 5 min |
| ↳ SIWES | `/skills/siwes`, `/skills/siwes/{slug}`, `/skills/siwes/{slug}/apply`, `/skills/siwes/institutions` | Attachment slots, how it works, participating institutions | Apply needs verified student account | 5 min |
| ↳ Training | `/skills/training`, `/skills/training/{slug}` | Training & certification **opportunities** (certifying body shown; platform disclaimer always rendered) | Public; register interest needs account | 10 min |
| ↳ Innovation | `/skills/innovation`, `/skills/innovation/{slug}`, `/skills/innovation/{slug}/submit`, `/skills/innovation/showcase` | Calls, challenges, showcase of Panteka-made innovations | Submit needs account | 10 min |
| News & Events | `/news`, `/news/{slug}`, `/events`, `/events/{slug}` | News posts, events, announcements | Public | 5 min |
| Leadership | `/leadership`, `/leadership/{slug}`, `/leadership/governance` | Leadership profiles (only where `consent_to_publish` is true), governance info | Public | 30 min |
| History | `/history`, `/history/timeline`, `/history/trades`, `/history/sources` | Sourced history; every claim carries evidence label and source refs | Public | 60 min |
| About | `/about`, `/contact` | About the market and the platform; contact form | Public | 60 min (contact form not cached) |
| Dashboard | `/dashboard` and sub-routes (4.4) | Role-aware user area | Signed in | Never cached |
| Search | `/search?q=&type=` | Cross-module search | Public | Not full-page cached; query results cached 2 min |

**Sharing and discoverability routes:** `/p/{code}` (short shareable link → 301 to canonical profile/listing), `/p/{code}/qr.png`, `/p/{code}/qr.svg`, `/p/{code}/poster.pdf` (printable shop poster; owner or Help Desk only), `/og/{type}/{id}.png` (generated Open Graph share image), `/sitemap.xml` (index) and `/sitemaps/{type}.xml`.

**Utility routes:** `/login` (phone → OTP), `/login/email` (email + password), `/register`, `/register/verify` (OTP), `/forgot-password` (email users), `/reset-password/{token}`, `/logout` (POST), `/privacy`, `/terms`, `/cookies`, `/disclaimer`, `/accessibility`, `/language/{locale}` (POST), `/offline`, `/robots.txt`, `/manifest.webmanifest`.

### 4.4 Dashboard and Help Desk routes

| Route | Roles | Purpose |
|---|---|---|
| `/dashboard` | All signed-in | Summary cards for the user's roles, tasks, notifications |
| `/dashboard/profile`, `/dashboard/settings`, `/dashboard/security` | All | Profile, phone/email change (OTP), optional password, trusted devices, language |
| `/dashboard/privacy` | All | Consents, download my data, request deletion (NDPA rights); shows if the account was created with Help Desk assistance and by whom |
| `/dashboard/notifications` | All | In-app notifications and channel preferences (SMS/WhatsApp/email) |
| `/dashboard/artisan` | Artisan | Artisan profile, skills, gallery, contact preferences (show phone / WhatsApp) |
| `/dashboard/share` | Artisan, Business | Shareable link, QR code, download poster |
| `/dashboard/businesses`, `/dashboard/businesses/{id}/members` | Business owner/manager | Business profiles, team members |
| `/dashboard/listings`, `/dashboard/listings/new` | Artisan, Business owner | Photo-first listing wizard: (1) take/choose photo → (2) pick category (icons) → (3) optional title/price/description → publish |
| `/dashboard/enquiries` | Customer (sent); Artisan/Business (received) | Enquiry threads |
| `/dashboard/verification` | Artisan, Business, Institution coordinator, Training provider | Submit and track verification |
| `/dashboard/apprenticeships` | Apprentice; Host artisan/business | Apprenticeship workflow |
| `/dashboard/siwes` | SIWES student; Host business; Institution coordinator (scoped) | SIWES workflow |
| `/dashboard/institution` | Institution coordinator | Students of own institution, endorsements, placements, reports |
| `/dashboard/training` | Training provider; learners | Programmes and registrations |
| `/dashboard/innovation` | Submitters, Development partners | Submissions, calls |
| `/helpdesk` | Help Desk agent | Assisted registration queue, "people I helped", search for artisans I'm assisting (§7) |
| `/helpdesk/register` | Help Desk agent | Assisted registration wizard with consent capture |
| `/helpdesk/artisans/{public_id}/…` | Help Desk agent (only with active assistance mandate) | Manage profile/listings on the artisan's behalf |

### 4.5 Admin panel
- Separate Filament panel at `/{ADMIN_PATH}` (default `/admin`, configurable to an obscured path). **Never linked from the public navigation**; `noindex`; robots disallow is advisory only, not a security control.
- Separate `admin` auth guard and session cookie, email + password + **mandatory 2FA**, 30-minute idle timeout, optional IP allowlist / Cloudflare Access. Details in `SECURITY_DOCUMENTATION.md` §6.
- Admin navigation groups: Dashboard · Verification queue · Help Desk oversight (assisted registrations, consent evidence) · Directory · Marketplace & moderation · Enquiry oversight (metadata only by default) · Skills (apprenticeship, SIWES, training, innovation) · Content (pages, homepage, history, sources, news, events, leadership, announcements, translations) · Users & roles · Reports & analytics · Data protection (DSR requests, consents, retention) · Audit log · Settings.
- Help Desk agents do **not** use the Filament admin panel; they use the simpler `/helpdesk` area in the public app with their own restricted permissions (see §7, §8).

---

## 5. Backend architecture (modular domains)

### 5.1 Module map

| Module | Responsibility | Key tables (see `DATABASE_SCHEMA.md`) | Owning agent |
|---|---|---|---|
| **Identity** | Users, phone-OTP and email login, trusted devices, roles/permissions, consents, assisted registration mandates, API tokens | `users`, `otp_codes`, `trusted_devices`, `roles`, `permissions`, pivots, `consents`, `assistance_mandates`, `personal_access_tokens` | 4 |
| **Directory** | Artisan profiles, businesses, members, trade sections, categories, verification, contact preferences | `artisan_profiles`, `businesses`, `business_members`, `trade_sections`, `categories`, `verification_requests`, `verification_documents` | 5 (verification engine: 4) |
| **Marketplace** | Products, services (photo-first), enquiries, contact clicks, reports/flags, (reviews: phase 2) | `products`, `services`, `enquiries`, `enquiry_messages`, `reports`, `reviews` | 5 |
| **Skills** | Apprenticeship opportunities/applications/placements, training providers/programmes/registrations | `apprentice_profiles`, `apprenticeship_*`, `training_*` | 6 |
| **SIWES** | Students, institutions, coordinators, SIWES opportunities, applications, placements, supplementary logbook | `student_profiles`, `institutions`, `institution_coordinators`, `siwes_*` | 6 |
| **Innovation** | Calls/challenges, submissions, showcase, partner organisations | `partner_organisations`, `innovation_opportunities`, `innovation_submissions` | 6 |
| **Content** | Pages, homepage blocks, history entries, timeline events, sources, news, events, leadership, announcements | `pages`, `homepage_blocks`, `history_entries`, `timeline_events`, `sources`, `source_refs`, `news_posts`, `events`, `leadership_profiles`, `announcements` | 7 |
| **Engagement** | Notifications (db/SMS/email/WhatsApp), preferences, delivery log, contact messages | `notifications`, `notification_preferences`, `notification_deliveries`, `contact_messages` | 4 |
| **Platform** | Audit log, search index, analytics aggregates, share links/QR, settings, translations, media, data-subject requests, retention jobs | `audit_logs`, `search_documents`, `analytics_daily`, `search_queries`, `share_links`, `settings`, `translations`, `media`, `data_subject_requests` | 4 |

### 5.2 Internal structure of each module

```
app/Domains/<Module>/
  Models/            Eloquent models (owned by the module)
  Enums/             Status enums incl. state-machine transitions
  Actions/           Single-purpose use cases (e.g. SubmitEnquiry, ApproveVerification, AssistedRegisterArtisan)
  Policies/          Authorisation per model
  Events/ Listeners/ Cross-module communication
  Notifications/     Notification classes (channels chosen via preferences)
  Http/Controllers/  Thin web controllers
  Http/Requests/     Form requests (server-side validation)
  Http/Api/V1/       API controllers + JSON resources
  Livewire/          Interactive components
  Filament/          Admin resources, pages, widgets for this module
  Jobs/              Queued work
```

**Rules**
- All writes go through **Actions**, which validate, authorise, write inside a DB transaction, emit audit entries and dispatch events. Controllers, Livewire components, Help Desk screens, Filament actions and API endpoints call the same Actions, so behaviour is identical everywhere.
- Actions accept an **acting context** (`actor`, optional `on_behalf_of`, `channel` = web / helpdesk / admin / api) so that assisted actions are attributed correctly.
- Status changes go through a **state-machine enum** (`canTransitionTo()`); illegal transitions throw and are never persisted. State machines are documented in `DATABASE_SCHEMA.md` §5.
- Cross-module reads use the other module's public query services; cross-module writes use events (e.g. `VerificationApproved` → Directory updates badge, Engagement notifies the user, Platform re-indexes search and refreshes the Open Graph image).
- Money stored as integer **kobo** with currency code `NGN`; no floating point.
- Public identifiers in URLs are slugs, ULIDs or short share codes, never sequential IDs (prevents enumeration).

### 5.3 Request lifecycle (public write example: submit enquiry)
1. Cloudflare WAF + Turnstile challenge (if risk) → Nginx → Laravel.
2. Middleware: HTTPS, security headers, session, CSRF, locale, rate limiter (`enquiries`), auth / OTP-verified phone check.
3. `StoreEnquiryRequest` validates input; `EnquiryPolicy@create` authorises (not own listing, not suspended, listing published).
4. `SubmitEnquiry` action: transaction → `enquiries` + first `enquiry_messages` row → audit log → `EnquirySubmitted` event.
5. Listeners (queued): notify recipient (in-app + SMS/WhatsApp per preferences, in their language), analytics counter, spam heuristics.
6. Redirect with flash message (POST-redirect-GET).

### 5.4 Photo-first listing flow
1. Artisan (or Help Desk agent on their behalf) taps **Add item** → camera opens.
2. Photo is resized on the phone (≈1600 px, JPEG/WebP) before upload to save data; server re-processes it anyway (§9).
3. Picks a category from an icon grid (trade sections and categories with EN/HA names and icons).
4. Optional: title (pre-filled from category, e.g. "Car alternator"), condition, price (default **Price on request**), short description (or voice-note description: open decision D-16).
5. Listing saved as `pending_review` (unverified sellers) or `published` (verified sellers, if moderation policy allows; D-15). Draft is saved at each step so a dropped connection loses nothing.

---

## 6. Authentication strategy

### 6.1 Approach (per owner direction)

| Aspect | Public users (artisans, traders, customers, apprentices, students) | Institution coordinators, training providers, development partners | Back office (admin panel) |
|---|---|---|---|
| Primary identifier | **Nigerian mobile number** (E.164, `+234…`), validated with libphonenumber | Email (phone also recorded) | Email |
| Login | **Phone + one-time code** by SMS or WhatsApp (user picks; voice call fallback) | **Email + password**; phone OTP optional | **Email + password + mandatory TOTP 2FA** |
| Password | **Optional** (users may add one later to log in without waiting for a code) | Required | Required |
| Sessions | Server-side (Redis); "Keep me signed in on this phone" = **trusted device** for 90 days (rolling) to avoid repeat OTP cost | Standard, 30-day remember-me allowed | 30 min idle / 8 h absolute; no remember-me |
| Step-up | OTP again for sensitive actions (change phone, add payout details in future, delete account, publish first listing from a new device) | Password re-confirm | Password + 2FA re-confirm |
| Recovery | OTP to registered phone; if phone lost: Help Desk-assisted recovery with identity check (logged, cooling-off period, old phone notified) | Email reset link | Super Admin-assisted recovery with second approver |

**Other controls**
- **Password hashing:** Argon2id (`HASH_DRIVER=argon2id`), bcrypt cost ≥ 12 as fallback if the host lacks Argon2 support. Breached-password check on set/change. No composition rules that hurt low-literacy users (minimum length 8).
- **OTP:** 6 digits, hashed at rest, 10-minute expiry, max 5 attempts, 60-second resend cooldown, single use; generic responses (no account enumeration). Abuse controls (SMS-pumping/toll fraud, budget caps) in `SECURITY_DOCUMENTATION.md` §5.
- **Channel choice:** SMS is the universal default; WhatsApp OTP (Meta authentication templates) is offered where enabled because it is often more reliable and can be cheaper; voice call fallback for SMS non-delivery. Driver interface lets the owner change providers without code changes.
- **Cookies:** `HttpOnly`, `Secure`, `SameSite=Lax`; session regenerated on login and privilege change; no tokens in `localStorage`.
- **API (future mobile):** Laravel Sanctum tokens with abilities; same OTP login flow.

### 6.2 Self-service registration flow (phone-first)
1. **"Join Old Panteka Digital"** → choose who you are (icons): Artisan/Technician · Trader/Shop · Customer · Apprentice · Student (SIWES) · Institution · Training provider · Partner. Back-office roles are never self-service.
2. Enter phone number → Turnstile (invisible) → code by SMS/WhatsApp → enter code.
3. Enter name (only required field), pick language (English / Hausa), accept terms and give consents (plain-language, read-aloud-friendly text; §NDPA in `SECURITY_DOCUMENTATION.md`).
4. Role-specific minimal profile (artisan: trade section + one photo; student: institution; etc.). Everything else can be completed later; the dashboard shows a simple "complete your profile" checklist.
5. Roles needing trust (institution coordinator, training provider, development partner) start **unverified** and gain capabilities only after verification.
6. Age gate: date of birth asked for apprentice and student pathways; under-18 users follow the minors flow (guardian consent, restricted visibility; A-05).

### 6.3 Rate limiting (summary; full table in `API_DOCUMENTATION.md` §3.6)
OTP send 3 per 15 min per number, 5/day per number, 10/hour per IP, global daily SMS/WhatsApp budget cap with circuit breaker; OTP verify 5 attempts per code; email login 5/min per email+IP; enquiry creation 10/day per user; registration 5/hour per IP; Help Desk assisted registrations 60/day per agent (configurable).

---

## 7. Assisted registration (Market Help Desk)

### 7.1 Purpose
Many artisans will not register themselves. A **Market Help Desk Agent** (a trained person at a market help desk, e.g. at the OPMDA office or a youth volunteer; staffing is an owner decision D-17) registers artisans and manages their profiles and listings **on their behalf, with their explicit consent**.

### 7.2 Workflow

```mermaid
sequenceDiagram
    participant AR as Artisan (in person)
    participant HD as Help Desk agent
    participant SYS as Platform
    participant PH as Artisan's phone
    HD->>SYS: Start assisted registration (name, phone, trade, photo)
    SYS->>HD: Show plain-language consent script (EN/HA) to read aloud
    HD->>AR: Explains what will be published and why
    SYS->>PH: OTP + short message "Help Desk agent {name} is registering you on Old Panteka Digital. Share this code only if you agree."
    AR->>HD: Gives code (consent confirmation)
    HD->>SYS: Enter code + tick consent items + (optional) photo of signed paper form
    SYS->>SYS: Create user (assisted_by), consent records (method=assisted_otp), assistance mandate, audit log
    SYS->>PH: Welcome SMS/WhatsApp with profile link and how to log in / revoke help
```

### 7.3 Rules
- **Consent evidence (one is required):** (a) OTP sent to the artisan's own phone and read back by the artisan (preferred); or (b) for artisans without a phone they can access at that moment, a signed/thumb-printed paper consent form photographed and stored in the **private** bucket, plus a second-person witness field. Method (b) is flagged for Verification Officer review before the profile goes public.
- **Assistance mandate:** each assisted relationship creates an `assistance_mandates` record (artisan, agent, scope, granted_at, expires_at default 12 months, revoked_at). An agent can act only while a mandate is active and only within its scope (`profile`, `listings`, `enquiries_read`). Enquiry message bodies are **not** in the default scope.
- **Attribution:** every record created or changed by an agent stores `assisted_by_user_id`; every audit entry stores `actor_user_id` = agent and `on_behalf_of_user_id` = artisan.
- **Transparency:** the artisan receives an SMS/WhatsApp notice when their profile is published or materially changed by an agent; `/dashboard/privacy` lists who has helped them and lets them revoke the mandate at any time.
- **Limits:** agents cannot verify profiles (separation of duties: Verification Officers do that), cannot see verification documents after upload, cannot change the artisan's phone number, cannot read enquiry messages unless the scope includes it, and are rate-limited.
- **Oversight:** admin "Help Desk oversight" screen shows registrations per agent, consent method mix, complaints/revocations; sample audits by the DPO.

---

## 8. Authorisation (RBAC)

### 8.1 Model
- Roles and permissions via `spatie/laravel-permission`; a user may hold several roles (e.g. Artisan + Business owner).
- **Permissions** are fine-grained (`listings.publish`, `verification.decide`, …); **roles** are bundles. Code checks permissions and policies, never role names directly.
- **Ownership policies** layer on top: a user with `listings.update` may only update listings they own or belong to (via `business_members`) **or** for which they hold an active assistance mandate.
- **Scoped institution access**: an Institution coordinator sees only students, applications and placements linked to institutions where they have a verified `institution_coordinators` record.
- **Verification-gated capabilities**: some actions require a verified profile (publishing listings without pre-moderation, posting apprenticeship/SIWES opportunities, coordinator endorsements).
- Back-office roles exist only in the admin guard and are granted only by Super Admin (logged, with reason).

### 8.2 Roles

| Role (slug) | Type | Description |
|---|---|---|
| (visitor) | Public, not a stored role | Unauthenticated |
| `customer` | Public | Browses, contacts sellers, sends enquiries, reports content |
| `artisan` | Public | Individual artisan/technician/fabricator profile |
| `business_owner` | Public | Owns or manages a trader/business profile (team via `business_members`) |
| `apprentice` | Public | Applies for apprenticeships; may be a minor |
| `siwes_student` | Public | Tertiary student seeking industrial attachment |
| `institution_coordinator` | Public, verified | SIWES coordinator for a specific institution (scoped) |
| `training_provider` | Public, verified | Publishes training opportunities (certifying body required) |
| `development_partner` | Public, verified | Organisation publishing innovation calls, viewing aggregate reports |
| `help_desk_agent` | Operational (public app, `/helpdesk`) | Registers and manages artisans on their behalf under consent mandate |
| `market_leadership` | Back office | Read-only oversight, aggregate reports, approves leadership/governance/history content |
| `content_editor` | Back office | Pages, news, events, history drafts, homepage, translations |
| `verification_officer` | Back office | Verification queue, document review, review of paper-consent registrations |
| `skills_officer` | Back office | Apprenticeship, SIWES, training, innovation oversight |
| `marketplace_moderator` | Back office | Listing moderation, reports/flags, enquiry abuse |
| `auditor` | Back office | Read-only audit log and reports |
| `data_protection_officer` | Back office | Data subject requests, consents, retention, breach log (person to be named, D-01) |
| `super_admin` | Back office | Full access incl. roles/settings; max 2 accounts + 1 sealed break-glass account |

Help Desk agents sign in with **email/phone + password + 2FA** (they act for others, so they get stronger authentication than ordinary public users).

### 8.3 Permission matrix (back office and Help Desk)

Legend: **F** full · **E** edit/manage · **A** approve/decide · **R** read · **R\*** aggregates only (no PII) · **M** only under an active assistance mandate · — none

| Capability | Help Desk | Leadership | Content Ed. | Verif. Off. | Skills Off. | Mkt Mod. | Auditor | DPO | Super Admin |
|---|---|---|---|---|---|---|---|---|---|
| Admin panel access | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Assisted registration | E | — | — | — | — | — | — | — | F |
| Manage artisan profile / listings on behalf | M | — | — | — | — | — | — | — | F |
| Read enquiries on behalf | M (if in scope) | — | — | — | — | — | — | — | F (logged) |
| Users (view) | Own assisted users | — | — | R (applicants) | R (skills users) | R (listing owners) | R | R | F |
| Users (suspend) | — | — | — | — | E | E | — | — | F |
| Roles & permissions | — | — | — | — | — | — | R | R | F |
| Verification queue & documents | Upload only | R\* | — | A | R (institutions, providers) | — | R (metadata) | R | F |
| Directory profiles | M | R | — | E | — | E | R | R | F |
| Products & services moderation | — | R | — | — | — | A | R | — | F |
| Reports / flags | Create | R\* | — | R | R | A | R | R | F |
| Enquiries (metadata) | M | R\* | — | — | — | R | R | R | F |
| Enquiries (message bodies) | M (if in scope) | — | — | — | — | R (only when reported) | — | R (DSR only) | F (logged) |
| Apprenticeship / SIWES / training | — | R\* | — | — | E/A | — | R | R | F |
| Innovation calls & submissions | — | R | E (publishing) | — | E/A | — | R | — | F |
| Pages, homepage, news, events, announcements, translations | — | R | E | — | — | — | R | — | F |
| History entries, timeline, sources | — | A (sign-off) | E (drafts) | — | — | — | R | — | F |
| Leadership profiles | — | A | E | — | — | — | R | — | F |
| Help Desk oversight (assisted registrations, consent evidence) | Own | R\* | — | R | — | — | R | E | F |
| Reports & analytics | Own stats | R\* | R\* | R\* | R\* | R\* | R\* | R\* | F |
| Audit log | — | — | — | — | — | — | R | R | R |
| Data subject requests, consents, retention | — | — | — | — | — | — | R | E | F |
| Settings | — | — | — | — | — | — | R | — | F |

Super Admin can **read** but not edit or delete audit logs (append-only).

### 8.4 Permission matrix (public roles)

| Capability | Customer | Artisan | Business owner | Apprentice | SIWES student | Inst. coordinator | Training provider | Dev. partner |
|---|---|---|---|---|---|---|---|---|
| Call / WhatsApp sellers, send enquiry, report content | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Manage own artisan profile, share link, QR | — | Own | — | — | — | — | — | — |
| Manage business & members, share link, QR | — | — | Own (owner/manager) | — | — | — | — | — |
| Create products / services (photo-first) | — | Own | Own business | — | — | — | — | — |
| Reply to received enquiries | — | Own | Own business | — | — | — | — | — |
| Grant / revoke Help Desk mandate | — | Own | Own | — | — | — | — | — |
| Post apprenticeship opportunities | — | Own (verified) | Own business (verified) | — | — | — | — | — |
| Apply for apprenticeship | ✓ | — | — | ✓ | — | — | — | — |
| Post SIWES opportunities / review applicants | — | Own (verified) | Own business (verified) | — | — | — | — | — |
| Apply for SIWES | — | — | — | — | ✓ (verified student) | — | — | — |
| Endorse / view SIWES students | — | — | — | — | — | Own institution only | — | — |
| Publish training programmes | — | — | — | — | — | — | Own (verified, certifying body required) | — |
| Publish innovation calls | — | — | — | — | — | — | — | Own (verified; pre-moderated) |
| Submit innovation entries | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — |
| Aggregate stats | — | Own profile/listings | Own business | — | — | Own institution | Own programmes | Platform aggregates (R\*) |

---

## 9. File storage and media

| Aspect | Design |
|---|---|
| Disks | `public_media` (public bucket, served via CDN) and `private_media` (private bucket, **never** publicly addressable). Local disk only in development. |
| Public content | Listing photos, profile photos (with consent), news/event images, CMS images, history images (with licence/credit metadata), generated QR codes and Open Graph images |
| Private content | Verification documents, consent evidence (paper consent photos, guardian consent, leadership publication consent), DSR exports, report exports |
| Private access | Through an authorising controller that checks the policy, writes an audit entry, then redirects to a **signed temporary URL** (TTL 5 minutes). Served with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`. |
| Allowed types | Images: JPEG, PNG, WebP (HEIC from phones converted if supported by the image library at build time). Documents: PDF, JPEG, PNG. **No SVG, HTML, Office macros, archives or executables from users.** |
| Size limits | Images ≤ 8 MB upload (client-side resized first; re-encoded server-side); documents ≤ 10 MB; max 10 images per listing, 20 per gallery (settings) |
| Validation | Extension allowlist + MIME sniffed from file contents + image decode test; filename replaced with UUID |
| Malware scan | Every upload starts `scan_status = pending` → queued ClamAV scan → `clean` (eligible for display) or `infected` (quarantined, user and moderator notified) |
| Image processing | Re-encode (removes embedded payloads), strip EXIF incl. GPS, auto-orient; conversions `thumb` 320w, `card` 640w, `large` 1280w, `og` 1200×630; WebP (+ AVIF if available) with JPEG fallback; low-quality placeholder |
| Rights metadata | `alt_text` (EN/HA), `credit`, `licence`, `rights_confirmed_by`, `is_illustrative` (renders "Illustrative image, not Old Panteka") |
| Retention | Verification documents and paper consent photos purged per retention policy (A-08); see `DATABASE_SCHEMA.md` §7 |

---

## 10. Discoverability: shareable profiles, QR codes, SEO, Open Graph

Goal: give Old Panteka artisans and the market **global recognition**, so profiles and listings must be easy to share and easy for search engines and social platforms to understand.

| Feature | Design |
|---|---|
| Canonical URLs | Human-readable, permanent: `/directory/artisans/{slug}`, `/directory/businesses/{slug}`, `/marketplace/products/{slug}`. Slug changes keep a redirect (`slug_history`). |
| Short share links | `/p/{code}`: 7-character base-32 code (no ambiguous characters), stored in `share_links`; 301 redirect to canonical URL; aggregate click count only. |
| QR codes | Generated server-side (SVG + PNG) for every published artisan, business and listing; error-correction level M; embedded short link. Cached in public bucket. |
| Printable shop poster | `poster.pdf` (A5/A4): name, trade, photo, QR, "Find me on Old Panteka Digital", verification badge if verified, EN + HA text. Generated on demand by owner or Help Desk agent. |
| Share bar | "Share on WhatsApp" (`https://wa.me/?text=` with title + short link), copy link, native Web Share API on supported phones, show QR. |
| Meta tags | Unique `<title>` and meta description per page (auto-generated from fields when empty), canonical link, `hreflang` (en, ha, x-default) once Hausa content exists, `robots` rules (no-index for search results pages with filters, dashboards, helpdesk). |
| Open Graph / Twitter cards | `og:title`, `og:description`, `og:image` (1200×630 generated card with photo, name, trade, "Old Panteka Market, Kaduna"), `og:url`, `og:locale` (+ alternates), `twitter:card=summary_large_image`. WhatsApp and Facebook previews use these. |
| Structured data (JSON-LD, schema.org) | `LocalBusiness` (businesses; address = Old Panteka Market, Kaduna South LGA, Kaduna State, NG), `Product` / `Offer` (price only if given; `priceCurrency` NGN), `Service`, `Event`, `NewsArticle`, `Organization` (the market, once mandate confirmed), `BreadcrumbList`, `WebSite` + `SearchAction`. **Artisan individuals:** `Person` markup only with explicit consent to public profile; no home address or personal phone in markup unless opted in. Never emit `AggregateRating` (reviews off). |
| Sitemaps | Sitemap index + per-type sitemaps, regenerated nightly and on publish; submitted to Google Search Console and Bing Webmaster Tools (owner accounts). |
| Performance for SEO | Same budgets as §14; SSR means crawlers see full content. |
| Multi-currency display (later, D-18) | Prices stored only in NGN kobo. A later `exchange_rates` table (daily rates from a provider, with source and timestamp) can show **indicative** USD/GBP/EUR equivalents labelled "approximate". No multi-currency charging (marketplace is enquiry-only). Not built at MVP. |

---

## 11. Search

| Stage | Approach |
|---|---|
| MVP | **PostgreSQL full-text search** over a unified `search_documents` table (one row per searchable public record per locale), maintained by queued listeners when records are published/updated/unpublished. `tsvector` with weights (title A, tags/category B, body C), GIN index. `simple` dictionary for Hausa (Postgres has no Hausa stemmer), `english` for English. `pg_trgm` for typo tolerance and autocomplete; `unaccent` for diacritics and Hausa hooked letters (ɓ ɗ ƙ ƴ) normalised for matching. |
| Synonyms | Admin-editable synonym list (e.g. Hausa/English/local trade terms: "mai gyaran mota" ↔ "mechanic") stored in `settings`/`translations` and expanded at query time. |
| Visibility | Only `published`, non-deleted, `clean`-media records indexed; unverified items ranked lower; private data (PII, enquiries, applications) **never** indexed. |
| Filters | type, trade section, category, verification level, condition, price band, "has WhatsApp". |
| Ranking | `ts_rank` × verification boost × freshness decay × completeness; exact trigram name match boosted. |
| Autocomplete | `/api/v1/search/suggest` (trigram similarity on titles/names/categories, both languages); cached 10 min per prefix. |
| Logging | Anonymised query log (`search_queries`: text, result count, locale; no user ID) to find zero-result searches and missing trades. |
| Growth path | If p95 > 300 ms or relevance is poor, add **Meilisearch** (self-hosted) via Laravel Scout; `search_documents` maps directly. |

---

## 12. Notifications and click-to-contact

### 12.1 Channels

| Channel | Use | Notes |
|---|---|---|
| In-app (database) | Everything | Always on; bell icon and `/dashboard/notifications` |
| SMS | OTP; critical events (new enquiry, application outcome, verification decision) | Cost per message: per-user and global daily caps; short messages in the user's language |
| WhatsApp | OTP (authentication templates); enquiry alerts and application updates via approved utility templates | **Recommended as a primary alert channel** for artisans who use WhatsApp, opt-in; requires Meta WhatsApp Business Platform account, verified business and template approval (D-02) |
| Voice | OTP fallback only | |
| Email | Institutions, providers, partners, back office; digests | Cheapest channel |

- Users choose channels per category (`notification_preferences`); OTP and security alerts cannot be disabled.
- Every outbound message is logged in `notification_deliveries` (provider, status, cost estimate). SMS/WhatsApp **content** is not stored beyond template key and variables needed for troubleshooting.
- Announcements can target roles; bulk SMS/WhatsApp needs a back-office permission and shows a cost estimate before sending.

### 12.2 Language of messages
Templates exist in English and Hausa; the user's `preferred_locale` decides. WhatsApp templates must be approved per language.

### 12.3 Click-to-contact (Call and WhatsApp alongside enquiries)

| Aspect | Design |
|---|---|
| Buttons | Contact bar on profile and listing pages: **Call** (`tel:+234…`), **WhatsApp** (`https://wa.me/234…?text=` pre-filled "Hello, I saw your {item} on Old Panteka Digital: {short link}"), **Send enquiry** (on-platform thread). |
| Opt-in | Shown only if the profile owner enabled `show_call_button` / `show_whatsapp_button` and the number is OTP-verified. Business can set a separate public business number. Default for assisted registrations: as chosen by the artisan during consent. |
| Anti-scraping | Number not in page HTML; "tap to call/WhatsApp" calls a small endpoint (`POST /contact-reveal/{share_code}`) that returns the link, rate-limited per IP/session, Turnstile challenge on abuse; bots blocked by WAF. Number never in JSON-LD unless the owner opts in to "public business phone". |
| Measurement | Aggregate daily counts per profile/listing (`analytics_daily`: `call_clicks`, `whatsapp_clicks`, `enquiries`) shown in the artisan's dashboard ("12 people tapped WhatsApp this week"). No caller identity stored. |
| Safety | Safety tips shown near contact buttons (meet at the market, inspect before paying, report suspicious sellers). "Report" link always present. |
| Why keep enquiries | On-platform enquiries give a record for disputes, allow Help Desk-assisted replies, work for customers abroad who cannot call Nigerian numbers cheaply, and avoid exposing numbers when the owner prefers privacy. |

---

## 13. Analytics and reporting

| Layer | Design |
|---|---|
| Web analytics | Privacy-friendly, cookie-less, self-hosted (Plausible Community Edition or Umami) **or** server-side aggregate counters only. No advertising trackers, no third-party pixels; no cookie consent wall needed. Country-level visitor counts show **global reach** (a recognition KPI). |
| Product metrics | Server-side events aggregated daily into `analytics_daily` (profile views, listing views, call/WhatsApp clicks, enquiries, share-link and QR scans, applications) by module/section/day. No per-user browsing history. |
| User-facing stats | Artisans/businesses see their own views, contact clicks, QR scans and enquiries in simple visual cards; coordinators see their institution's placement statistics; Help Desk agents see how many people they helped. |
| Leadership / partner reports | Aggregates only (verified artisans by trade section, listings, contacts, apprenticeship and SIWES placements, international visitors). Small-number suppression: cells < 5 shown as "<5". CSV/PDF export, logged. |
| Integrity | Reports show "Platform data as of {date}; reflects registered users only", never presented as market-wide statistics (non-negotiable: no fabricated statistics). |

---

## 14. Caching and performance budget

### 14.1 Performance budget (low-bandwidth Android)

Reference device and network: entry-level Android (2–3 GB RAM), Chrome, throttled "slow 4G / fast 3G" profile.

| Metric | Budget |
|---|---|
| HTML + CSS + JS (compressed), content pages | ≤ 100 KB |
| JavaScript, content pages (no Livewire) | ≤ 20 KB gzipped |
| JavaScript, interactive pages (Livewire + Alpine) | ≤ 80 KB gzipped |
| CSS (purged Tailwind) | ≤ 30 KB gzipped |
| Total first-view weight, listing pages (incl. thumbnails) | ≤ 500 KB; Lite mode ≤ 150 KB |
| Photo upload (after client-side resize) | typically ≤ 400 KB per photo |
| Largest Contentful Paint | ≤ 2.5 s (p75 field data) |
| Interaction to Next Paint | ≤ 200 ms |
| Cumulative Layout Shift | ≤ 0.1 |
| Server response (TTFB), cached / uncached | ≤ 200 ms / ≤ 600 ms |
| Web fonts | System font stack by default; at most one subsetted font supporting Hausa hooked letters (≤ 30 KB) |

Budgets enforced in CI with Lighthouse CI (Agent 9) and checked by Agent 8.

### 14.2 Caching layers

| Layer | What | TTL / invalidation |
|---|---|---|
| Browser | Versioned static assets (hash in filename) | 1 year, immutable |
| Service worker | App shell, CSS/JS, offline page, recently viewed pages | Versioned; network-first for HTML |
| Cloudflare CDN | Static assets, public media, QR codes, OG images | Long TTL; content-addressed URLs |
| Full-page cache | Anonymous GET of public pages (bypassed when session cookie present); varies by locale | 5–60 min per route (§4.3); purged by tag on publish |
| Application cache (Redis) | Taxonomies, settings, homepage blocks, nav counts, search suggestions, translations | 10–60 min; tag-based flush on change |
| Database | Indexes per schema, eager loading (N+1 detection in non-production), pagination everywhere | |
| HTTP | `ETag`/`Last-Modified` on API and public pages | |

---

## 15. Scalability path

| Stage | Trigger (indicative) | Shape |
|---|---|---|
| S1 Launch | Up to roughly tens of thousands of monthly visitors | One VPS: Nginx, PHP-FPM, Postgres, Redis, queue worker, ClamAV. Object storage + CDN. Off-site encrypted backups. |
| S2 Separate data | CPU/RAM > 70 % sustained, DB > 20 GB, or need for managed backups | App VPS + managed PostgreSQL (or dedicated DB VPS) + separate worker VPS |
| S3 Horizontal | Sustained high traffic or uptime SLA required | Load balancer + 2+ stateless app nodes, Postgres read replica, dedicated Redis, Meilisearch |
| S4 Ecosystem | Owner approves mobile app / partner integrations | Mobile app on `/api/v1`, partner API keys, webhooks; USSD for feature phones; multi-currency display |

The app is stateless from S1 (no local file storage in production, Redis sessions), so S1 → S3 is configuration rather than rewrite.

---

## 16. Hosting tiers and indicative costs

> **All prices are INDICATIVE**, based on typical public list prices for comparable services as of late 2026, are **not quotes**, and exclude VAT. USD-billed services are exposed to Naira exchange-rate movement. Agent 9 will obtain real quotes once the owner sets a budget and residency position (D-04).

| Item | Tier 0: Staging | **Tier 1: Launch (recommended)** | Tier 2: Growth | Tier 3: Nigeria-hosted |
|---|---|---|---|---|
| Compute | 1 VPS, 2 vCPU / 4 GB: ~$12–25/mo | 1 VPS, 4 vCPU / 8 GB: ~$25–50/mo | App + worker VPS: ~$50–100/mo | Nigerian data-centre / cloud VPS: price on quotation, typically higher |
| Database | On the VPS | On the VPS (WAL archiving off-site) | Managed PostgreSQL: ~$30–120/mo | Provider-dependent |
| Object storage (public + private) | Small | ~$1–10/mo | ~$5–25/mo | S3-compatible local option if available |
| Off-site backups | n/a | ~$2–10/mo | ~$5–20/mo | Second location required |
| CDN / WAF / DNS | Cloudflare Free | Cloudflare Free (Pro ~$20–25/mo optional) | Cloudflare Pro | Same |
| Transactional email | Free tier | ~$0–20/mo | ~$10–35/mo | Same |
| Error + uptime monitoring | Free tiers | ~$0–30/mo | ~$25–60/mo | Same |
| Domain | — | `.ng` / `.com.ng` via NiRA-accredited registrar (annual, registrar-dependent); optionally a `.com` for international recognition | | |
| **Fixed subtotal (indicative)** | **~$15–30/mo** | **~$30–120/mo** | **~$130–350/mo** | **Quotation needed** |
| SMS / voice OTP (variable) | Test credits | Per-message Naira pricing from Nigerian aggregators; **phone-OTP-first login raises SMS volume**, offset by 90-day trusted devices and WhatsApp OTP where cheaper; owner sets a monthly cap | Same | Same |
| WhatsApp (variable) | — | Per-message pricing set by Meta for Nigeria (authentication / utility categories) | | |

**Residency note.** The NDPA 2023 does not ban hosting outside Nigeria, but cross-border transfer needs a lawful basis and adequate safeguards (see `SECURITY_DOCUMENTATION.md` §9). If the data controller is a government body, government data-hosting guidance may require in-country hosting. Tier 3 exists for that case. Decision D-04.

---

## 17. Integrations

| Integration | Purpose | Candidates (no commitment) | Phase | Notes |
|---|---|---|---|---|
| SMS + voice OTP | Phone login/verification, alerts | Termii, Africa's Talking, other NCC-licensed aggregators | MVP | Driver interface; registered sender ID; DND-compliant transactional route |
| WhatsApp Business Platform | OTP (authentication templates), alerts | Meta WhatsApp Cloud API (direct or via a Business Solution Provider) | MVP (if owner approves, D-02) | Needs verified Meta business, display name approval, EN/HA templates |
| Transactional email | Institution/admin login, digests | Amazon SES, Postmark, Brevo, Mailgun, Zoho ZeptoMail | MVP | SPF, DKIM, DMARC |
| Object storage | Public + private media, backups | Cloudflare R2, Backblaze B2, AWS S3, DigitalOcean Spaces, Nigerian S3-compatible | MVP | Residency per D-04 |
| CDN / WAF / DNS / bot defence | Performance, DDoS, Turnstile CAPTCHA | Cloudflare | MVP | |
| Maps | Market location, section map | OpenStreetMap via Leaflet (click-to-load) | MVP | Respect OSM tile usage policy |
| Malware scanning | Upload scanning | ClamAV (self-hosted) | MVP | |
| QR / PDF generation | QR codes, shop posters | PHP QR library; PDF via a server-side renderer chosen by Agent 9 | MVP | Runs in queue |
| Search engines | Discoverability | Google Search Console, Bing Webmaster Tools | MVP | Owner-held accounts |
| Error tracking | Exceptions | Sentry (SaaS) or GlitchTip (self-hosted) | MVP | PII scrubbing on |
| Uptime / status | Availability alerts | UptimeRobot, Better Stack, or similar | MVP | |
| Web analytics | Privacy-friendly stats | Plausible CE / Umami (self-hosted) | MVP | Cookie-less |
| Backups | DB + media | `spatie/laravel-backup` + pgBackRest or WAL-G | MVP | Encrypted, off-site |
| Identity verification (NIN) | Optional stronger verification | NIMC-licensed verification service providers | Future, D-05 | DPIA first |
| Exchange rates | Indicative multi-currency display | Public FX rate API (TBD) | Future, D-18 | Display only |
| Payments | Optional marketplace payments | Paystack, Flutterwave | Future, D-06 | Enquiry-only at launch |
| USSD | Feature-phone access | Africa's Talking or similar | Future | |

All integrations sit behind contract interfaces (`SmsGateway`, `WhatsAppGateway`, `OtpSender`, `IdentityVerifier`, `ExchangeRateProvider`, `PaymentGateway`) with `log`/`fake` drivers for local and test environments.

---

## 18. Repository and folder structure (with agent ownership)

```
old-panteka-digital/
├── app/
│   ├── Domains/
│   │   ├── Identity/         # Agent 4 (incl. assisted registration, mandates)
│   │   ├── Directory/        # Agent 5 (Verification sub-module: Agent 4)
│   │   ├── Marketplace/      # Agent 5
│   │   ├── Skills/           # Agent 6
│   │   ├── Siwes/            # Agent 6
│   │   ├── Innovation/       # Agent 6
│   │   ├── Content/          # Agent 7
│   │   ├── Engagement/       # Agent 4
│   │   └── Platform/         # Agent 4 (Audit, Search, Analytics, Media, Sharing/QR/SEO, Settings, Privacy)
│   ├── Models/User.php       # Agent 4 only (shared model)
│   ├── Providers/            # Agent 4 (incl. Filament panel provider)
│   └── Support/              # Agent 4 (shared helpers, state-machine base, money, acting context)
├── bootstrap/, config/       # Agent 9 (config files) with Agent 4 for auth/permission config
├── database/
│   ├── migrations/           # Module prefix: *_identity_*, *_directory_*, *_marketplace_*, *_skills_*,
│   │                         # *_siwes_*, *_innovation_*, *_content_*, *_engagement_*, *_platform_*
│   ├── seeders/              # Module-prefixed; reference data only from owner-supplied records
│   └── factories/            # Module agents (fake data for tests only, never seeded to production)
├── resources/
│   ├── views/
│   │   ├── components/, layouts/         # Agent 3 (shared UI incl. contact bar, share bar, SEO head)
│   │   ├── marketplace/, directory/      # Agent 5
│   │   ├── skills/, siwes/, innovation/  # Agent 6
│   │   ├── pages/, news/, events/, leadership/, history/, home/   # Agent 7
│   │   ├── dashboard/        # Agent 3 shell; module partials by module agents
│   │   ├── helpdesk/         # Agent 4 logic, Agent 3 markup
│   │   └── auth/             # Agent 4 logic, Agent 3 markup
│   ├── css/, js/             # Agent 3
├── lang/en, lang/ha          # Agent 3 (UI strings); content translations in DB (Agent 7)
├── routes/
│   ├── web.php               # Agent 4 (includes module route files)
│   ├── web/{module}.php      # Module agents
│   ├── api.php + api/v1/{module}.php   # Agent 4 / module agents
│   └── console.php           # Agent 4 (scheduler)
├── public/                   # Agent 3 (manifest, service worker, icons)
├── tests/, e2e/              # Agent 8 (see note)
├── deploy/                   # Agent 9 (Nginx, Supervisor, deploy scripts, backup config)
├── .github/workflows/ (or equivalent CI)   # Agent 9
├── composer.json, package.json, lock files # Agent 9 only
├── .env.example              # Agent 9
├── design/                   # Agent 2
└── docs/                     # Owners as per AGENT_ASSIGNMENTS.md
```

Note: `AGENT_ASSIGNMENTS.md` gives Agent 8 ownership of `tests/`. Recommendation for the coordinator: Agent 8 delegates `tests/Feature/<Module>/` to each module agent, keeping review rights and ownership of `tests/Security/`, `tests/Architecture/` and `e2e/`.

**Architecture tests** (Agent 8) enforce boundaries: no module writes another module's models directly; controllers do not call `DB::` directly; every model with PII declares a data classification; every translatable content column is registered as translatable.

---

## 19. Localisation (English / Hausa)

Per owner direction, Hausa is part of the data model **from day one**.

| Aspect | Design |
|---|---|
| Content | Every user-facing text column is translatable `jsonb` `{ "en": "...", "ha": "..." }` (via `spatie/laravel-translatable`). Applies to CMS content, taxonomies (trade sections, categories), listings, profiles, opportunities, notifications templates. Adding further languages (e.g. Yoruba, Igbo, French for international visitors) needs no schema change. |
| User-generated text | Stored in the language the user typed; `source_locale` recorded. Machine translation is **not** applied automatically (accuracy risk); an optional "translate" helper for editors is an open decision (D-19). |
| UI strings | `lang/en/*.php`, `lang/ha/*.php`; DB overrides in `translations` table editable by Content Editors. |
| Locale resolution | User preference → session → `Accept-Language` → default `en`. Fallback to English with a small "Not yet available in Hausa" note. |
| URLs | Locale-neutral at MVP; `hreflang` alternates emitted when a page has Hausa content. |
| Typography | Font stack and any web font must render Hausa hooked letters (ɓ ɗ ƙ ƴ) and the apostrophe-y (ʼy). |
| Launch | Hausa UI strings at launch, subject to a qualified translator being engaged (D-03); `FEATURE_HAUSA` flag can hide the switcher if translations are not ready. |
| Search | Both languages indexed (§11). |

---

## 20. Assumptions and open decisions

These are **design assumptions**, not business facts. Each is reversible through settings or flags unless noted.

| ID | Assumption | Design consequence | Related decision |
|---|---|---|---|
| A-01 | The data controller is not yet named; controller name, contact and DPO details are settings shown in the privacy notice. | `settings.privacy.*` | D-01 |
| A-02 | Phone + OTP (SMS/WhatsApp) is the primary public login; password optional; email + password for institutions, providers, partners, Help Desk and back office. | `FEATURE_WHATSAPP_OTP`, trusted devices | D-02 |
| A-03 | Hausa in data model and UI from day one; content translated progressively. | `FEATURE_HAUSA` | D-03 |
| A-04 | Hosting outside Nigeria with Cloudflare is acceptable unless the owner says otherwise; cross-border safeguards documented. | Tier 1 default; Tier 3 available | D-04 |
| A-05 | Minors (under 18) may apply for apprenticeships with guardian consent; their profiles are never public. | `apprentice_profiles.guardian_*` | D-07 |
| A-06 | Verification is manual by Verification Officers using documents and/or OPMDA membership confirmation. NIN off by default. | `FEATURE_NIN_VERIFICATION` | D-05 |
| A-07 | Marketplace is **enquiry-only** + click-to-contact; no payments; price optional ("price on request" default). Enquiries need an OTP-verified phone. | `FEATURE_PAYMENTS` off | D-06 |
| A-08 | Verification documents and paper consent photos kept for validity period + 6 months, then purged; decision metadata kept. | `settings.retention.*` | D-10 |
| A-09 | SIWES: student applies → optional institution endorsement → host accepts → placement → completion. Platform logbook is supplementary, never replaces ITF/institution forms. | `settings.siwes.*`, `FEATURE_SIWES_LOGBOOK` | D-08 |
| A-10 | Trade sections/categories are loaded from OPMDA records supplied by the owner, not invented. | Empty taxonomy until supplied | Gate 1 info #4 |
| A-11 | Reviews/ratings off at launch; reports (flags) on. | `FEATURE_REVIEWS` | D-11 |
| A-12 | Innovation sits under `/skills/innovation`. | Route alias | D-09 |
| A-13 | No profiles of individuals without their consent; businesses may be pre-listed from OPMDA records with a claim flow, subject to DPO review. | `businesses.claimed_at` | D-12 |
| A-14 | Help Desk agents are people appointed by the market/owner, trained, and bound by a confidentiality undertaking; assistance mandates default to 12 months. | `settings.helpdesk.*` | D-17 |
| A-15 | Unverified sellers' listings are pre-moderated; verified sellers publish immediately with post-moderation. | `settings.marketplace.premoderate_unverified` | D-15 |
| A-16 | Call/WhatsApp buttons are off until the profile owner opts in. | `show_call_button`, `show_whatsapp_button` | D-20 |

---

## 21. Decisions requiring owner approval

| ID | Decision | Recommendation | Impact if delayed |
|---|---|---|---|
| **D-00** | Approve the technology stack (§1) | Laravel + PostgreSQL + Filament + Blade/Livewire + light PWA | Blocks Gate 5 planning |
| D-01 | Mandate and legal **data controller**; named **DPO**; written endorsement from market leadership/OPMDA | Name these before any real personal data is collected | Blocks launch (NDPA) |
| D-02 | OTP channels: SMS only, or SMS + WhatsApp; SMS provider; monthly OTP/notification budget cap | SMS + WhatsApp OTP with voice fallback; 90-day trusted devices | Affects cost and UX |
| D-03 | Hausa translator for launch UI strings and key pages | Engage a qualified translator before Gate 6 M2 | Hausa switcher hidden until ready |
| D-04 | Hosting **budget** and **data residency** | Tier 1 unless in-country hosting is required | Blocks Agent 9 quotes |
| D-05 | Verification policy: manual vs NIN; who verifies; badge wording | Manual + OPMDA membership confirmation; NIN only after DPIA | Blocks verification detail |
| D-06 | Marketplace: enquiry-only vs payments | Enquiry-only + Call/WhatsApp for phase 1 | Payments add PCI/fraud scope |
| D-07 | Minimum age and minors policy for apprenticeships | Allow minors only with guardian consent, per applicable law/owner policy; no public minor profiles | Blocks apprenticeship forms |
| D-08 | SIWES details: institutions, approval chain, ITF/logbook requirements | As A-09; confirm with at least one institution | Blocks SIWES detail |
| D-09 | Innovation placement in nav | Keep under Skills Hub | Minor |
| D-10 | Retention periods | As in `DATABASE_SCHEMA.md` §7, reviewed by counsel/DPO | Blocks DPIA sign-off |
| D-11 | Reviews/ratings at launch | Off at launch | None |
| D-12 | Pre-loading business listings from OPMDA records | Businesses only, with claim flow and DPO approval | Launch content volume |
| D-13 | Admin hardening: IP allowlist / Cloudflare Access in addition to 2FA | 2FA mandatory; Cloudflare Access recommended | Minor |
| D-14 | Post-launch maintainer, content team and SLA | Name before Gate 6 completes | Sustainability risk R11 |
| D-15 | Moderation policy for listings (pre- vs post-moderation) | Pre-moderate unverified sellers | Moderator workload |
| D-16 | Voice-note descriptions/enquiries for low-literacy users | Phase 2 (storage, moderation and data cost) | None at MVP |
| D-17 | Help Desk: who staffs it, where, training, paper-consent fallback allowed? | 2–3 trained agents at the market office; OTP consent preferred, paper fallback with review | Blocks assisted registration rollout |
| D-18 | Multi-currency **display** | Later phase; indicative only, labelled approximate | None at MVP |
| D-19 | Editor machine-translation helper | Off; human translation for published CMS content | None |
| D-20 | Default for Call/WhatsApp buttons | Opt-in per profile | Privacy vs reach trade-off |
| D-21 | International domain (e.g. a `.com` alongside `.ng`) for global recognition | Register both; `.ng`/`.com.ng` canonical or `.com` canonical per brand decision | Minor |

# PROJECT DISCOVERY REPORT: Gate 1

**Project:** Old Panteka Digital
**Stage:** Gate 1, Project Discovery & Analysis
**Status:** PENDING APPROVAL
**Date:** 17 December 2026

---

## 0. Directory inspection
- The working directory was **empty**: no source code, no prototypes, no documents.
- **The "project overview document" the brief refers to was not found.** This report is built from the master prompt only.
- Created at Gate 1 (documentation only): `docs/PROJECT_OVERVIEW.md`, `docs/AGENT_ASSIGNMENTS.md`, `docs/PROJECT_DISCOVERY_REPORT.md`.
- No code written, no packages installed, no existing files modified.

## 1. Understanding of the project
Old Panteka Digital is a three-sided ecosystem (commercial, skills development, institutional/administrative) for one of northern Nigeria's best-known informal technology clusters. Its job is to make the market's people, trades, products, skills pipeline and history visible and usable online.

In practice that means:
- buyers can find verified artisans and products;
- apprentices, SIWES students and institutions can get into structured training and attachment workflows;
- market leadership has a credible public face and the administrative tools behind it.

Three things matter more than anything else: credibility (verified data, sourced history, no false certification claims), working well for low-bandwidth mobile users, and being easy for non-technical admins to run.

## 2. Agent assignments
See `AGENT_ASSIGNMENTS.md`. Two agents were run at Gate 1:

- **Agent 1, Research:** preliminary source discovery (results in section 8).
- **Agents 4 and 9, Backend/Deployment:** preliminary architecture options (results in section 6).

I have reviewed both deliverables. Both are marked *preliminary*.

## 3. Project requirements (consolidated)

**Functional:**
- The 19 modules listed in `PROJECT_OVERVIEW.md`.
- Artisan and business registration, profiles and verification.
- Product and service listings with categories; search and filtering; customer enquiries.
- Apprenticeship applications.
- Student and institution registration; SIWES applications and placement workflow.
- Training opportunity management.
- News and events; leadership profiles.
- CMS for every public content area.
- Role-based dashboards.
- Notifications.
- Analytics.

**Non-functional:**
- Secure authentication and RBAC.
- Server-side validation; password hashing; secure uploads.
- Audit logs; backups and recovery.
- Error handling and API protection.
- Responsive design, accessibility and performance.
- NDPA 2023 compliance.

**Content integrity:**
- Every historical claim is sourced and labelled DOCUMENTED, REPORTED or UNVERIFIED.
- Authentic, licensed imagery only.
- Explicit disclaimers that the platform does not award qualifications.

## 4. Proposed website modules (grouped by owner)

| Group | Modules | Owner agent |
|---|---|---|
| Public content | Home, About, History, News & Events, Leadership & Governance | 7 (CMS), 3 (UI) |
| Commercial | Marketplace, Artisan & Business Directory, Innovation & Enterprise, Enquiries | 5 |
| Skills | Skills Hub, Apprenticeship, SIWES & Industrial Attachment, Training & Certification Opportunities | 6 |
| Platform | Auth, User Dashboards, Search, Notifications, Reporting & Analytics, Audit | 4 |
| Back office | Admin Dashboard, CMS, Verification queues | 7 and 4 |

## 5. Proposed navigation

```
Primary nav (each item is its own route):
  /                     HOME
  /marketplace          MARKETPLACE (products, services, categories, item detail, enquiry)
  /directory            ARTISANS & BUSINESSES (search, trade sections, profile pages)
  /skills               SKILLS HUB
      /skills/apprenticeships
      /skills/siwes
      /skills/training
      /skills/innovation      (Innovation & Enterprise; placement to be confirmed)
  /news                 NEWS & EVENTS (/news/:slug, /events, /events/:slug)
  /leadership           LEADERSHIP (and governance)
  /history              HISTORY (timeline, trades, sources)
  /about                ABOUT
  /dashboard            USER DASHBOARD (sign in / register when logged out; role-specific content)

Utility: /search, /login, /register, /privacy, /terms, /contact
Admin (separate, not linked publicly, 2FA): /admin  (path may be obscured)
```

Mobile: a bottom or hamburger nav. Search and Dashboard stay visible at all times.

## 6. Technical approach and dependencies (preliminary, decided at Gate 3)

**Recommended default: Laravel + PostgreSQL + Filament admin + Blade/Livewire, with a light PWA layer.**

Rationale:
- Nigeria has the largest local pool of developers who could maintain it.
- Admin and CMS screens for non-technical staff are quick to build.
- Server-rendered pages stay light on low-end Android phones.
- Mature packages exist for RBAC, audit logs, media handling and backups.
- It runs cheaply on a VPS.

Alternatives:
- **Next.js + Payload CMS:** more app-like, but heavier, and more of it has to be hand-built.
- **Django + Wagtail:** an excellent editorial CMS, but a smaller local talent pool.

**Dependencies to decide:**
- SMS/OTP provider (e.g. Termii, Africa's Talking)
- Email provider
- Object storage (private bucket for verification documents)
- CDN/WAF (e.g. Cloudflare)
- Search (Postgres full-text first)
- Maps (OpenStreetMap)
- Hausa localisation
- Image optimisation
- Upload malware scanning
- Error and uptime monitoring
- Off-site backups

Future and optional:
- Payments
- USSD
- NIN-based identity verification

**Roles (draft):**
- Public: Visitor, Customer, Artisan/Fabricator, Trader/Business Owner, Apprentice, SIWES Student, Institution Coordinator, Training Provider, Development Partner.
- Back office: Market Leadership (read-only/approvals), Content Editor, Verification Officer, Skills/SIWES Officer, Marketplace Moderator, Auditor, Super Admin (2FA required).

## 7. Potential risks

| # | Risk | Mitigation |
|---|---|---|
| R1 | **Historical inaccuracy.** Sources conflict on dates (1967/1969/1970), Kaduna Poly MoU (2017 vs 2021) and fire figures. | Claims register; owner review at Gate 2; publish only verified or clearly labelled content. |
| R2 | **Research access.** Most news, government and NBTE sites are blocked in this environment; no source has been read in full. | Owner supplies PDFs, or the network allowlist is widened. |
| R3 | **Unverifiable scale figures** (e.g. "600,000 youths", "38,000–40,000 artisans"). | Attribute them to the speaker; never state them as fact. |
| R4 | **Implying the platform certifies.** | Data model names the certifying body; disclaimers; wording rules. |
| R5 | **Fake artisans and scam enquiries.** | Verification workflow, reporting, moderation. |
| R6 | **NDPA 2023** (student data, ID documents, possibly minors). | DPIA, consent, data minimisation, privacy policy, named data controller. |
| R7 | **Low bandwidth and low literacy.** | Page weight budget, phone/OTP sign-up, Hausa, icon-led UI. |
| R8 | **OTP delivery and cost abuse.** | Rate limits, CAPTCHA, budget caps, voice fallback. |
| R9 | **Image rights.** No licensed Old Panteka images were found. | Commission photography with releases; mark illustrative images clearly. |
| R10 | **Scope across 19 modules.** | Phased MVP. |
| R11 | **Sustainability.** No named maintainer or content owner yet. | Agree on handover, maintainer and SLA. |
| R12 | **Name confusion.** "Old Panteka" vs "New Panteka" (Kaduna North) vs generic "Panteka" markets elsewhere. | Consistent naming and location data. |
| R13 | **Authority to represent the market.** | Written endorsement from OPMDA or market leadership before launch. |

## 8. Information still required (from the project owner)
1. The **project overview document** referenced in the brief.
2. **Mandate:** who commissions and owns the platform (OPMDA, state government, a company, a partner)? Who is the legal data controller? Is there written endorsement from market leadership?
3. Source documents:
   - the NBTE Compendium 2024/25 (or its Panteka pages)
   - the 1967–1999 manufacturing history thesis (author, institution, PDF)
   - The Sun "Hard Times" (2024)
   - The Nation (2014, 2024)
   - the Time Express (2022) article (none of these could be located online)
   - the Kaduna Polytechnic MoU
4. **OPMDA records:** sections/trade list, shop counts, leadership list (with consent to publish), founding records.
5. **Brand:** existing logo or colours? Preferred domain name?
6. **Photography:** existing licensed photos, or approval to commission a shoot?
7. **Budget and hosting:** monthly budget; must data be hosted in Nigeria?
8. **Sign-up:** phone + OTP, email + password, or both? WhatsApp OTP?
9. **Language:** Hausa at launch or in phase 2?
10. **Verification policy:** manual or NIN-based? Who verifies?
11. **Marketplace scope:** enquiry-only (recommended for phase 1), or payments later?
12. **SIWES:** which institutions take part, the approval chain, and any ITF or logbook requirements.
13. **Post-launch:** maintainer and content-editing team.

### Preliminary research findings (Agent 1, snippets only: NOT for publication)
- **Found:** Blueprint 2017 fire article (blueprint.ng/?p=147351).
- **Found (URL only, blocked):** NBTE Compendium.
- **Found as syndicated copies:** the 2022 "600,000 youths" story. Coverage of the May 2024 groundbreaking exists from Leadership, ThisDay and others, but the Nation copy was not found.
- **Not found:** The Sun "Hard Times", the Nation 2014 article, the thesis, a Kaduna South LGA Panteka page.
- **Reported (not verified):**
  - The May 2024 remodelling is a Kaduna State Government + OPMDA partnership.
  - NBTE reportedly gave Panteka training-centre status and NSQF registration, and encourages Recognition of Prior Learning.
  - A 2025 NAN report says the federal government plans to recognise informal training hubs such as Panteka.
- **1967 vs 1970:** the snippets lean toward 1967/1969 as the start of the informal scrap and second-hand parts cluster, with 1970 possibly the date of the association or formal market place. **This is a hypothesis only, and UNRESOLVED.**
- **Images:** no Wikipedia article and no Creative Commons images found. News photos are copyrighted.

## 9. Proposed development stages

| Gate | Stage | Key deliverables | Status |
|---|---|---|---|
| 1 | Discovery | This report, overview, agent assignments | PENDING APPROVAL |
| 2 | Historical research & content | HISTORICAL_RESEARCH.md, HISTORICAL_REFERENCES.md, claims register, timeline, trade classification, History page draft, image inventory | NOT STARTED |
| 3 | Technical architecture | SYSTEM_ARCHITECTURE.md, DATABASE_SCHEMA.md, SECURITY_DOCUMENTATION.md (draft), API outline | NOT STARTED |
| 4 | UI/UX design | UI_UX_DESIGN_GUIDE.md, sitemap, design tokens, clickable prototype of key pages (desktop/tablet/mobile) | NOT STARTED |
| 5 | Development plan | DEVELOPMENT_ROADMAP.md with milestones, effort, test plan | NOT STARTED |
| 6 | Implementation | Milestones below, each with tests, QA report, preview, and approval | NOT STARTED |

Proposed implementation milestones (to be confirmed at Gate 5):
- **M1 Foundation:** auth, RBAC, admin shell, audit, CI.
- **M2 Public content + CMS:** Home, About, History, News, Leadership.
- **M3 Directory & Marketplace:** registration, verification, listings, enquiries, search.
- **M4 Skills Hub:** apprenticeship, SIWES, training.
- **M5 Dashboards, notifications, analytics.**
- **M6 Hardening:** security, accessibility, performance, QA, deployment prep (no public deployment without approval).

Gates 2, 3 and 4 can run partly in parallel once Gate 1 is approved, because Research, Architecture and Design are independent. Each still needs its own approval.

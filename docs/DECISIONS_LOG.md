# Decisions Log

Records every project-owner approval and decision. Nothing listed as "open" may be treated as decided.

## Gate approvals

| Date | Gate | Decision | Conditions |
|---|---|---|---|
| 17 Dec 2026 | Gate 1: Discovery | **APPROVED** | Proceed to Gates 2–4 in parallel |
| 17 Dec 2026 | Gate 2: Historical research and content | **APPROVED as working draft** | Content marked ⚠ / REPORTED-unconfirmed / UNVERIFIED stays off the live site until verified. Leadership names are not published without consent. |
| 17 Dec 2026 | Gate 3: Technical architecture | **APPROVED** with the Lead Architect's recommendations for D-00 to D-21 | Items that need owner facts (D-01, D-03, D-04, D-14, D-17, D-21) remain open; see below |
| 17 Dec 2026 | Gate 5: Development roadmap | **APPROVED** (M1 authorised) | Owner then asked to **suspend the database work for now**. M1 starts after the presentation. |
| 17 Dec 2026 | Change of priority | **Static website first** (history, activities, news, leadership, contact; no database) for a presentation to the team and the NBTE Executive Secretary on 18 Dec 2026 | Built with the approved Gate 4 design and Gate 2 content, to be upgraded later |
| 17 Dec 2026 | Gate 4: UI/UX design ("Forge & Ledger") | **APPROVED** | Logo is a concept to refine. OPMDA emblem use is subject to written permission. Innovation sits under the Skills Hub (recommended default). Photo shot list approved in principle. |

## Owner confirmations
- 17 Dec 2026: Owner confirmed **Alhaji Nasiru Adamu** as **Chairman**, and supplied an original portrait (`assets/owner-supplied/leader-nasiru-adamu-chairman-original.jpg`, the same person as the earlier portrait 11). This resolves Gate 2 claim conflict C-leadership for the current office. Earlier press references to Alhaji Suleiman Shehu are treated as previous terms; dates of office are still to be supplied.
- 17 Dec 2026: Owner confirmed **Nasiru M. Ladan**, **Deputy Chairman, Old Panteka Industrial and Artisan Association, Kaduna** (portrait 10). To confirm: is this association the same body as OPMDA?
- 17 Dec 2026: Owner confirmed **Abubakar Bala**, **Secretary General, Old Panteka Industrial and Artisan Association, Kaduna** (portrait 9).
- 17 Dec 2026: Owner confirmed **Murtala Usman**, **Financial Secretary** (portrait 8; association not stated).
- 17 Dec 2026: Owner confirmed **Salihu Ibrahim**, **Treasurer, Old Panteka Industrial and Artisan Association, Kaduna** (new photo supplied).
- 17 Dec 2026: Owner confirmed **Muhammad Sani Idris**, **Auditor General**.
- 17 Dec 2026: Owner decision: the Old Panteka Industrial and Artisan Association, Kaduna, and OPMDA are **different bodies**. The website uses the **Industrial and Artisan Association** throughout. The OPMDA emblem has been removed from the site and replaced with the Old Panteka Digital mark. Press reports name OPMDA as the State's partner in the 2024 remodelling, so the site now describes that partner neutrally as "the market community" rather than misattribute it. Contact phone and email are deferred. The unnamed red-background portrait is hidden until a name is supplied.
- 17 Dec 2026: Owner confirmed **Suwaiba Muhammad**, **Women Leader**.

## Owner direction (standing)
- 17 Dec 2026: Users are mostly non-technical and informally educated. The aims are global recognition for Old Panteka and making artisans' work easier. The UI must be international standard and very easy to operate. (Recorded in `PROJECT_OVERVIEW.md`.)

## Decisions adopted by approving recommendations (Gate 3)

| ID | Adopted default |
|---|---|
| D-00 | Laravel 12 + PostgreSQL 16 + Filament + Blade/Livewire + light PWA |
| D-02 | Phone + OTP (SMS; WhatsApp OTP behind a feature flag; voice fallback), 90-day trusted devices, monthly budget cap setting |
| D-05 | Manual verification + OPMDA membership confirmation; NIN off |
| D-06 | Enquiry-only marketplace + click-to-contact; no payments in phase 1 |
| D-07 | Minors only with guardian consent; no public minor profiles |
| D-08 | SIWES flow per assumption A-09; logbook supplementary |
| D-09 | Innovation under `/skills/innovation` |
| D-10 | Retention per `DATABASE_SCHEMA.md` §7, pending counsel/DPO review |
| D-11 | Reviews off at launch; reports on |
| D-12 | Businesses may be pre-listed from OPMDA records with a claim flow (DPO review) |
| D-13 | 2FA mandatory for back office; Cloudflare Access recommended |
| D-15 | Pre-moderate unverified sellers |
| D-16 | Voice-note enquiries deferred to phase 2 |
| D-18 | Multi-currency display deferred |
| D-19 | No machine translation for published content |
| D-20 | Call/WhatsApp buttons opt-in per profile |

## Open: needs owner facts (do not block development; block launch where stated)

| ID | Needed | Blocks |
|---|---|---|
| D-01 | Legal data controller, DPO, OPMDA written endorsement | **Launch** (NDPA) |
| D-03 | Hausa translator and audio voice | Hausa switch visibility (feature flag) |
| D-04 | Hosting budget and data-residency requirement | Staging/production provisioning (M6) |
| D-14 | Post-launch maintainer, content team, SLA | Handover |
| D-17 | Help Desk staffing and location | Help Desk rollout |
| D-21 | Domain name(s) | Staging URL, email sender, SMS sender ID |
| — | Confirmed leadership list, titles, consent; current chairman | Leadership page going live |
| — | OPMDA list of zones/"Lines" and trades | Taxonomy seed data |
| — | OPMDA emblem permission + vector file | Endorsement panel going live |
| — | Missing sources (NBTE Compendium, thesis, The Sun, The Nation ×2, Time Express) or network access | History content verification |
| — | SMS provider account (e.g. Termii) and sender ID | Real OTP delivery (development uses a log driver) |

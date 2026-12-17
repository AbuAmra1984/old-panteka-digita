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

## Website edition 2 (home page refresh), December 2026

- **Photography.** Workshop photographs are authentic images of Old Panteka Market by Kambai Akau, from Wikimedia Commons, licensed CC BY-SA 4.0.
  - Each photo is credited on the image, with a full list at history.html#photo-credits.
  - Captions describe what each photo actually shows.
  - Commons has no photos for agricultural machinery, auto engineering or poultry equipment. Those trade cards use a related Old Panteka metalwork photo, captioned literally. The owner should supply trade-specific photos to replace them.
- **Governor portrait.** The portrait of Senator Uba Sani is "Mal Uba Sani.jpg" from Wikimedia Commons, by Umar A Muhammad, CC BY-SA 4.0. Recommendation: replace it with an official portrait from Kaduna State Government House, with permission.
- **NBTE Executive Secretary.** Prof. Idris Muhammad Bugaje is featured on the home page at the owner's request. He was reappointed in April 2026 according to State House reports.
  - **Owner update:** the Executive Secretary prefers that his photograph not be displayed. NBTE is represented by its logo, supplied by the owner, together with an "NBTE & Old Panteka: a lasting partnership" section.
- **Owner-supplied page "business_panteka_kaduna.html".** This was a draft web page, not a source.
  - Its 5 embedded images are AI-generated: invented signage text, a fake phone number, a Lagos sign. They were **not used**, because they are not Old Panteka.
  - Its claims that are not in published sources were not used, e.g. stipends, the 70/30 practical/theory split, a crèche, CBN/SMEDAN loan access, NSQF Level 5 certification, and named craftsmen with years of experience.
  - Only claims matching verified sources were reflected: the 2021 Kaduna Polytechnic MoU, NSQF registration, and the RPL pathway.
- **News carousel.** Facts were verified from full-text articles: Blueprint 2 Sep 2026, ThisDay 30 Aug 2026, NAN 29 Aug 2025, ThisDay 18 May 2024, NBTE Compendium 2024/25, Daily Trust (training-centre status), and Daily Trust 9 Nov 2023.
  - The NBTE ICT equipment donation rests on a single report (Education Monitor News). It was confirmed by search only; the page itself was not fetched, and the date is unconfirmed.
  - The Leadership "flag-off" article was not readable (blocked by Cloudflare).
- **Chairman.** The home page does not attribute any quotation to the Chairman.
- **Skills Centre record.** The NBTE Skills Centre registry record (106114) was supplied by the owner and is linked as N5. The list of approved trades is not shown until it is confirmed.
- **Press naming discrepancies.** NAN (2025) calls Nasiru Adamu "Panteka National President". ThisDay (2024) and the NBTE Compendium name OPMDA as the State's partner. The site keeps the owner-confirmed naming.

## Website edition 3: compact home page (owner direction), December 2026

- **Owner feedback:** the home page was too long and not engaging, and its photos were too large. The owner asked to see the Governor and the Chairman first, to have link pages instead of long scrolling, and a media slideshow.
- **New home page**, now about 2,800px tall on desktop (was about 8,800px), in this order:
  1. Hero with the Governor and Chairman cards.
  2. Six photo link tiles leading to the inner pages.
  3. Media slideshow side by side with the news carousel.
  4. A compact NBTE partnership strip.
- **New Media page** (media.html, added to the navigation): a photo slideshow and a gallery of all photos.
- **Moved off the home page:** the digital roadmap phases now sit on the About page. The trades grid, workshop gallery and statistics remain on the Trades, Media and History pages.
- **Smaller photos on inner pages:** trade cards use 16:10 images in auto-fitting columns, and gallery rows are shorter.

## Website edition 4: professional finish (owner direction), December 2026

- **No zooming images:** the owner reported that the images were "zooming", so all slow-zoom and hover-zoom effects were removed. The slideshows now cross-fade or slide only.
- **No visible references or notes:** at the owner's request, inline source numbers, "Source" lines, photo credits on images and note boxes were removed from all pages.
  - All sources and the photo credits required by CC BY-SA 4.0 are listed once under "Sources & credits" on the History page, linked from every footer.
  - The research claim register (docs/HISTORICAL_RESEARCH.md) is unchanged, so every statement remains traceable.
- **Wording kept in normal text:** the "we don't award qualifications" point now reads as a plain sentence on the About and Skills pages.

## Association letterhead applied, December 2026

Source: the Association's official letterhead, supplied by the owner (assets kept out of the repository).

- **Name:** "Old Panteka Industrial and Artisans Association, Kaduna", now used site-wide (was "Artisan").
- **Registration:** CAC/IT/No. 9183264.
- **Motto:** "Creativity, Productivity & Self Reliance".
- **Contact details:**
  - Office: No. 65 Old Panteka Market, Enugu Road, Kaduna.
  - Management phones: 08023729125, 08033201227, 08034504006.
  - Email: oldpanteka1@gmail.com.
  - These are now shown on the Contact page, in the footer and in the top bar.
- **Logo:** the Association's O.P.I.A.A logo (cropped from the letterhead) replaces the earlier market-development emblem in the header, footer and favicon.
  - The source is low resolution. A high-resolution original is still wanted.
- **Executive council:** the leadership page now lists all 13 officers as printed on the letterhead. Officers without a photo show their initials.
- **Changes from what the owner told us earlier:**
  - Chairman → **Executive Chairman**.
  - "Abubakar Bala, Secretary General" → **Abubakar Bala Magaji, Assistant Secretary General**. The Secretary General is **Jaafar Usman**.
  - Auditor General → **Auditor**.
  - Full names now used: Nasiru Muhammad Ladan; Salihu Ibrahim Babawo.
  - New officers: Garba Muhammad (Vice Chairman), Aminu Ibrahim (Organizing Secretary), Kabiru Adam (Welfare), Aliyu Ibrahim Yamagi (Youth Leader), Aliyu Abdullahi (P.R.O.).

## Name and motto, December 2026 (owner direction)

- The owner confirmed that the executive titles taken from the letterhead are correct.
- The site name is now **"Old Panteka"**. "Digital" has been dropped from the brand, the page titles, the footer and the body text.
- The Association's motto, **"Creativity, Productivity & Self Reliance"** (exactly as on the letterhead), now appears in three places:
  - under the name in the header,
  - in a motto band under the home-page hero,
  - in the footer.

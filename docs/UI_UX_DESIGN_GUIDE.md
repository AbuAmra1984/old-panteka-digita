# UI/UX Design Guide: Old Panteka Digital

*Connecting Skills, Innovation, Enterprise and Opportunity*

| Item | Value |
|---|---|
| Gate | **4: UI/UX design. PENDING OWNER APPROVAL** |
| Owner of this file | Agent 2 (UI/UX Design) |
| Design language | **"Forge & Ledger"** |
| Prototype | `design/prototype/index.html` (open it in any browser; it works offline with no build step) |
| Styleguide | `design/prototype/styleguide.html` |
| Tokens (source of truth) | `design/prototype/assets/styles.css` → `:root` |
| Screenshots | `design/screenshots/` (1440 px desktop, 390 px mobile, interaction states) |
| Date | 17 December 2026 |

> The prototype is a **design preview only**. It is not the production frontend (Agent 3, Gate 6). All names, prices, figures and listings in it are samples. A yellow-and-black "DESIGN PROTOTYPE" ribbon runs across every page.

---

## Contents
1. Design concept
2. Brand: name, wordmark, mark, endorsement
3. Colour
4. Typography
5. Space, grid, shape, elevation
6. Iconography and pictograms
7. Imagery and photography direction (with shot list)
8. **Designing for non-technical users** (owner direction)
9. Component library
10. Navigation
11. Sitemap
12. Page-by-page layout specs
13. Responsive behaviour
14. Accessibility
15. Hausa and localisation
16. Performance budget
17. Content tone
18. Prototype file map, verification, limitations and decisions needed

---

## 1. Design concept

**Forge & Ledger.** Old Panteka is a place where metal is worked by hand: scrap becomes pots, gates, feeders and machine parts. The platform has to carry two things at once:

- **The forge:** heat, craft, pride of making.
- **The ledger:** trust, verification, sourced history, institutional credibility.

The visual language puts the two together:

| Forge (expression) | Ledger (credibility) |
|---|---|
| **Gear Navy** backgrounds (taken from the OPMDA emblem) lit by **Molten** orange and **Ember** glow, the colour of poured aluminium and arc light | Warm "cast-sand" paper (Ash), firm grids, hairline rules, a mono label face for data, dates, kickers and claim labels |
| Big condensed uppercase display type, stamped like a maker's mark | Calm body type, generous line length control, tables, numbered sections |
| The **"Made in Old Panteka" stamp**: a hallmark for verified makers | **Claim labels** (Documented / Reported / Unverified) and **Verified** badges everywhere trust matters |
| A heritage lattice band inspired by the **Arewa knot** on OPMDA signage | Editorial serif for long-form history and articles |

**What we avoid:** purple/blue SaaS gradients, blob shapes, stock "diverse team" photos, glassmorphism, emoji-led UI, and fake numbers. Ornament is used sparingly: one heritage band per page (above the footer) and one ember glow per dark header.

**Two audiences, two layers** (from owner direction, §8):
- **Showcase layer:** Home, Marketplace, Directory profiles, History, Leadership, News. Editorial, international-standard and English-first, written for buyers, partners, media and diaspora.
- **Workbench layer:** register, sell, enquiries, dashboard, help desk. One task per screen, big pictogram buttons, very few words, minimal typing, voice help.

---

## 2. Brand

### 2.1 Name treatment
- Full name: **Old Panteka Digital**. Always "Old Panteka", never just "Panteka", to avoid confusion with New Panteka (Kaduna North) and other markets (Gate 1, risk R12).
- **Wordmark:** "OLD PANTEKA" in heavy condensed uppercase (display face, weight 900, 80 % width), with "DIGITAL" below it in the mono face, letter-spaced at 0.34 em, in Molten.
- Tagline: *Connecting Skills, Innovation, Enterprise and Opportunity*. Used in the footer, on About, and in social cards. Never inside the header.
- Hausa: the brand name stays untranslated. The tagline will be translated (needs a native reviewer).

### 2.2 Mark (logo direction, concept)
- A **struck metal plate** (navy rounded square) containing one form that reads as both **"O"** (ring) and **"p"** (ring plus descender stem): **O**ld **P**anteka.
- An **ember drop with three sparks** at the corner stands for molten metal and the welding arc.
- Works at 16 px (favicon) and as a single colour (white on navy, navy on white).
- Prototype SVG is inline in every page header. **Status: concept.** A brand designer should refine geometry and spacing, and produce SVG, PNG and favicon sets, before launch.

### 2.3 OPMDA endorsement (owner-supplied emblem)
- The **Old Panteka Market Development Association** emblem (navy gear, welder figure, crossed hammers, "O.P.M") is shown as an **endorsement mark, never merged with ours**:
  - Home endorsement strip: *"In partnership with the Old Panteka Market Development Association"*
  - Footer
  - About
  - Leadership
- The platform palette is **harmonised** with the emblem: Gear Navy = emblem navy, Molten = welder red-orange, Arewa green = OPMDA signage green.
- **Required before launch:**
  - Written permission from OPMDA to use the emblem.
  - The agreed partnership wording.
  - A **vector or high-resolution** emblem. The supplied file is 150×150 px JPEG; it looks soft above 64 px and must not be enlarged.
- In the prototype the emblem is referenced from `assets/owner-supplied/opmda-logo.jpg`. It has not been copied or edited.

### 2.4 "Made in Old Panteka" stamp
- A circular hallmark: brass ring, dashed inner ring, "MADE IN / OLD PANTEKA / VERIFIED MAKER".
- Appears on verified profiles, the hero, printable QR posters and future product tags.
- The stamp is an **earned mark**. It is shown only for help-desk-verified businesses. Agree the issuing rules with OPMDA.

---

## 3. Colour

All ratios were computed with the WCAG 2.1 relative-luminance formula. AA requires 4.5:1 for normal text, and 3:1 for large text (≥24 px, or ≥18.66 px bold) and for UI component boundaries.

| Token | Hex | Role | Key contrast |
|---|---|---|---|
| `--ink` **Gear Navy** | `#0F1A2B` | Text; dark surfaces (header bands, footer, hero) | 15.5:1 on Ash · 17.5:1 on white |
| `--steel` | `#1C2A40` | Raised dark surface, placeholders | white 14.4:1 |
| `--steel-2` / `--steel-3` | `#2C3B54` / `#3D4D66` | Rules and outlines on dark | decorative |
| `--on-dark` | `#E3E6EB` | Body text on navy | 13.3:1 |
| `--on-dark-2` | `#C8CDD6` | Muted text on navy | 10.9:1 |
| `--slate` | `#4F5562` | Muted text on light | 6.6:1 on Ash · 7.5:1 on white |
| `--rule` | `#7A808C` | Input borders, control outlines | 3.97:1 on white (≥3:1 for UI) |
| `--sand` / `--sand-2` | `#E8E0D2` / `#DDD3C2` | Hairlines, alt surfaces, card borders | decorative |
| `--ash` | `#F5F1EA` | Page background ("cast-sand paper") | — |
| `--paper` | `#FFFFFF` | Cards, inputs | — |
| `--molten` | `#C2410C` | **Primary action**, active nav, accents | white text 5.18:1 · as text on Ash 4.60:1 |
| `--molten-deep` | `#9A3209` | Hover/pressed; Molten text on light | white 7.0:1 |
| `--ember` | `#FF7A2E` | Accent **on navy only** (kickers, stats, active icons) | 6.7:1 on navy. **Never on white** |
| `--brass` | `#D9A441` | Heritage accent **on navy only** (stamp, lattice, pending-figure tags) | 7.8:1 on navy |
| `--green` **Arewa green** | `#13703F` | **Verified**, success, WhatsApp/chat action | white 6.15:1 · on Ash 5.46:1 |
| `--arc` | `#0B4FB8` | Links, info, focus ring | 6.6:1 on Ash |
| `--danger` | `#B42318` | Errors | white 6.6:1 |
| `--caution` | `#8A5A00` | Pending, warnings | white 5.9:1 |
| Tints | `--molten-tint #FBE7DC`, `--green-tint #DFF0E7`, `--arc-tint #E3ECFA`, `--caution-tint #FBF0D6`, `--danger-tint #FBE4E1` | Alert and badge backgrounds; text on them uses the full-strength colour | all ≥4.5:1 |

**Rules**
- **One primary (Molten) action per view.** Call buttons are Navy; WhatsApp buttons are Arewa green. That gives three distinct, colour-coded contact actions, and each one also carries an icon and a label (colour is never the only cue).
- Green means "trusted / go" (Verified, success, chat). Do not use it decoratively.
- Ember and Brass never sit on light backgrounds.
- The **back-office (admin) skin** deliberately uses a different palette: cool grey `#EEF0F3`, near-black sidebar `#0B0F14`, blue accent `#4C8DFF`. Staff can always tell they are in the back-office.
- The prototype-only ribbon uses `#FFD23F` hazard yellow. It is reserved for the prototype and the staging flag; production must not use it.

---

## 4. Typography

### 4.1 Families (production: self-hosted, subset, `font-display: swap`)
| Role | Recommended webfont (all OFL/free) | Fallback stack (also used by the prototype) |
|---|---|---|
| Display (headlines, wordmark, prices, stats) | **Archivo** (variable, width axis 62–125; use ~80–85 % width, weights 800–900) | `"Roboto Condensed", "sans-serif-condensed"` (built into Android), `"Arial Narrow", "Helvetica Neue", Arial, sans-serif` |
| Body/UI | **Noto Sans** (best guarantee of Hausa glyphs ɓ ɗ ƙ ƴ ʼ) | `Inter, Roboto, "Segoe UI", Arial, sans-serif` |
| Editorial serif (history, articles, pull quotes) | **Source Serif 4** | `"Noto Serif", Georgia, serif` |
| Mono labels (kickers, dates, claim labels, captions) | **IBM Plex Mono** | `"JetBrains Mono", "Roboto Mono", monospace` |

- **No Google Fonts CDN.** Fonts are self-hosted from our own domain. This avoids a third-party request, which is good for privacy and NDPA, and keeps working on flaky networks.
- **Glyph check (action for Agent 3):** before final selection, confirm that Archivo and IBM Plex Mono contain **ɓ ɗ ƙ ƴ Ɓ Ɗ Ƙ Ƴ** and the Hausa apostrophe ʼ. If not, use Noto Sans Display for Hausa headings, or set `unicode-range` fallbacks.
- Font budget: at most 3 WOFF2 files on first load (Display 900, Body 400/700 variable, Mono 600), about 90 KB total once subset. Serif loads only on History and article pages.

### 4.2 Scale (rem, fluid with `clamp`)
| Token | Size | Use |
|---|---|---|
| `--t-4xl` | 38 → 76 px | Page H1 (uppercase, condensed, -1.5 % tracking) |
| `--t-3xl` | 32 → 52 px | Section H2 |
| `--t-2xl` | 26 → 36 px | Sub-section, flow questions ("big-q"), feature titles |
| `--t-xl` | 22 → 26 px | Card titles (large), tile labels |
| `--t-lg` | 20 px | Lede, card titles, prices |
| `--t-md` | **17 px desktop / 16 px mobile** | Body (never smaller for reading text) |
| `--t-sm` | 15 px | Meta, hints, captions |
| `--t-xs` | 13 px | Badges, table headers. **Never for sentences** |

Line-height is 1.6 for body and about 1.05 for display. Reading measure is capped at 60–68 characters (`max-width: 68ch`).

---

## 5. Space, grid, shape, elevation

- **Spacing scale (4 px base):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 (`--s-1` to `--s-9`). Sections use 64 px vertical padding on desktop and 48 px on mobile.
- **Grid:** 12 columns, max width **1240 px**, gutter `clamp(16px, 4vw, 40px)`, 24 px column gap. Common splits:
  - 7/5 (hero)
  - 5/7 (story, enquiry)
  - 8/4 (profile, dashboard)
  - 3/9 (history with in-page nav)
  - 280 px sidebar + fluid (listings with filters)
- **Radius:** 4 px for controls and placeholders, 8 px for cards and modals, pill for chips and badges. The geometry stays deliberately tight and "machined"; no large rounded blobs.
- **Elevation:** cards are flat with a 1 px Sand border. Hover adds `--shadow-2`. Modals and drawers use a navy scrim at 60–65 %. No permanent drop shadows (they cost paint time on low-end devices).

---

## 6. Iconography and pictograms

- **Style:** an original 24 px line set, 1.75 px stroke, round caps. It is shipped as an inline SVG `<symbol>` sprite; production should serve it as one cached `icons.svg`.
- **57 icons** in total, all shown on the styleguide page:
  - 48 UI icons: home, market, people, skills, news, history, shield, search, phone, chat, camera, tag, verified, pin, speaker, globe, qr, share, agent, and others.
  - **9 trade pictograms**: weld, pot, anvil, hammer, gear, recycle, car, coop (poultry), tray (bakery tins).
- **Icons never appear without a text label** in navigation or primary actions. The only exceptions are the search and close buttons, which have `aria-label`s and are universally understood.
- **Trade pictograms are the primary way into categories** on Directory, Sell and Assisted registration (tap a picture, not a dropdown).
- The chat icon is generic. Do not use the WhatsApp trademark logo unless Meta's brand guidelines are followed. The label "WhatsApp" is fine.

---

## 7. Imagery and photography direction

### 7.1 Rules (non-negotiable)
1. **No photo from another market, a stock library or AI generation may be presented as Old Panteka.**
2. Until commissioned photos exist, every image slot shows a **labelled placeholder**. It has a dark hatched panel and a mono caption reading "PHOTO PLACEHOLDER — to be commissioned: …".
3. Every identifiable person needs a signed release. Minors (apprentices under 18) need guardian consent, or the shot must be non-identifiable.
4. Owner-supplied portraits (Leadership page) carry a **"Consent pending"** tag until consent is recorded. They are cropped with CSS (`object-fit`/`object-position`) only. Two phone screenshots (portraits 09 and 10) are cropped so the status and navigation bars are hidden. The Ramadan greeting card is cropped to the face, and an original photo without overlay has been requested.
5. **Not used anywhere:** `tiktok-still-*`, `evidence-video-still-*`, and the Saddeeq business flyer and its contact details. Owner direction: research evidence only.

### 7.2 Photographic style
- Documentary, available light; warm skin tones correctly exposed (not underexposed against bright windows).
- **Hands and process first**, faces with consent: the pour, the strike, the bead of a weld.
- Hero frames have dark, low-key backgrounds so white and ember type can sit on top. Product shots use plain neutral backgrounds, taken in daylight.
- No fake "lens flare" sparks or heavy filters. Real sparks are fine with safe shutter settings and PPE visible.
- **Safety:** show PPE (masks, gloves, boots) where it is used. Never glamorise unsafe practice, especially with young apprentices.

### 7.3 Shot list (commission). Cross-reference: Agent 1's image inventory (Gate 2) records rights and status for each item.
| # | Shot | Used on |
|---|---|---|
| S1 | Molten aluminium poured into sand moulds (hero, landscape plus 4:5 crop) | Home hero |
| S2 | Master blacksmith at the anvil: hands, sparks, PPE | Home story, History |
| S3 | Apprentice welding a frame, mask down (adult, or guardian consent) | Home story, Skills |
| S4 | Wide view of a market line at dusk (e.g. Tinker Line), signage readable | Home story, History |
| S5 | Market help desk registering an artisan (consented) | News, About, Assisted |
| S6 | Product set on neutral background: feeders, battery cage, incubator, bread tins, pots, hoe heads | Marketplace samples, seller photo guide |
| S7 | Workshop cover photo template (shop front with sign) | Profile cover (example for sellers) |
| S8 | SIWES student with supervisor (institution consent) | SIWES |
| S9 | Prototype machine under test | Innovation |
| S10 | Official leadership portraits, plain background, no overlays | Leadership |
| S11 | Archival photos and documents (licensed only) | History |
| S12 | Details: tools, moulds, scrap sorting, finished goods stacked | Section breaks, social |

**Seller photos** come from artisans' own phones. The Sell flow gives three tips (daylight, plain background, whole item in frame) and compresses images on the device before upload.

---

## 8. Designing for non-technical users

*From the owner's direction: most market users are not tech-savvy and have little or no formal education, and only a few are. The goals are (1) **global recognition** for Old Panteka and (2) **making artisans' and traders' daily work easier**. The interface must look international-standard **and** be very easy to operate.*

### 8.1 Principles
1. **Two layers.** Showcase pages are editorial and world-class. Workbench flows (register, sell, enquiries, dashboard) are radically simple. Visitors should never be shown the workbench, and artisans should never be forced through the showcase.
2. **One task per screen.** Each step asks one question with a large heading ("Your phone number", "What is it?", "Price"), and a **step indicator** (segmented bar with word labels) shows progress.
3. **Tap, don't type.** Wherever possible, choices are **pictogram tiles** at least 120 px tall (trade, role, price type), chips (unit, language) or pickers (market line). Free text is optional and suggested ("Poultry feeder").
4. **Big targets.** All controls are ≥ 44 × 44 px. Artisan flows use 56–64 px buttons and 60 px numeric inputs (`--tap: 48px`; `.btn-lg` 60 px; OTP boxes 54×64).
5. **Icon + label, always.** Pictograms carry meaning for low-literacy users, and the label makes them unambiguous.
6. **Few words.** Headings are 2–5 words, and hints are a single sentence. Use plain verbs: "Take a photo", "Send code", "Call", "WhatsApp".
7. **Voice and audio help.** A **Listen** button sits in the utility bar on every page, and **"Listen in Hausa"** pills sit on every workbench step:
   - Each one plays a short recorded explanation (Hausa or English) of that page or step.
   - "Read them to me" on Enquiries reads new messages aloud.
   - "Say it" (voice note) offers an alternative to typing a listing name.
   - Hook spec for Agent 3: `data-listen="{page|step-id}"` maps to a CMS-managed audio clip (Opus or AAC, 15–45 s, 16–32 kbps, ≤ 120 KB, lazy-loaded only on tap).
8. **Phone-first identity.** Sign-up and sign-in are one flow: phone number → 6-digit SMS code (with a **voice-call** fallback) → "What brings you here?" (4 pictogram tiles) → name. There are no passwords for public users, and email is optional.
9. **Photo-first listing.** Take photo → choose trade (pictograms) → set price **or "Call for price"** → done. That is four screens, about one minute. The success screen offers "Share on WhatsApp".
10. **Call and WhatsApp everywhere.** Every listing, profile and enquiry offers **Call** (navy) and **WhatsApp** (green) as the main actions. On mobile they also sit in a **sticky contact bar**. The seller's number is revealed on tap; this is logged and rate-limited against scraping.
11. **Dashboard home = 4 big tiles:** **My listings · Enquiries · My profile · Help**, plus a full-width **"Add something to sell"** camera banner above them. Counts appear as orange badges. Nothing else competes on the first screen.
12. **Assisted onboarding (help desk).** A market help-desk officer can register an artisan on their behalf (`assisted.html`; queue in `admin.html`):
    - Four steps: Person → Business (trade pictograms, market line, shop number) → Photos (with "officer visited in person", which enables Verified) → **Consent**.
    - At the Consent step the officer reads aloud, or plays, what will be published, then the artisan confirms with an SMS code sent to **their own phone**.
    - The account carries a purple **"Desk-registered"** badge in the back-office and is audit-logged ("Registered by: officer, desk").
    - The artisan sees "Registered by the help desk" on their dashboard and can take over the account at any time.
13. **Forgiving errors.** Messages are plain language and say how to fix the problem ("Code expired — request a new one"). The resend countdown is shown; the voice-call option appears after one failed SMS. Nothing is lost when going back a step.
14. **Bottom bar on mobile:** Home · Market · Search · Skills · **Me**. Fixed position, icon plus label, 64 px tall. It is the main way phone users navigate.
15. **Trust made visible:** Verified badge (green, checked shield), "Visited & verified by help desk · [date]", "Report a problem" link, and a deposit-safety hint on product pages.

### 8.2 Global-recognition features
- **Showcase artisan profile:**
  - Cover photo, large name, trade and line, Verified badge, the "Made in Old Panteka" stamp, Call/WhatsApp/Share.
  - Tabs: Work · About · Apprentices & SIWES.
  - A **printable QR poster (A5)** for the shop front.
  - Shareable URL: `/directory/{slug}`, with Open Graph image generated from the cover and stamp.
- **"Made in Old Panteka" storytelling:** a home story band, maker stories in News, and the stamp on verified profiles.
- **English-first, international copy:** no unexplained local acronyms ("SIWES (industrial attachment)" on first use). Prices in ₦, with currency conversion only as phase-2 information.
- **Trust and credibility:** OPMDA endorsement slot, claim labels on History, named certifying bodies on Training.

---

## 9. Component library
Every component below is live in `styleguide.html` and in context on the pages.

| Component | Variants and states | Spec notes |
|---|---|---|
| **Button** | Primary (Molten), Dark, Ghost, Ghost-light (on navy), **Call** (Navy + phone icon), **WhatsApp** (green + chat icon), Text link, Disabled; sizes sm 44 / md 48 / lg 60; block | 2 px border, 4 px radius, 700 weight; hover darkens; focus = 3 px white + 3 px Arc ring; disabled = Sand bg, Slate text, `not-allowed` |
| **Input / select / textarea** | Default, focus (Arc border + tint ring), error (Danger border + message with icon), hint | 48 px min height; label always visible above (no placeholder-as-label); phone input has a fixed **+234** prefix; `inputmode="tel"`/`numeric` |
| **OTP input** | 6 boxes (4 in assisted flow) | 54×64 desktop, 46×58 mobile; mono 26 px; auto-advance; paste-all supported (dev) |
| **Choice tile** | Default, hover, selected (Molten border, tint, ✓ disc), as link or toggle | ≥120 px tall; pictogram 40 px + label; `aria-pressed` |
| **Chip** | Off/on (Navy fill) | 44 px; multi-select filters and quick picks |
| **Badge** | Verified (green), Pending (caution), New, Info, Neutral, Danger, **Desk-registered** (purple), **Sample** (prototype only) | Pill; icon + text; never colour-only |
| **Claim label** | Documented (green) · Reported (Arc) · Unverified (caution outline) · *pending figure* (dashed) | Mono uppercase; attached inline to every historical claim |
| **Product card** | Image 4:3, badges overlay, trade line, title, seller + line, price or "Call for price", WhatsApp "Ask" | Whole card clickable; action stays separately focusable |
| **Artisan card** | Avatar/initials or logo, trade, name, description, line, Verified, listing count, Call/WhatsApp footer | |
| **Service card** | Same as product card with "Quote on visit" pricing and "Made to order" chip | |
| **News card** | Image 16:9 (optional), mono date/category, title, standfirst | Feature variant uses `--t-2xl` title |
| **Event card** | Navy date block (day + month), category, title, venue/time | Collapses to a horizontal date strip on mobile |
| **Training/opportunity card** | Type badge, title, `dl` meta (provider, duration, cost, start), **certifier box** ("Certificate issued by: …") | Certifier box is mandatory when any certificate is mentioned |
| **Leader card** | 4:5 portrait (CSS crop), name, role (caution colour while pending), consent tag | |
| **Stat tile** | Label, value, delta or *pending figure* | Public stats show "—" plus "verified figure pending" until confirmed |
| **Dash tile** | Pictogram 52 px, label, one-line sub-label, count badge | 184 px desktop / 156 px mobile |
| **Big add banner** | Camera disc + "Add something to sell" | Full width, Molten |
| **Enquiry row** | New/Replied badge, name, message, time, Call + WhatsApp / Mark done | Stacks on mobile |
| **Filters panel** | Fieldsets with legends (Type, Trust, Price, **Market line**, Offers, Language) | Sticky on desktop; toggled by "Filters" button ≤1099 px |
| **Tabs** | `role=tablist` (in-page) or nav tabs (route links with `aria-current`) | 52 px; Molten underline |
| **Pagination** | Numbers, current (Navy), next arrow | 44 px squares |
| **Alert** | Info, Success, Warning, Danger | Left 4 px bar + icon + bold title + text |
| **Disclaimer** | 2 px Navy frame + certificate icon | Used for certification and data-protection statements |
| **Empty state** | Dashed frame, icon, headline, help text, next action(s) | Always offers a human route ("Ask the help desk") |
| **Modal** | Title, close, body, ≤2 actions | Esc/scrim close; focus moves in; one decision per modal |
| **Table** | Header row on Ash, 12/14 px padding, hover | Wrapped in horizontal scroller; min width 640 px |
| **Stepper** | 3–4 segments with word labels | Done/current = Molten |
| **Photo drop** | 104 px camera disc, dashed frame | Opens camera first (`capture="environment"`), gallery second |
| **Audio hint** | Pill with speaker icon | Arc tint; plays recorded clip |
| **Placeholder** | Dark or light, icon, caption | Caption always says what must be commissioned |
| **QR card** | QR + "Print this QR for your shop" + Download poster | Prototype QR is illustrative only |
| **Stamp** | "Made in Old Panteka" hallmark | Verified profiles only |

---

## 10. Navigation

**Desktop header (≥1100 px):**
- Utility bar (Navy, 44 px):
  - left: location · help-desk number · **Listen**
  - right: Sell on Old Panteka · Sign in · **EN | HA** switch
- Main header (white, 76 px, sticky):
  - left: logo
  - centre: Marketplace · Artisans & Businesses · Skills Hub · News & Events · History · Leadership · About (Home = logo)
  - right: Search (icon button) · **Account** (Molten)
- Active item: Molten underline and Molten-deep text with `aria-current="page"`.

**Tablet (600–1099 px):** the utility bar stays. Main nav collapses to a **Menu** button that opens a right-hand **drawer** (88 vw, max 380 px; 56 px rows with icons; Search; My account; Sign in/Register).

**Mobile (<600 px):**
- Utility bar shows Listen + EN|HA only.
- Header (64 px): logo · Search · Menu.
- **Bottom bar:** Home · Market · Search · Skills · Me. This keeps Search and Dashboard always visible, as the Gate 1 navigation section requires.
- Product and profile pages add a **sticky Call/WhatsApp bar** above the bottom bar.

**Footer:**
- Heritage lattice band.
- Navy panel with four columns: brand + tagline + OPMDA endorsement; Explore; Skills Hub; Platform (sign in, sell, contact/help desk, privacy NDPA, terms).
- Base row: copyright and placeholder notice.

**Breadcrumbs:** on every page below level 1 (light variant on light pages). Mobile wraps them; they are not truncated.

**Admin:** a separate shell, **never linked in public navigation**:
- Dark sidebar grouped Queues / Content (CMS) / Data.
- Top bar with environment flag, notifications, role and 2FA status, sign-out.
- At ≤1099 px the sidebar becomes a toggled panel.
- In the prototype it is reached only from the prototype ribbon.

---

## 11. Sitemap

```
/                                   Home                                  index.html
/marketplace                        Marketplace listing (+category, filters)  marketplace.html
/marketplace/{category}             Category listing                       (marketplace.html, chip state)
/marketplace/{slug}                 Product/service detail + enquiry       product.html
/directory                          Artisans & Businesses (trade tiles, filters by line)  directory.html
/directory/{slug}                   Artisan/business profile (showcase, QR)  profile.html
/skills                             Skills Hub overview + Apprenticeships   skills.html (#apprenticeships)
/skills/apprenticeships             Apprenticeship list/apply              (skills.html#apprenticeships)
/skills/siwes                       SIWES & industrial attachment          siwes.html (#institutions)
/skills/training                    Training & certification opportunities training.html
/skills/innovation                  Innovation & enterprise (placement TBC) (skills.html#innovation)
/news                               News listing                           news.html
/news/{slug}                        Article                                article.html
/events                             Events listing                         events.html
/events/{slug}                      Event detail                           event.html
/history                            History (origins, timeline, trades, voices, sources)  history.html
/leadership                         Leadership & governance                leadership.html
/about                              About, principles                      about.html
/contact                            Contact & help desk                    (about.html#contact)
/privacy  /terms                    Legal                                  (about.html#privacy, #terms)
/search                             Global search                          search.html
/login  /register                   Phone-first sign-in/register (one flow) login.html
/dashboard                          User dashboard (role-specific)          dashboard.html (artisan | student views)
/dashboard/listings/new             Photo-first listing flow               sell.html
/dashboard/enquiries                Enquiries                              (dashboard.html#enquiries)
/dashboard/profile                  Edit profile, QR poster                (profile.html as preview)
/desk/register                      Assisted registration (help-desk officer role)  assisted.html
/admin  (separate; path may be obscured; 2FA)   Back-office            admin.html
   /admin/verification · /admin/assisted · /admin/moderation · /admin/siwes
   /admin/content (news, events, history + claims register, leadership) · /admin/users · /admin/listings · /admin/audit · /admin/settings
```

Dashboards by role (same shell, different tiles):

| Role | Tiles |
|---|---|
| Artisan/Trader | Listings · Enquiries · Profile · Help |
| Customer | Saved · My enquiries · Help |
| Apprentice | My application · Host · Help |
| SIWES student | Placement · Weekly check-in · Training · Help |
| Institution coordinator | Students · Approvals · Reports |
| Training provider | Courses · Applicants |

---

## 12. Page-by-page layout specs

> Desktop is described first; mobile changes are in brackets.

**Home** (`index.html`)
1. Hero (Navy, 7/5):
   - kicker, H1 "Made by hand. Made in Old Panteka.", lede
   - **big search** ("What do you need made or fixed?") plus 5 quick-search chips with pictograms
   - right: hero placeholder (S1) with the rotated "Made in Old Panteka" stamp
   - [Mobile: single column; search button full width.]
2. Endorsement strip: OPMDA emblem and wording, with trust badges (Verified · Call or WhatsApp · EN·HA).
3. **"I want to…" paths:** Buy or order · Find an artisan · Learn a trade · Sell my work (4 → 2 → 1 columns).
4. Trades index: 6 trade tiles with pictograms, marked as a draft classification.
5. Marketplace "Made this week": 4 product cards.
6. "Made in Old Panteka" story (Navy, 5/7), with stats showing *pending figures* and three placeholders (S2–S4).
7. Meet the makers: 3 artisan cards.
8. Skills Hub band: certification disclaimer plus 4 tiles.
9. News & events: feature article plus 2 event cards and 1 news card.
10. Artisan CTA (Navy): register with phone · help desk · Listen in Hausa.

**Marketplace listing** (`marketplace.html`)
- Navy page head with breadcrumb, H1, lede ("enquiry-only, no online payments") and search.
- Category chips with pictograms.
- 280 px **filters** (Type, Trust, Price incl. "Call for price", **Market line**: 1st Line, Tinker Line, others pending OPMDA) plus a 3-column card grid.
- Toolbar (count, sort), pagination, empty-state example.
- [≤1099: filters behind a "Filters" button; 2 columns, then 1.]

**Product detail + enquiry** (`product.html`)
- 2 columns: gallery (main 4:3 plus 4 thumbs) | badges, trade, title, price, description, **buy box** (Call + WhatsApp large, "Send an enquiry" modal, safety hint), spec list, seller strip.
- Enquiry section (5/7): reassurance list | form (name, phone with +234, need chips, optional message, quantity with error example, consent, Send).
- "More from this maker" row.
- [Mobile: sticky Call/WhatsApp bar.]

**Directory listing** (`directory.html`)
- Page head with search.
- **Trade pictogram tiles** (tap to filter).
- Filters: Market line, Verified, Offers (takes apprentices, SIWES host, delivers outside Kaduna, export-ready), Language.
- Artisan cards with Call/WhatsApp.

**Artisan profile, showcase** (`profile.html`)
- Full-bleed cover (S7).
- Navy identity band: avatar/logo, breadcrumb, trade · line kicker, H1 name, owner and languages, Verified, Call/WhatsApp/Share, stamp.
- Tabs: Work & listings · About (voice-note-transcribed bio, consented quote) · Apprentices & SIWES.
- Aside: Contact card, Trust card, **QR poster card**.
- [Mobile: stamp hidden; sticky contact bar.]

**Skills Hub** (`skills.html`)
- Page head; section nav tabs (Overview · Apprenticeships · SIWES · Training · Innovation).
- **"I am…" 4 role tiles.**
- Apprenticeships (5/7): 3-step explainer with Listen | opportunity cards (host, duration, age with guardian consent, line) plus "leave my number" empty card.
- **Certification disclaimer.**
- Innovation band.

**SIWES** (`siwes.html`)
- Four-step placement timeline (Student → Institution → Host → During), aside with application form (institution, course, dates, then phone).
- NDPA data notice; institutions band with pending stats; ITF/institution assessment disclaimer.

**Training** (`training.html`)
- Disclaimer at the top: "Who issues the certificate?"
- Opportunity cards, each with a **certifier box** naming the certifying body (e.g. an NBTE-recognised centre). Types: short course, RPL, workshop.

**News listing** (`news.html`)
- Tabs News | Events, category chips, feature plus three side items, 3-column grid, pagination.

**Article** (`article.html`)
- 860 px header, Listen, 16:9 image, **720 px serif body**, pull quote, **Sources** box with claim label, WhatsApp share.

**Events** (`events.html`) and **Event** (`event.html`)
- Event list of date-block cards plus an empty state.
- Event detail: 8/4 split with logistics card ("I will attend", add to calendar).

**History** (`history.html`)
- Page head plus heritage band, then a **"Layout only — no verified history yet"** warning explaining the claim labels.
- 3/9 split: sticky "On this page" nav | numbered sections:
  1. Origins
  2. Timeline (year column shows "[Year] Under verification"; each event carries a claim label)
  3. The trades (3:4 placeholders)
  4. Voices (serif pull quote + audio)
  5. Sources (numbered references + corrections contact)
- **No dates or facts are shown until Gate 2 is approved.**

**Leadership** (`leadership.html`)
- Consent warning, then the OPMDA emblem row.
- 4-column leader grid:
  - Owner-supplied portraits with **Consent pending** tags.
  - "Hon. Alh. Nasiru Adamu — title pending confirmation" for the Ramadan-card crop.
  - "Name pending confirmation" for the other portraits.
  - "Leader name — pending consent" placeholders.
- Governance band: text plus an office/holder/term table, all pending.
- Note: sources disagree on who is chairman (see `assets/owner-supplied/README.md`); the design leaves every title blank until confirmed.

**About** (`about.html`)
- Three pillars (Commerce, Skills, Institution); "What we promise" principles; OPMDA endorsement.
- **Contact & help desk** (#contact) with form; Privacy (#privacy) and Terms (#terms) summaries.

**Login/Register** (`login.html`)
- Three flow cards: Phone → Code → "What brings you here?" plus name.
- Help-desk alternative alert.
- In production each step is its own screen.

**Sell** (`sell.html`)
- Four flow cards: Photo → Trade → Price → Done (share on WhatsApp / add another).

**User dashboard** (`dashboard.html`)
- Navy greeting band ("Sannu, welcome back") with Verified badge.
- Prototype-only role switch (Artisan / Student).
- **Artisan view:**
  - Big add banner and the **4 tiles**.
  - New enquiries with Call/WhatsApp and "Read them to me".
  - Aside: profile-completeness meter plus "Print my QR poster", and the "Registered by the help desk" notice.
- **Student view:**
  - Placement-confirmed alert and 4 tiles (Placement, Weekly check-in, Training, Help).
  - Attendance table.
  - ITF/institution disclaimer.

**Assisted registration** (`assisted.html`)
- Officer-mode band; four flow cards (Person, Business, Photos, Consent with SMS code); audit note.

**Admin dashboard** (`admin.html`): separate back-office skin.
- Sidebar: Overview; Queues (Verification 7, Assisted sign-ups 3, Reports 2, SIWES); Content (News & events, History & claims register, Leadership); Data (Users & roles, Listings, Audit log, Settings).
- Top bar: STAGING flag, notifications, officer role and 2FA status, sign out.
- Body:
  - 4 KPI stat tiles.
  - Verification queue table (source "Self" vs "Desk", evidence, status, action).
  - Enquiries bar chart.
  - Assisted sign-ups awaiting artisan SMS confirmation.
  - Content awaiting approval with claim status.
  - Audit log.
- It is designed for **Filament** (Gate 1 recommendation), so it maps onto Filament's tables, stats widgets and navigation groups, themed with these tokens.

**Search** (`search.html`)
- Search field; voice search and photo search (phase 2) hooks; result-type tabs; mixed results with highlighted terms.

---

## 13. Responsive behaviour

| Breakpoint | Width | Behaviour |
|---|---|---|
| Desktop wide | ≥1280 | Full nav at 14.5 px; 12-column grid at 1240 max |
| Desktop | 1100–1279 | Nav items tighten (13.5 px, 7 px padding) |
| Tablet | 600–1099 | Drawer menu; hero stacks; grids 4→2, 3→2; filters behind a button; PDP/story/feature stack; profile stamp hidden; dashboard tiles 2×2; admin sidebar toggles |
| Mobile | <600 | Bottom bar; body 16 px; all grids 1 column (dashboard tiles stay **2×2**, choice tiles stay 2 columns); hero search stacks; sticky contact bar; event date block becomes a horizontal strip; timeline stacks; tables scroll horizontally |

The prototype was tested at **1440 × 900** and **390 × 844** (DPR 1) with no horizontal overflow on any of the 22 pages. Screenshots are in `design/screenshots/`.

Minimum supported widths are 320 px for phones and 1024 px for the admin on desktop; the admin also works at 390 px.

---

## 14. Accessibility (WCAG 2.1 AA target)

- **Contrast:** all text and UI pairs listed in §3 meet AA. Ember and Brass are restricted to navy.
- **Targets:** ≥ 44 × 44 px everywhere; 48–64 px in artisan flows.
- **Focus:** a visible 3 px Arc ring with a white halo on every interactive element. Do not remove outlines.
- **Structure:**
  - Skip link to `#main`.
  - Landmarks (`header`, `nav` with `aria-label`, `main`, `footer`).
  - One H1 per page; breadcrumbs as `nav > ol` with `aria-current`.
- **Forms:** visible labels, hints linked by `aria-describedby` (production), errors in text with an icon (not colour alone), `autocomplete` and `inputmode` set.
- **Components:**
  - Tabs use `role=tablist/tab/tabpanel` with `aria-selected`.
  - Choice tiles use `aria-pressed`.
  - Modal and drawer use `role=dialog` with `aria-modal`; Esc closes them and focus moves inside (production must add a focus trap and return focus).
- **Images:** owner portraits have alt text that names no one unconfirmed. Placeholders are `figure` with a caption. Decorative SVGs are `aria-hidden`.
- **Language:** `lang="ha"` is set on Hausa content.
- **Motion:** almost none; `prefers-reduced-motion` respected.
- **Audio help** is supplementary: every audio clip has an on-screen text equivalent.
- To verify in Gate 6 (Agent 8): automated axe run, keyboard-only pass, TalkBack on a low-end Android device, and testing with 5–8 market users including low-literacy participants.

---

## 15. Hausa and localisation

- The **EN | HA** switch appears in the utility bar on every page. It is never hidden in a menu.
- **Text expansion:** allow +30 % on labels. Nav and buttons must wrap gracefully, never truncate. The header was tested with Hausa nav labels at 1440 px (see `index--desktop-1440-hausa-toggle.png`).
- In the prototype, items with `data-ha` swap to **draft Hausa** (e.g. Kasuwa, Masu Sana'a, Koyon Sana'a, Labarai, Tarihi, Shugabanci, Game da Mu, Shiga, Saurara). **These strings are placeholders and need review by a native Hausa speaker and an editor before use.**
- Hausa orthography needs **ɓ ɗ ƙ ƴ** and ʼ (see the font check in §4).
- Production (Agent 3): `lang/en`, `lang/ha` files; the URL keeps the same route with a `?lang=` or cookie preference; `hreflang` tags. Audio clips are per language.
- Numbers and currency: ₦ with thousands separators. Dates are written as "17 Dec 2026" (no ambiguous numeric dates).

---

## 16. Performance budget (design-side)

| Item | Budget |
|---|---|
| First load, mobile, 3G/"slow 4G" | **≤ 500 KB** total transfer for Home (HTML + CSS + fonts + above-the-fold images); ≤ 250 KB for workbench screens |
| CSS | One file, **≤ 40 KB** minified (prototype ≈ 53 KB unminified, about 11 KB gzipped) |
| JS | **≤ 30 KB** for public pages (prototype app.js ≈ 4 KB); no frameworks on public pages |
| Fonts | ≤ 3 WOFF2 files, ≤ 90 KB, `font-display: swap`, preload Display 900 only |
| Hero image | AVIF/WebP, ≤ 120 KB at 1440 w; ≤ 60 KB mobile crop (via `srcset`/`sizes`) |
| Card images | ≤ 30 KB each (600 w), lazy-loaded, explicit `width`/`height` or `aspect-ratio` to avoid layout shift |
| Profile cover | ≤ 90 KB |
| User uploads | Compressed on the device to ≤ 1600 px long edge, ~70 % quality, before upload; server generates 300/600/1200 variants |
| Icons | One cached SVG sprite (≈ 10 KB) |
| Audio help | Loaded only on tap; ≤ 120 KB per clip |
| Targets | LCP ≤ 2.5 s, CLS ≤ 0.1 on a mid/low Android over 4G; usable on 3G |

Other design choices made for performance:
- Flat cards with no permanent shadows.
- Placeholder patterns built in CSS (no image files).
- No carousels, autoplay video or parallax.

---

## 17. Content tone

- **Voice:** confident, warm, plain, proud of craft. Write like a respected master craftsman explaining his work to a visitor: no hype.
- **Showcase copy:** English-first and international. Short declarative headlines ("Buy direct from the workshop."), and a lede that explains context to someone who has never visited Kaduna.
- **Workbench copy:** imperative verbs and 2–5 word headings ("Take a photo"), one-sentence hints, with the Hausa version available.
- **Integrity rules (non-negotiable):**
  - No invented history, people, quotes, statistics, testimonials, partnerships or approvals.
  - Use "[Verified figure pending]" until a figure is confirmed.
  - Attribute scale claims to whoever said them ("according to …").
  - Never say the platform "certifies", "accredits" or "awards". Say "listed", "connects", and "certificate issued by {named body}".
  - Names and portraits are published only with consent.
- **Sample-content convention for prototypes:** "Sample Artisan", "Sample Fabrication Works", "Sample Poultry Equipment Works", "[date]", "TBC", plus a yellow **SAMPLE** badge on every sample card.

---

## 18. Prototype file map, verification, limitations, decisions

### 18.1 Files
```
docs/UI_UX_DESIGN_GUIDE.md          this guide
design/prototype/
  assets/styles.css                 tokens (:root) + all components + responsive rules
  assets/app.js                     drawer, tabs, modal, choice tiles, chips, EN|HA demo, Listen stub (~4 KB)
  index.html  marketplace.html  product.html  directory.html  profile.html
  skills.html  siwes.html  training.html
  news.html  article.html  events.html  event.html
  history.html  leadership.html  about.html  search.html
  login.html  sell.html  dashboard.html  assisted.html
  admin.html                        back-office (separate skin; not in public nav)
  styleguide.html                   brand, palette, type scale, components, icon set
design/screenshots/                 {page}--desktop-1440.png, {page}--mobile-390.png (full page),
                                    {page}--mobile-390-fold.png (first screen, fixed bars in place),
                                    plus states: menu open, Hausa toggle, student view, enquiry modal, admin menu
```
Owner-supplied images are referenced by relative path (`../../assets/owner-supplied/…`). They are not copied or modified.

### 18.2 Verification done
- Playwright (Chromium): every page rendered at 1440 and 390 px with no horizontal overflow and no JS errors or failed requests.
- Layout bugs were fixed along the way: header overflow at 1440, product page overflow on mobile, OTP overflow, avatar stacking, admin top bar, portrait crops.
- Link check: **2,239 internal `href`/`src` references, 0 broken files or anchors**; no external URLs (works offline).
- Interactions checked: mobile drawer, EN|HA swap, dashboard role switch, enquiry modal, admin sidebar toggle.

### 18.3 Known limitations
- **Fonts:** the prototype uses system fallbacks; screenshots render in Inter, which is installed on the build machine. The final look with self-hosted Archivo and Noto Sans will be more condensed and characterful.
- **Logo** is a concept SVG, and the OPMDA emblem is low resolution.
- **No real photography**: all imagery is labelled placeholders, except owner-supplied leadership portraits, which are consent-pending.
- **Hausa strings are drafts** and have not been reviewed by a native speaker.
- The Listen/audio buttons are stubs (an alert).
- The QR code is illustrative and not scannable to a real URL.
- Flows are shown as side-by-side step cards for review. Production shows one step per screen.
- No focus trap in the prototype modal or drawer.
- The header SVG sprite is inlined per page; production should use one cached sprite.
- Screenshots total about 21 MB (full-page PNGs). They can be pruned after review.

### 18.4 Decisions needed from the owner (Gate 4)
1. **Approve the design direction:** "Forge & Ledger", the palette harmonised with OPMDA (Gear Navy, Molten, Arewa green), and the type system.
2. **Logo:** approve the "O/p plate + ember" concept for refinement, or commission a brand designer. Do you have an existing logo to use instead?
3. **OPMDA endorsement:** written permission, exact partnership wording, and a vector or high-resolution emblem.
4. **Leadership:** the confirmed list of names, offices and terms (resolve the Nasiru Adamu / Suleiman Shehu chairman question), consent for each portrait, and original photos without overlays.
5. **Market lines:** the full list of lines and sections (e.g. 1st Line, Tinker Line, …) for filters and addresses.
6. **Photography:** approve commissioning the shot list in §7.3, with releases.
7. **Hausa at launch?** If yes, name a native-speaker translator or reviewer, and a voice talent for the audio help clips.
8. **Help desk:** location, phone/WhatsApp number, hours and staffing for assisted registration and verification. Agree the rules for the "Verified" badge and the "Made in Old Panteka" stamp with OPMDA.
9. **Sign-up:** confirm phone + SMS OTP with voice fallback as primary (email optional), and whether a WhatsApp OTP is wanted.
10. **Innovation & Enterprise:** keep it inside the Skills Hub (as designed) or make it a top-level item.

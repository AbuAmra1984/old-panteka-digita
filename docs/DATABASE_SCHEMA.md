# DATABASE SCHEMA: Old Panteka Digital

| Item | Value |
|---|---|
| Gate | **Gate 3: Technical Architecture. PENDING OWNER APPROVAL** |
| Author | Agent 4, Backend & Database Architect |
| Date | 17 December 2026 |
| Database | PostgreSQL 16+ (extensions: `pg_trgm`, `unaccent`, `citext`) |
| Status | Design only. No migrations written. Column lists are the target design; minor naming may change during implementation with Agent 4 approval. |

---

## Contents
1. Conventions
2. Data classification levels (NDPA)
3. Tables by module
   - 3.1 Identity · 3.2 Directory · 3.3 Marketplace · 3.4 Skills (apprenticeship, training) · 3.5 SIWES · 3.6 Innovation · 3.7 Content · 3.8 Engagement · 3.9 Platform
4. Entity-relationship diagrams
5. State machines
6. Soft deletes
7. Retention schedule
8. Data classification register
9. Assumptions and open decisions affecting the schema

---

## 1. Conventions

| Convention | Rule |
|---|---|
| Primary keys | `id bigint GENERATED ALWAYS AS IDENTITY`. Never exposed in public URLs. |
| Public identifiers | `public_id char(26)` ULID (unique) on records referenced from URLs/API; `slug` for public content pages; `share_links.code` for short links. |
| Timestamps | `created_at`, `updated_at` as `timestamptz NOT NULL DEFAULT now()`. All times stored in UTC, displayed in `Africa/Lagos` (WAT). |
| Soft deletes | `deleted_at timestamptz NULL` where marked **SD**. |
| Enumerations | `varchar(32)` + `CHECK (col IN (...))`, mirrored by PHP enums. (Easier to evolve than native PG enums.) |
| Translatable text (Hausa from day one) | Marked **(T)**: `jsonb NOT NULL DEFAULT '{}'` holding `{"en": "...", "ha": "..."}`. A CHECK ensures at least one non-empty locale where the field is required. Records also carry `source_locale varchar(5)` where users type content. |
| Money | `bigint` in **kobo** + `currency char(3) DEFAULT 'NGN'`. |
| Phone numbers | E.164 `varchar(16)`, validated in the app with libphonenumber. |
| Emails | `citext` (case-insensitive unique). |
| Encrypted columns | Marked **ENC**: encrypted by the application (Laravel encrypted cast, AES-256-GCM via `APP_KEY`). Not searchable; a companion `*_hash` (HMAC-SHA256 with a separate pepper) is stored when lookups are needed. |
| Assisted actions | `assisted_by_user_id bigint NULL REFERENCES users(id)` on records that a Help Desk agent may create/edit for someone else. |
| Foreign keys | Always indexed. `ON DELETE` rule stated per FK; default `RESTRICT`. |
| Polymorphic relations | `{name}_type varchar(64)` (morph-map alias, e.g. `product`, not a class name) + `{name}_id bigint`, composite index. |
| Classification | Each table has a classification level (§2) used by the retention, export and audit-redaction jobs. |
| Migrations | Module-prefixed file names (`*_identity_*`, `*_directory_*`, `*_marketplace_*`, `*_skills_*`, `*_siwes_*`, `*_innovation_*`, `*_content_*`, `*_engagement_*`, `*_platform_*`), owned by the module agent. |

Abbreviations in tables: **PK** primary key · **FK** foreign key · **UQ** unique · **NN** not null · **IX** index · **SD** soft delete.

---

## 2. Data classification levels (NDPA)

| Level | Name | Examples | Handling |
|---|---|---|---|
| **C0** | Public | Published listings, business profiles, news, history, published leadership profiles | May be cached, indexed, shared |
| **C1** | Internal | Moderation notes, settings, aggregate analytics | Back office only |
| **C2** | Personal data | Names, phone numbers, emails, student matric numbers, enquiry messages, applications, IP addresses | Access by policy; redacted in logs; included in DSR export; retention applies |
| **C3** | Sensitive / high-risk | Identity documents, NIN (if ever used), data about minors, guardian details, consent evidence images, 2FA secrets | Encrypted at rest (ENC or private bucket), access audited on every read, strictest retention, DPIA scope |

Note: the NDPA 2023 defines "sensitive personal data" (e.g. health, religion, ethnicity, political views, biometrics). The platform does **not** collect those categories. C3 is a stricter internal tier for high-risk data that is not necessarily "sensitive" in the Act's sense.

---

## 3. Tables by module

### 3.1 Identity

#### `users` — SD — C2 (2FA columns C3)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | ULID |
| name | varchar(150) | NN | Display name |
| phone_e164 | varchar(16) | UQ (partial: `WHERE deleted_at IS NULL`) | Primary identifier for public users |
| phone_verified_at | timestamptz | | Set by OTP |
| whatsapp_e164 | varchar(16) | | If different from phone |
| email | citext | UQ (partial) | Required for institution, provider, partner, Help Desk, back office |
| email_verified_at | timestamptz | | |
| password | varchar(255) | NULL | Argon2id hash. **Optional** for public users |
| auth_method | varchar(16) | NN CHECK (`phone_otp`,`email_password`) | Preferred login |
| preferred_locale | varchar(5) | NN DEFAULT `en` CHECK (`en`,`ha`) | Extendable |
| preferred_otp_channel | varchar(16) | DEFAULT `sms` CHECK (`sms`,`whatsapp`,`voice`) | |
| status | varchar(16) | NN DEFAULT `active` CHECK (`pending`,`active`,`suspended`,`deactivated`) | |
| suspended_reason | text | | C1 |
| date_of_birth | date | | Only collected for apprentice/student pathways |
| is_minor | boolean | NN DEFAULT false | Maintained by app from DOB |
| two_factor_secret | text | ENC | C3; mandatory for back office + Help Desk |
| two_factor_recovery_codes | text | ENC | C3 |
| two_factor_confirmed_at | timestamptz | | |
| assisted_by_user_id | bigint | FK users ON DELETE SET NULL | Help Desk agent who registered this user |
| registration_channel | varchar(16) | NN DEFAULT `self` CHECK (`self`,`helpdesk`,`admin`,`import`) | |
| last_login_at | timestamptz | | |
| last_login_ip | inet | | C2 |
| password_changed_at | timestamptz | | |
| remember_token | varchar(100) | | |
| created_at, updated_at, deleted_at | timestamptz | | |

Constraints: `CHECK (phone_e164 IS NOT NULL OR email IS NOT NULL)`. Indexes: `status`, `assisted_by_user_id`, `created_at`.

#### `otp_codes` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| user_id | bigint | FK users ON DELETE CASCADE, NULL | NULL during registration |
| purpose | varchar(24) | NN CHECK (`register`,`login`,`phone_change`,`step_up`,`assisted_consent`,`account_recovery`) | |
| channel | varchar(16) | NN CHECK (`sms`,`whatsapp`,`voice`,`email`) | |
| destination_hash | char(64) | NN | HMAC of E.164/email; raw destination not stored |
| destination_hint | varchar(8) | | e.g. last 3 digits, for UI |
| code_hash | varchar(255) | NN | Hashed 6-digit code |
| attempts | smallint | NN DEFAULT 0 | |
| max_attempts | smallint | NN DEFAULT 5 | |
| expires_at | timestamptz | NN | Default +10 min |
| consumed_at | timestamptz | | Single use |
| invalidated_at | timestamptz | | Superseded by resend |
| context_ref | varchar(64) | | e.g. assistance mandate public_id |
| provider | varchar(32) | | |
| provider_message_id | varchar(128) | | |
| ip_address | inet | | |
| created_at | timestamptz | NN | |

Indexes: `(destination_hash, purpose, created_at DESC)`, `expires_at` (pruning). Rows pruned after 30 days.

#### `trusted_devices` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| user_id | bigint | FK users ON DELETE CASCADE NN | |
| token_hash | char(64) | UQ NN | Hash of long-lived device cookie |
| label | varchar(100) | | Parsed from user agent, e.g. "Android · Chrome" |
| last_used_at | timestamptz | | |
| expires_at | timestamptz | NN | Rolling 90 days |
| revoked_at | timestamptz | | |
| created_at | timestamptz | NN | |

Index: `(user_id, revoked_at)`.

#### `password_reset_tokens` — C2
Standard: `email citext PK`, `token varchar(255) NN` (hashed), `created_at timestamptz`. Email users only.

#### `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions` — C1
Standard `spatie/laravel-permission` structure:

| Table | Columns | Constraints |
|---|---|---|
| roles | id PK, name varchar(64), guard_name varchar(32), description (T) jsonb, is_back_office boolean, timestamps | UQ (name, guard_name) |
| permissions | id PK, name varchar(100), guard_name varchar(32), module varchar(32), description (T), timestamps | UQ (name, guard_name) |
| model_has_roles | role_id FK roles CASCADE, model_type varchar(64), model_id bigint, granted_by_user_id FK users NULL, granted_at timestamptz, reason text | PK (role_id, model_id, model_type); IX (model_id, model_type) |
| model_has_permissions | permission_id FK, model_type, model_id | PK (permission_id, model_id, model_type) |
| role_has_permissions | permission_id FK, role_id FK | PK (permission_id, role_id) |

Guards: `web` (public + Help Desk) and `admin` (back office). Back-office roles exist only in `admin`.

#### `consents` — C2 (evidence C3)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| user_id | bigint | FK users ON DELETE CASCADE NN | |
| purpose | varchar(48) | NN CHECK (`terms`,`privacy_notice`,`public_profile`,`show_phone`,`show_whatsapp`,`marketing_sms`,`marketing_whatsapp`,`guardian_consent`,`helpdesk_assistance`,`photo_publication`,`leadership_publication`, …) | Configurable list |
| document_version | varchar(16) | NN | Version of notice/terms shown |
| locale | varchar(5) | NN | Language the text was shown in |
| granted | boolean | NN | true = given, false = refused |
| method | varchar(24) | NN CHECK (`self_web`,`assisted_otp`,`assisted_paper`,`guardian_otp`,`admin_record`) | |
| assisted_by_user_id | bigint | FK users SET NULL | Help Desk agent |
| witness_name | varchar(150) | | For paper consent |
| evidence_media_id | bigint | FK media SET NULL | Private bucket; C3 |
| guardian_name | varchar(150) | ENC | Minors only; C3 |
| guardian_phone_e164 | varchar(16) | ENC | C3 |
| granted_at | timestamptz | NN | |
| withdrawn_at | timestamptz | | Withdrawal never deletes the row |
| ip_address | inet | | |
| created_at | timestamptz | NN | |

Indexes: `(user_id, purpose, granted_at DESC)`. Consent rows are append-only (new row per change).

#### `assistance_mandates` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| user_id | bigint | FK users CASCADE NN | The artisan being helped |
| agent_user_id | bigint | FK users RESTRICT NN | Help Desk agent |
| scopes | jsonb | NN DEFAULT `["profile","listings"]` | Allowed: `profile`,`listings`,`enquiries_read`,`enquiries_reply`,`verification_upload` |
| consent_id | bigint | FK consents RESTRICT NN | Evidence of consent |
| status | varchar(16) | NN CHECK (`pending_review`,`active`,`revoked`,`expired`) | `pending_review` when paper consent used |
| granted_at | timestamptz | NN | |
| expires_at | timestamptz | NN | Default +12 months (setting) |
| revoked_at | timestamptz | | |
| revoked_by_user_id | bigint | FK users SET NULL | Artisan, DPO or admin |
| revocation_reason | text | | |
| created_at, updated_at | timestamptz | | |

Indexes: `(user_id, status)`, `(agent_user_id, status)`. Partial UQ: one `active` mandate per (user_id, agent_user_id).

#### `personal_access_tokens` — C2
Standard Sanctum table (`tokenable_type`, `tokenable_id`, `name`, `token` UQ hashed, `abilities` jsonb, `last_used_at`, `expires_at`, timestamps).

---

### 3.2 Directory

#### `trade_sections` — SD — C0
Physical/organisational sections of the market (e.g. by trade line). **Seeded only from owner/OPMDA records.**

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| slug | varchar(120) | UQ NN | |
| name | jsonb (T) | NN | |
| description | jsonb (T) | | |
| icon | varchar(64) | | Icon key for low-literacy UI |
| location_note | jsonb (T) | | e.g. "Near main gate", from OPMDA |
| latitude, longitude | numeric(9,6) | | Optional |
| sort_order | integer | NN DEFAULT 0 | |
| is_active | boolean | NN DEFAULT true | |
| source_id | bigint | FK sources SET NULL | Where the section info came from |
| timestamps, deleted_at | | | |

#### `categories` — SD — C0
Hierarchical taxonomy for trades, products and services.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| parent_id | bigint | FK categories RESTRICT | NULL = root |
| type | varchar(16) | NN CHECK (`trade`,`product`,`service`) | |
| slug | varchar(120) | NN | UQ (type, slug) |
| name | jsonb (T) | NN | |
| synonyms | jsonb | DEFAULT `[]` | Search synonyms (EN/HA/local terms) |
| icon | varchar(64) | | |
| default_title_template | jsonb (T) | | For photo-first listings (e.g. "Used alternator") |
| trade_section_id | bigint | FK trade_sections SET NULL | Optional link |
| sort_order | integer | DEFAULT 0 | |
| is_active | boolean | DEFAULT true | |
| timestamps, deleted_at | | | |

Index: `(type, parent_id, sort_order)`.

#### `artisan_profiles` — SD — C0 when published / C2 otherwise
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| user_id | bigint | FK users CASCADE, UQ NN | One profile per user |
| slug | varchar(160) | UQ NN | |
| display_name | varchar(150) | NN | May differ from legal name |
| headline | jsonb (T) | | e.g. "Auto electrician" |
| bio | jsonb (T) | | Optional |
| source_locale | varchar(5) | | |
| trade_section_id | bigint | FK trade_sections SET NULL | |
| primary_category_id | bigint | FK categories SET NULL | type = trade |
| years_experience | smallint | CHECK ≥ 0 | Optional |
| shop_location | jsonb (T) | | Free text (line/block/shop no.) |
| public_phone_e164 | varchar(16) | | Defaults to user phone if opted in |
| public_whatsapp_e164 | varchar(16) | | |
| show_call_button | boolean | NN DEFAULT false | Opt-in (consent `show_phone`) |
| show_whatsapp_button | boolean | NN DEFAULT false | Opt-in (consent `show_whatsapp`) |
| is_public | boolean | NN DEFAULT false | Requires consent `public_profile` |
| verification_level | varchar(16) | NN DEFAULT `none` CHECK (`none`,`phone`,`market`,`document`) | Badge shown publicly |
| verified_until | date | | |
| completeness_score | smallint | DEFAULT 0 | For ranking and "complete your profile" |
| status | varchar(16) | NN DEFAULT `draft` CHECK (`draft`,`pending_review`,`published`,`hidden`,`suspended`) | |
| assisted_by_user_id | bigint | FK users SET NULL | |
| published_at | timestamptz | | |
| timestamps, deleted_at | | | |

Indexes: `(status, trade_section_id)`, `(primary_category_id)`, `verification_level`, trigram GIN on `display_name`.

#### `artisan_profile_categories` — C0
Pivot: `artisan_profile_id` FK CASCADE, `category_id` FK CASCADE, PK (both). Additional skills/trades.

#### `businesses` — SD — C0 when published
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| slug | varchar(160) | UQ NN | |
| name | varchar(200) | NN | Business names are not translated |
| description | jsonb (T) | | |
| source_locale | varchar(5) | | |
| business_type | varchar(24) | CHECK (`sole_trader`,`partnership`,`registered_company`,`cooperative`,`other`) | |
| cac_number | varchar(32) | | Optional; C1 until verified |
| trade_section_id | bigint | FK trade_sections SET NULL | |
| primary_category_id | bigint | FK categories SET NULL | |
| shop_location | jsonb (T) | | |
| latitude, longitude | numeric(9,6) | | Optional |
| opening_hours | jsonb | | Structured weekly hours |
| public_phone_e164 | varchar(16) | | Business line |
| public_whatsapp_e164 | varchar(16) | | |
| public_email | citext | | |
| website_url | varchar(255) | | |
| show_call_button, show_whatsapp_button | boolean | NN DEFAULT false | |
| verification_level | varchar(16) | NN DEFAULT `none` CHECK (as artisan) | |
| verified_until | date | | |
| status | varchar(16) | NN DEFAULT `draft` CHECK (`draft`,`pending_review`,`published`,`hidden`,`suspended`) | |
| claimed_at | timestamptz | | NULL = pre-listed from OPMDA records, not yet claimed (A-13) |
| import_source_id | bigint | FK sources SET NULL | Provenance of pre-listed data |
| assisted_by_user_id | bigint | FK users SET NULL | |
| published_at | timestamptz | | |
| timestamps, deleted_at | | | |

Indexes: `(status, trade_section_id)`, `primary_category_id`, trigram GIN on `name`.

#### `business_members` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| business_id | bigint | FK businesses CASCADE NN | |
| user_id | bigint | FK users CASCADE NN | |
| role | varchar(16) | NN CHECK (`owner`,`manager`,`staff`) | |
| invited_by_user_id | bigint | FK users SET NULL | |
| accepted_at | timestamptz | | |
| timestamps | | | |

UQ (business_id, user_id). Rule (app): at least one `owner` per claimed business.

#### `business_categories` — C0
Pivot `business_id`, `category_id`; PK (both).

#### `verification_requests` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| subject_type | varchar(64) | NN | `artisan_profile`,`business`,`institution`,`institution_coordinator`,`training_provider`,`partner_organisation`,`student_profile` |
| subject_id | bigint | NN | |
| requested_by_user_id | bigint | FK users RESTRICT NN | |
| assisted_by_user_id | bigint | FK users SET NULL | |
| level_requested | varchar(16) | NN CHECK (`market`,`document`,`identity`) | `identity` only if NIN enabled |
| status | varchar(24) | NN DEFAULT `draft` (state machine §5.1) | |
| assigned_to_user_id | bigint | FK users SET NULL | Verification Officer |
| decided_by_user_id | bigint | FK users SET NULL | |
| decided_at | timestamptz | | |
| decision_reason | text | | Shown to user (plain language) |
| internal_notes | text | | C1 |
| info_request_message | text | | |
| expires_at | date | | Validity of approval |
| submitted_at | timestamptz | | |
| timestamps | | | |

Indexes: `(subject_type, subject_id)`, `(status, submitted_at)`, `assigned_to_user_id`. Partial UQ: one open request per subject (`status IN (draft, submitted, under_review, info_requested)`).

#### `verification_documents` — C3
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| verification_request_id | bigint | FK verification_requests CASCADE NN | |
| document_type | varchar(32) | NN CHECK (`government_id`,`cac_certificate`,`association_membership`,`shop_photo`,`institution_letter`,`accreditation_evidence`,`other`) | |
| media_id | bigint | FK media RESTRICT NN | **Private disk only** |
| reference_number | text | ENC | e.g. ID number, if needed |
| reference_number_hash | char(64) | | Duplicate detection |
| reviewed_at | timestamptz | | |
| retention_until | date | NN | From retention policy |
| purged_at | timestamptz | | File deleted; row kept as tombstone |
| timestamps | | | |

Index: `retention_until WHERE purged_at IS NULL`, `reference_number_hash`.

---

### 3.3 Marketplace

#### `products` — SD — C0 when published
Photo-first: only `owner`, `category_id` and one photo (in `media`) are required.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| slug | varchar(180) | UQ NN | Auto from title/category + short id |
| business_id | bigint | FK businesses CASCADE | |
| artisan_profile_id | bigint | FK artisan_profiles CASCADE | |
| category_id | bigint | FK categories RESTRICT NN | type = product |
| title | jsonb (T) | NN | Auto-filled from category template if empty |
| description | jsonb (T) | | Optional |
| source_locale | varchar(5) | | |
| condition | varchar(16) | CHECK (`new`,`used`,`refurbished`,`fabricated`,`unspecified`) DEFAULT `unspecified` | |
| price_type | varchar(16) | NN DEFAULT `on_request` CHECK (`on_request`,`fixed`,`negotiable`,`from`) | |
| price_kobo | bigint | CHECK (price_kobo IS NULL OR price_kobo > 0) | NULL when on request |
| currency | char(3) | NN DEFAULT `NGN` | |
| availability | varchar(16) | DEFAULT `available` CHECK (`available`,`made_to_order`,`out_of_stock`) | |
| quantity_note | varchar(100) | | Free text, optional |
| attributes | jsonb | DEFAULT `{}` | Optional per-category fields (brand, model, compatible vehicle…) |
| status | varchar(16) | NN DEFAULT `draft` CHECK (`draft`,`pending_review`,`published`,`hidden`,`rejected`,`archived`) | |
| moderation_note | text | | C1 |
| is_featured | boolean | DEFAULT false | |
| assisted_by_user_id | bigint | FK users SET NULL | |
| created_by_user_id | bigint | FK users SET NULL | |
| published_at | timestamptz | | |
| timestamps, deleted_at | | | |

Constraints: `CHECK (num_nonnulls(business_id, artisan_profile_id) = 1)`; `CHECK (price_type = 'on_request' OR price_kobo IS NOT NULL)`. Publish rule (app): at least one `clean` image. Indexes: `(status, category_id, published_at DESC)`, `business_id`, `artisan_profile_id`.

#### `services` — SD — C0 when published
Same shape as `products` except: `category_id` type = `service`; no `condition`/`availability`; adds `service_area jsonb (T)` (e.g. "At my shop", "Can travel within Kaduna"), `typical_duration varchar(64)`; `price_type` adds `quote`.

#### `enquiries` — SD — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| enquirable_type | varchar(64) | NN | `product`,`service`,`business`,`artisan_profile`,`apprenticeship_opportunity` |
| enquirable_id | bigint | NN | |
| recipient_business_id | bigint | FK businesses SET NULL | Denormalised recipient |
| recipient_artisan_profile_id | bigint | FK artisan_profiles SET NULL | |
| sender_user_id | bigint | FK users SET NULL NN at create | Sender must be OTP-verified |
| subject | varchar(200) | | Auto from item title |
| preferred_contact | varchar(16) | CHECK (`in_app`,`call`,`whatsapp`,`sms`,`email`) | |
| share_contact_with_seller | boolean | NN DEFAULT false | Sender consents to reveal phone |
| status | varchar(16) | NN DEFAULT `new` (state machine §5.2) | |
| spam_score | smallint | DEFAULT 0 | |
| last_message_at | timestamptz | | |
| closed_at | timestamptz | | |
| timestamps, deleted_at | | | |

Indexes: `(recipient_business_id, status, last_message_at DESC)`, `(recipient_artisan_profile_id, status, last_message_at DESC)`, `(sender_user_id, last_message_at DESC)`, `(enquirable_type, enquirable_id)`.

#### `enquiry_messages` — SD — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| enquiry_id | bigint | FK enquiries CASCADE NN | |
| sender_user_id | bigint | FK users SET NULL | |
| sent_on_behalf_of_user_id | bigint | FK users SET NULL | Help Desk reply (mandate scope `enquiries_reply`) |
| body | text | NN CHECK (length ≤ 2000) | |
| attachment_media_id | bigint | FK media SET NULL | Optional photo |
| read_at | timestamptz | | |
| is_flagged | boolean | DEFAULT false | |
| created_at, deleted_at | timestamptz | | |

Index: `(enquiry_id, created_at)`.

#### `reports` (flags) — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| reportable_type / reportable_id | varchar(64) / bigint | NN | Any public content, user, enquiry message |
| reporter_user_id | bigint | FK users SET NULL | NULL allowed for anonymous reports (rate-limited) |
| reason | varchar(32) | NN CHECK (`scam`,`fake_profile`,`counterfeit`,`prohibited_item`,`offensive`,`wrong_info`,`copyright`,`privacy`,`other`) | |
| details | text | | |
| status | varchar(16) | NN DEFAULT `open` CHECK (`open`,`in_review`,`actioned`,`dismissed`) | |
| handled_by_user_id | bigint | FK users SET NULL | |
| resolution_note | text | | |
| handled_at | timestamptz | | |
| timestamps | | | |

Index: `(status, created_at)`, `(reportable_type, reportable_id)`.

#### `reviews` — SD — C2 — **phase 2, behind `FEATURE_REVIEWS`**
`id`, `reviewable_type/id` (business, artisan_profile), `author_user_id` FK, `enquiry_id` FK (must be a closed enquiry by the author: proof of interaction), `rating smallint CHECK 1–5`, `body jsonb (T)`, `status` (`pending`,`published`,`rejected`), `moderated_by_user_id`, timestamps. UQ (author_user_id, reviewable_type, reviewable_id).

---

### 3.4 Skills (apprenticeship, training)

#### `apprentice_profiles` — SD — C2 (minors: C3)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| user_id | bigint | FK users CASCADE UQ NN | |
| education_level | varchar(32) | CHECK (`none`,`primary`,`junior_secondary`,`senior_secondary`,`technical`,`tertiary`,`other`) | Optional; never required |
| interests | jsonb | DEFAULT `[]` | Category ids |
| about | jsonb (T) | | |
| guardian_name | varchar(150) | ENC | Required if minor |
| guardian_phone_e164 | varchar(16) | ENC | Required if minor |
| guardian_relationship | varchar(32) | | |
| guardian_consent_id | bigint | FK consents SET NULL | Required if minor |
| lga_of_residence | varchar(64) | | Optional, for programme reporting |
| timestamps, deleted_at | | | |

Apprentice profiles are **never public**.

#### `apprenticeship_opportunities` — SD — C0 when published
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id, slug | | UQ NN | |
| host_business_id / host_artisan_profile_id | bigint | FK; exactly one NN | Host must be verified (policy) |
| category_id | bigint | FK categories (trade) NN | |
| title | jsonb (T) | NN | |
| description | jsonb (T) | | |
| requirements | jsonb (T) | | |
| slots | smallint | NN CHECK > 0 | |
| duration_months | smallint | CHECK > 0 | |
| min_age | smallint | | Default from setting (D-07) |
| accepts_minors | boolean | NN DEFAULT false | |
| support_offered | jsonb (T) | | e.g. stipend/tools, as stated by host; no platform promise |
| application_opens_at / closes_at | timestamptz | | |
| status | varchar(16) | NN CHECK (`draft`,`pending_review`,`open`,`closed`,`filled`,`archived`) | |
| assisted_by_user_id | bigint | FK users SET NULL | |
| timestamps, deleted_at | | | |

Index: `(status, category_id, closes_at)`.

#### `apprenticeship_applications` — SD — C2 (minors C3)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| opportunity_id | bigint | FK apprenticeship_opportunities RESTRICT NN | |
| applicant_user_id | bigint | FK users RESTRICT NN | |
| motivation | text | | Optional; voice-note option is D-16 |
| status | varchar(24) | NN DEFAULT `draft` (state machine §5.3) | |
| guardian_consent_id | bigint | FK consents SET NULL | NN if applicant is minor (app rule) |
| interview_at | timestamptz | | |
| interview_location | varchar(200) | | |
| decision_reason | text | | |
| decided_by_user_id | bigint | FK users SET NULL | |
| submitted_at, decided_at, withdrawn_at | timestamptz | | |
| timestamps, deleted_at | | | |

UQ (opportunity_id, applicant_user_id) where not withdrawn. Index: `(opportunity_id, status)`, `(applicant_user_id, status)`.

#### `apprenticeship_placements` — SD — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| application_id | bigint | FK apprenticeship_applications RESTRICT UQ | NULL allowed for placements registered directly by admin (existing apprentices) |
| apprentice_user_id | bigint | FK users RESTRICT NN | |
| host_business_id / host_artisan_profile_id | bigint | FK; exactly one NN | |
| master_artisan_user_id | bigint | FK users SET NULL | Supervising artisan |
| category_id | bigint | FK categories | |
| start_date | date | NN | |
| expected_end_date | date | | |
| actual_end_date | date | | |
| status | varchar(16) | NN CHECK (`active`,`paused`,`completed`,`terminated`) | |
| completion_note | jsonb (T) | | Host's statement of completion: **not a qualification** |
| timestamps, deleted_at | | | |

#### `apprenticeship_progress_logs` — C2
`id`, `placement_id` FK CASCADE, `logged_by_user_id` FK, `period_start date`, `skills_practised jsonb (T)`, `note text`, `media_id` FK NULL (photo of work), `created_at`. Index `(placement_id, period_start)`.

#### `training_providers` — SD — C0 when verified
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id, slug | | UQ NN | |
| name | varchar(200) | NN | |
| provider_type | varchar(24) | CHECK (`market_association`,`business`,`institution`,`ngo`,`government`,`other`) | |
| business_id | bigint | FK businesses SET NULL | |
| institution_id | bigint | FK institutions SET NULL | |
| description | jsonb (T) | | |
| contact_email, contact_phone_e164 | | | |
| verification_level | varchar(16) | DEFAULT `none` | |
| status | varchar(16) | CHECK (`draft`,`pending_review`,`active`,`suspended`) | |
| timestamps, deleted_at | | | |

#### `training_programmes` — SD — C0 when published
The platform **never awards qualifications**. Every programme names who certifies, or states that no certificate is issued.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id, slug | | UQ NN | |
| training_provider_id | bigint | FK training_providers RESTRICT NN | |
| category_id | bigint | FK categories | |
| title | jsonb (T) | NN | |
| description | jsonb (T) | | |
| outcome_type | varchar(32) | NN CHECK (`certificate_by_certifying_body`,`attendance_letter_by_provider`,`no_certificate`) | |
| certifying_body_name | varchar(200) | | **NN when outcome_type = certificate_by_certifying_body** (CHECK) |
| certifying_body_type | varchar(32) | CHECK (`nbte_approved_centre`,`awarding_body`,`itf`,`nabteb`,`institution`,`industry_body`,`other`) | Wording finalised with owner; no claims without evidence |
| qualification_title | varchar(200) | | As named by certifying body (e.g. an NSQ level), only if evidenced |
| accreditation_reference | varchar(120) | | Reference supplied by provider |
| accreditation_evidence_media_id | bigint | FK media SET NULL | Private until verified |
| accreditation_verified_at | timestamptz | | Set by Skills Officer |
| accreditation_verified_by_user_id | bigint | FK users SET NULL | |
| disclaimer_override | jsonb (T) | | Additional disclaimer text; the **standard platform disclaimer is always rendered** and cannot be removed |
| mode | varchar(16) | CHECK (`in_person`,`online`,`blended`) | |
| venue | jsonb (T) | | |
| fee_kobo | bigint | | NULL = free / not stated |
| fee_note | jsonb (T) | | |
| starts_at, ends_at | timestamptz | | |
| registration_closes_at | timestamptz | | |
| capacity | integer | | |
| external_registration_url | varchar(255) | | |
| status | varchar(16) | NN CHECK (`draft`,`pending_review`,`published`,`closed`,`cancelled`,`archived`) | |
| timestamps, deleted_at | | | |

Constraint: `CHECK (outcome_type <> 'certificate_by_certifying_body' OR certifying_body_name IS NOT NULL)`. Publish rule (app): if a certificate is claimed, `accreditation_verified_at` must be set, otherwise the page shows "Certification claim not yet verified by Old Panteka Digital".

#### `training_registrations` — C2
`id`, `training_programme_id` FK RESTRICT, `user_id` FK RESTRICT, `status` (`interested`,`registered`,`waitlisted`,`attended`,`cancelled`), `note`, timestamps. UQ (training_programme_id, user_id).

---

### 3.5 SIWES

#### `institutions` — SD — C0
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id, slug | | UQ NN | |
| name | varchar(255) | NN | |
| short_name | varchar(32) | | |
| institution_type | varchar(24) | CHECK (`university`,`polytechnic`,`college_of_education`,`monotechnic`,`technical_college`,`other`) | |
| state | varchar(64) | | |
| website_url | varchar(255) | | |
| is_participating | boolean | NN DEFAULT false | Shown on `/skills/siwes/institutions` only after confirmation (D-08) |
| participation_evidence_source_id | bigint | FK sources SET NULL | e.g. MoU reference, when supplied |
| verification_level | varchar(16) | DEFAULT `none` | |
| timestamps, deleted_at | | | |

#### `institution_coordinators` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| institution_id | bigint | FK institutions CASCADE NN | |
| user_id | bigint | FK users CASCADE NN | |
| position_title | varchar(120) | | e.g. SIWES Coordinator |
| department | varchar(150) | | Scope can be narrowed to a department |
| status | varchar(16) | NN CHECK (`pending`,`verified`,`revoked`) | |
| verified_at | timestamptz | | |
| verified_by_user_id | bigint | FK users SET NULL | |
| timestamps | | | |

UQ (institution_id, user_id, department). Policies use `status = verified` for scoped access.

#### `student_profiles` — SD — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| user_id | bigint | FK users CASCADE UQ NN | |
| institution_id | bigint | FK institutions RESTRICT NN | |
| matric_number | varchar(64) | ENC | C2 |
| matric_number_hash | char(64) | | UQ (institution_id, matric_number_hash) |
| programme_of_study | varchar(200) | | |
| department | varchar(150) | | |
| level | varchar(16) | | e.g. ND2, 300L |
| siwes_required_weeks | smallint | | From institution |
| expected_start, expected_end | date | | |
| institution_confirmed_at | timestamptz | | Coordinator confirms student identity |
| confirmed_by_user_id | bigint | FK users SET NULL | |
| timestamps, deleted_at | | | |

#### `siwes_opportunities` — SD — C0 when open
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id, slug | | UQ NN | |
| host_business_id / host_artisan_profile_id | bigint | FK; exactly one NN | Host must be verified |
| title | jsonb (T) | NN | |
| description | jsonb (T) | | |
| disciplines | jsonb | DEFAULT `[]` | e.g. mechanical, electrical, automotive (labels from settings) |
| category_id | bigint | FK categories | |
| slots | smallint | NN CHECK > 0 | |
| slots_filled | smallint | NN DEFAULT 0 | CHECK ≤ slots |
| min_weeks, max_weeks | smallint | | |
| window_start, window_end | date | | |
| industry_supervisor_name | varchar(150) | | |
| industry_supervisor_user_id | bigint | FK users SET NULL | |
| eligible_institution_ids | jsonb | | NULL = all participating |
| status | varchar(16) | NN CHECK (`draft`,`pending_review`,`open`,`closed`,`filled`,`archived`) | |
| timestamps, deleted_at | | | |

#### `siwes_applications` — SD — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| siwes_opportunity_id | bigint | FK RESTRICT NN | |
| student_profile_id | bigint | FK RESTRICT NN | |
| institution_id | bigint | FK institutions RESTRICT NN | Denormalised for scoped queries |
| cover_note | text | | |
| placement_letter_media_id | bigint | FK media SET NULL | Institution's SIWES letter (private) |
| status | varchar(32) | NN DEFAULT `draft` (state machine §5.4) | |
| endorsement_required | boolean | NN | Copied from setting at submission |
| endorsed_by_user_id | bigint | FK users SET NULL | Coordinator |
| endorsed_at | timestamptz | | |
| host_decision_by_user_id | bigint | FK users SET NULL | |
| decision_reason | text | | |
| offer_expires_at | timestamptz | | |
| submitted_at, decided_at, withdrawn_at | timestamptz | | |
| timestamps, deleted_at | | | |

UQ (siwes_opportunity_id, student_profile_id) for non-withdrawn rows. Indexes: `(institution_id, status)`, `(siwes_opportunity_id, status)`.

#### `siwes_placements` — SD — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ NN | |
| siwes_application_id | bigint | FK RESTRICT UQ NN | |
| student_profile_id | bigint | FK RESTRICT NN | |
| institution_id | bigint | FK RESTRICT NN | |
| host_business_id / host_artisan_profile_id | bigint | FK; exactly one NN | |
| industry_supervisor_user_id | bigint | FK users SET NULL | |
| industry_supervisor_name | varchar(150) | | |
| start_date | date | NN | |
| end_date | date | | |
| status | varchar(16) | NN CHECK (`scheduled`,`in_progress`,`completed`,`terminated`) | |
| attendance_confirmed_at | timestamptz | | Host confirms start |
| completion_confirmed_at | timestamptz | | Host confirms end |
| supervisor_remarks | text | | Supplementary; does not replace ITF/institution assessment |
| termination_reason | text | | |
| timestamps, deleted_at | | | |

#### `siwes_logbook_entries` — C2 — behind `FEATURE_SIWES_LOGBOOK`
Supplementary digital log; **does not replace the official ITF/institution logbook**.

`id`, `siwes_placement_id` FK CASCADE, `week_number smallint`, `week_starting date`, `activities text`, `skills_learned text`, `media_id` FK NULL, `supervisor_signed_off_at`, `supervisor_user_id` FK NULL, `supervisor_comment text`, timestamps. UQ (siwes_placement_id, week_number).

---

### 3.6 Innovation

#### `partner_organisations` — SD — C0
`id`, `public_id`, `slug` UQ, `name`, `org_type` (`ngo`,`government`,`development_agency`,`company`,`academic`,`other`), `description (T)`, `website_url`, `logo_media_id`, `verification_level`, `status`, `primary_contact_user_id` FK, timestamps, `deleted_at`. Partners are only displayed once verified, and no partnership is shown without evidence (non-negotiable: no fabricated agreements).

#### `innovation_opportunities` — SD — C0 when published
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id, slug | | UQ NN | |
| partner_organisation_id | bigint | FK SET NULL | NULL = run by platform/market |
| opportunity_type | varchar(24) | CHECK (`challenge`,`grant`,`competition`,`call_for_proposals`,`showcase_call`,`other`) | |
| title, summary, eligibility, benefits | jsonb (T) | title NN | |
| deadline_at | timestamptz | | |
| external_url | varchar(255) | | |
| ip_terms | jsonb (T) | | Intellectual property notice shown before submission |
| status | varchar(16) | CHECK (`draft`,`pending_review`,`open`,`closed`,`archived`) | |
| timestamps, deleted_at | | | |

#### `innovation_submissions` — SD — C2 (C0 if published to showcase)
`id`, `public_id`, `innovation_opportunity_id` FK NULL (NULL = general showcase), `submitter_user_id` FK, `title (T)`, `summary (T)`, `problem_solved (T)`, `stage` (`idea`,`prototype`,`in_use`,`commercial`), `ip_terms_accepted_at`, `publish_to_showcase boolean DEFAULT false`, `status` (`draft`,`submitted`,`under_review`,`shortlisted`,`selected`,`not_selected`,`withdrawn`), `reviewed_by_user_id`, timestamps, `deleted_at`. Media (photos/video links) via `media`.

#### `innovation_submission_members` — C2
`submission_id` FK CASCADE, `user_id` FK NULL, `name varchar(150)`, `role varchar(64)`; PK (submission_id, id).

---

### 3.7 Content

#### `pages` — SD — C0
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| slug | varchar(160) | UQ NN | e.g. `about`, `privacy`, `terms` |
| title | jsonb (T) | NN | |
| body_blocks | jsonb | NN DEFAULT `[]` | Block-builder content; each block's text is `{en, ha}` |
| seo_title, seo_description | jsonb (T) | | Falls back to title/excerpt |
| og_image_media_id | bigint | FK media SET NULL | |
| template | varchar(32) | DEFAULT `default` | |
| status | varchar(16) | NN CHECK (`draft`,`in_review`,`published`,`archived`) | |
| version | integer | NN DEFAULT 1 | Revisions via audit log diffs |
| published_at | timestamptz | | |
| author_user_id, approved_by_user_id | bigint | FK users SET NULL | |
| timestamps, deleted_at | | | |

#### `homepage_blocks` — C0
`id`, `block_type` (`hero`,`featured_listings`,`featured_artisans`,`trade_sections`,`skills_cta`,`news`,`events`,`stats`,`history_teaser`,`partners`,`custom_html_safe`), `title (T)`, `payload jsonb` (block-specific settings, text fields `{en,ha}`), `position int`, `is_active`, `starts_at`, `ends_at`, `updated_by_user_id`, timestamps. Index `(is_active, position)`. A `stats` block may only show **platform data** (computed) or figures with a `source_refs` entry and evidence label.

#### `sources` — SD — C0
Bibliographic sources for history and any factual claims (owned with Agent 1's `HISTORICAL_REFERENCES.md`).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ | |
| source_type | varchar(24) | CHECK (`news_article`,`book`,`thesis`,`government_document`,`report`,`interview`,`association_record`,`website`,`archive`,`other`) | |
| title | varchar(500) | NN | |
| author | varchar(255) | | |
| publisher | varchar(255) | | |
| published_date | date | | |
| date_precision | varchar(8) | CHECK (`day`,`month`,`year`,`unknown`) | |
| url | varchar(1000) | | |
| archived_url | varchar(1000) | | e.g. web archive copy |
| accessed_at | date | | |
| access_status | varchar(16) | CHECK (`read_in_full`,`snippet_only`,`not_accessible`) | Mirrors Gate 1 research caveats |
| reference_code | varchar(32) | UQ | Cross-ref to HISTORICAL_REFERENCES.md |
| file_media_id | bigint | FK media SET NULL | Private unless licence allows |
| notes | text | | C1 |
| timestamps, deleted_at | | | |

#### `source_refs` — C0
Polymorphic citations linking any claim-bearing record to sources.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| citable_type / citable_id | varchar(64) / bigint | NN | `history_entry`,`timeline_event`,`news_post`,`homepage_block`,`leadership_profile`,`trade_section`,`page` |
| source_id | bigint | FK sources RESTRICT NN | |
| locator | varchar(255) | | Page, paragraph, timestamp |
| quote | text | | Short supporting excerpt |
| supports | varchar(16) | CHECK (`supports`,`contradicts`,`context`) | Conflicting sources shown, not hidden |
| sort_order | smallint | | |

UQ (citable_type, citable_id, source_id, locator).

#### `history_entries` — SD — C0
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| slug | varchar(160) | UQ NN | |
| section | varchar(32) | CHECK (`origins`,`growth`,`trades`,`events`,`governance`,`today`,`other`) | |
| title | jsonb (T) | NN | |
| body | jsonb (T) | NN | |
| evidence_label | varchar(16) | NN CHECK (`DOCUMENTED`,`REPORTED`,`UNVERIFIED`) | Rendered as a badge |
| evidence_note | jsonb (T) | | e.g. "Sources differ: 1967 vs 1970" |
| period_label | jsonb (T) | | e.g. "Late 1960s" |
| sort_order | integer | | |
| status | varchar(16) | CHECK (`draft`,`in_review`,`approved`,`published`,`archived`) | Leadership sign-off = `approved` |
| reviewed_by_user_id, approved_by_user_id | bigint | FK users SET NULL | |
| published_at | timestamptz | | |
| timestamps, deleted_at | | | |

Publish rule (app + DB trigger optional): `DOCUMENTED`/`REPORTED` entries must have ≥ 1 `source_refs` row.

#### `timeline_events` — SD — C0
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| date_start | date | | Normalised for sorting |
| date_end | date | | |
| date_precision | varchar(8) | NN CHECK (`day`,`month`,`year`,`decade`,`circa`) | |
| date_label | jsonb (T) | NN | Displayed text, e.g. "c. 1967–1970 (sources differ)" |
| title | jsonb (T) | NN | |
| summary | jsonb (T) | | |
| evidence_label | varchar(16) | NN CHECK (`DOCUMENTED`,`REPORTED`,`UNVERIFIED`) | |
| history_entry_id | bigint | FK history_entries SET NULL | |
| image_media_id | bigint | FK media SET NULL | Must carry licence/credit; `is_illustrative` shown |
| status | varchar(16) | as history_entries | |
| timestamps, deleted_at | | | |

Index `(status, date_start)`.

#### `news_posts` — SD — C0
`id`, `slug` UQ, `title (T)` NN, `excerpt (T)`, `body_blocks jsonb`, `cover_media_id`, `category` (`market_news`,`announcement`,`skills`,`partnership`,`press`), `author_user_id`, `approved_by_user_id`, `status` (`draft`,`in_review`,`scheduled`,`published`,`archived`), `published_at`, `seo_title (T)`, `seo_description (T)`, timestamps, `deleted_at`. Index `(status, published_at DESC)`. Claims about partnerships/figures need `source_refs`.

#### `events` — SD — C0
`id`, `slug` UQ, `title (T)` NN, `description (T)`, `starts_at` NN, `ends_at`, `timezone` DEFAULT `Africa/Lagos`, `venue (T)`, `latitude`, `longitude`, `organiser_name`, `partner_organisation_id` FK NULL, `registration_url`, `capacity`, `cover_media_id`, `status` (`draft`,`published`,`cancelled`,`postponed`,`archived`), timestamps, `deleted_at`. Index `(status, starts_at)`.

#### `leadership_profiles` — SD — C0 only when consent given; otherwise C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| slug | varchar(160) | UQ NN | |
| user_id | bigint | FK users SET NULL | Optional link to account |
| full_name | varchar(200) | NN | |
| honorific | varchar(64) | | e.g. Alhaji, Chief, Engr. |
| office_title | jsonb (T) | NN | e.g. "Chairman" |
| governance_body | jsonb (T) | | e.g. OPMDA executive (as supplied by owner) |
| bio | jsonb (T) | | |
| photo_media_id | bigint | FK media SET NULL | |
| term_start, term_end | date | | |
| is_current | boolean | NN DEFAULT true | |
| display_order | integer | | |
| consent_to_publish | boolean | NN DEFAULT false | **Profile is never public unless true** |
| consent_id | bigint | FK consents SET NULL | Points to `leadership_publication` consent |
| consent_evidence_media_id | bigint | FK media SET NULL | Signed form (private) |
| consent_recorded_at | timestamptz | | |
| consent_withdrawn_at | timestamptz | | Auto-unpublishes |
| status | varchar(16) | CHECK (`draft`,`in_review`,`approved`,`published`,`archived`) | |
| timestamps, deleted_at | | | |

Constraint: `CHECK (status <> 'published' OR (consent_to_publish AND consent_withdrawn_at IS NULL))`.

#### `announcements` — C0/C1
`id`, `title (T)`, `body (T)`, `audience` jsonb (role slugs; empty = public), `priority` (`info`,`important`,`urgent`), `channels` jsonb (`in_app`,`sms`,`whatsapp`,`email`, `site_banner`), `starts_at`, `ends_at`, `status` (`draft`,`scheduled`,`published`,`expired`), `estimated_cost_kobo`, `approved_by_user_id`, `created_by_user_id`, timestamps.

---

### 3.8 Engagement

#### `notifications` — C2
Standard Laravel database notifications: `id uuid PK`, `type varchar(255)`, `notifiable_type`, `notifiable_id`, `data jsonb` (template key + parameters; text rendered at display time in user's locale), `read_at`, `created_at`. Index `(notifiable_type, notifiable_id, read_at)`.

#### `notification_preferences` — C2
`id`, `user_id` FK CASCADE, `category` (`enquiries`,`applications`,`verification`,`listings`,`announcements`,`marketing`), `channel` (`in_app`,`sms`,`whatsapp`,`email`), `enabled boolean`, timestamps. UQ (user_id, category, channel). Security/OTP categories are not configurable.

#### `notification_deliveries` — C2
`id`, `notification_id uuid NULL`, `user_id` FK SET NULL, `channel`, `provider`, `template_key`, `destination_hash`, `locale`, `status` (`queued`,`sent`,`delivered`,`failed`,`undeliverable`), `provider_message_id`, `error_code`, `cost_estimate_kobo`, `segments smallint`, `sent_at`, `status_updated_at`, `created_at`. Indexes: `(status, created_at)`, `provider_message_id`, `(channel, created_at)` for budget totals.

#### `contact_messages` — C2
`id`, `name`, `phone_e164`, `email`, `topic` (`general`,`partnership`,`press`,`data_protection`,`report_problem`), `message text`, `status` (`new`,`in_progress`,`closed`), `handled_by_user_id`, `ip_address`, timestamps.

---

### 3.9 Platform

#### `media` — C0 (public disk) / C3 (private disk)
Based on `spatie/laravel-medialibrary`, with additional columns.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| uuid | uuid | UQ | |
| model_type / model_id | varchar(64) / bigint | | Owner record |
| collection_name | varchar(64) | NN | e.g. `photos`, `logo`, `documents`, `consent_evidence` |
| name, file_name | varchar(255) | | Stored file name is random |
| mime_type | varchar(100) | | Sniffed |
| disk, conversions_disk | varchar(32) | NN | `public_media` / `private_media` |
| size | bigint | | |
| manipulations, custom_properties, generated_conversions, responsive_images | jsonb | | |
| order_column | integer | | |
| visibility | varchar(8) | NN CHECK (`public`,`private`) | Must match disk |
| scan_status | varchar(16) | NN DEFAULT `pending` CHECK (`pending`,`clean`,`infected`,`error`) | |
| scanned_at | timestamptz | | |
| alt_text | jsonb (T) | | |
| credit | varchar(255) | | Photographer / owner |
| licence | varchar(64) | | e.g. `owner_supplied`, `commissioned_with_release`, `cc_by_4_0` |
| rights_confirmed_by_user_id | bigint | FK users SET NULL | |
| is_illustrative | boolean | NN DEFAULT false | Displays "Illustrative image, not Old Panteka" |
| uploaded_by_user_id | bigint | FK users SET NULL | |
| assisted_by_user_id | bigint | FK users SET NULL | |
| sha256 | char(64) | | Duplicate and known-bad detection |
| timestamps | | | |

Indexes: `(model_type, model_id, collection_name)`, `(scan_status) WHERE scan_status <> 'clean'`, `sha256`.

#### `audit_logs` — C1 (contains redacted C2) — **append-only**
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| occurred_at | timestamptz | NN DEFAULT now() | |
| log_name | varchar(32) | NN | `auth`,`admin`,`helpdesk`,`verification`,`privacy`,`content`,`marketplace`,`skills`,`siwes`,`system` |
| event | varchar(64) | NN | e.g. `user.login`, `verification.approved`, `document.viewed`, `role.granted` |
| actor_user_id | bigint | FK users SET NULL | Who did it |
| actor_guard | varchar(16) | | `web`,`admin`,`api`,`system` |
| on_behalf_of_user_id | bigint | FK users SET NULL | **Help Desk / assisted actions** |
| subject_type / subject_id | varchar(64) / bigint | | |
| properties | jsonb | | `{old:{}, new:{}}` with C2/C3 fields **redacted or hashed** |
| channel | varchar(16) | | `web`,`helpdesk`,`admin`,`api`,`cli`,`queue` |
| ip_address | inet | | |
| user_agent | varchar(255) | | |
| request_id | uuid | | Correlates with app logs |
| prev_hash | char(64) | | Hash chain for tamper evidence |
| row_hash | char(64) | NN | SHA-256 of row content + prev_hash |

Indexes: `(subject_type, subject_id, occurred_at)`, `(actor_user_id, occurred_at)`, `(on_behalf_of_user_id, occurred_at)`, `(log_name, event, occurred_at)`. The application DB role has `INSERT, SELECT` only on this table (no `UPDATE`/`DELETE`); pruning runs under a separate maintenance role. Partition by month when volume warrants.

#### `status_transitions` — C1
Generic history for all state machines: `id`, `subject_type`, `subject_id`, `from_status`, `to_status`, `actor_user_id`, `on_behalf_of_user_id`, `reason text`, `created_at`. Index `(subject_type, subject_id, created_at)`.

#### `settings` — C1
`id`, `group varchar(64)`, `key varchar(128)`, `value jsonb`, `is_public boolean` (exposed to front end), `is_encrypted boolean`, `updated_by_user_id`, timestamps. UQ (group, key). Holds feature flags, retention periods, privacy contact details, SIWES rules, OTP limits, budget caps.

#### `translations` — C0
UI-string overrides editable by Content Editors (code defaults live in `lang/`).

`id`, `group varchar(64)` (e.g. `nav`, `auth`, `listing`), `key varchar(191)`, `text jsonb` (`{"en": "...", "ha": "..."}`), `needs_review boolean`, `updated_by_user_id`, timestamps. UQ (group, key).

#### `search_documents` — C0
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| searchable_type / searchable_id | varchar(64) / bigint | NN | |
| locale | varchar(5) | NN | |
| title | text | NN | |
| body | text | | |
| keywords | text | | category names, synonyms, trade section |
| url | varchar(500) | NN | |
| image_url | varchar(500) | | |
| trade_section_id, category_id | bigint | | Filters |
| verification_level | varchar(16) | | Ranking |
| has_whatsapp | boolean | | Filter |
| price_kobo | bigint | | Filter |
| published_at | timestamptz | | Freshness |
| tsv | tsvector | GENERATED ALWAYS AS (weighted `setweight(to_tsvector(cfg, title),'A') || …`) STORED | `cfg` = `english` for en, `simple` for ha (via `unaccent`) |

UQ (searchable_type, searchable_id, locale). Indexes: GIN(`tsv`), GIN(`title gin_trgm_ops`), `(searchable_type, trade_section_id, category_id)`.

#### `search_queries` — C1 (anonymised)
`id`, `query varchar(200)`, `locale`, `filters jsonb`, `result_count int`, `created_at`. No user ID or IP. Retained 12 months.

#### `analytics_daily` — C1
`id`, `day date`, `metric varchar(48)` (`profile_view`,`listing_view`,`call_click`,`whatsapp_click`,`enquiry_created`,`share_link_click`,`qr_scan`,`application_submitted`,`visitor_country`), `dimension_type varchar(32)` (`artisan_profile`,`business`,`product`,`trade_section`,`country`, `platform`), `dimension_id bigint NULL`, `dimension_key varchar(64) NULL` (e.g. country code), `count integer NN`. UQ (day, metric, dimension_type, dimension_id, dimension_key). Counters incremented in Redis and flushed hourly.

#### `share_links` — C0
`id`, `code varchar(8)` UQ (base-32, no ambiguous characters), `shareable_type`, `shareable_id`, `qr_png_media_id`, `qr_svg_media_id`, `is_active`, `created_by_user_id`, timestamps. UQ (shareable_type, shareable_id). Click/scan counts go to `analytics_daily` (QR links carry `?s=qr` to distinguish).

#### `slug_history` — C0
`id`, `sluggable_type`, `sluggable_id`, `old_slug`, `created_at`. UQ (sluggable_type, old_slug). Used for 301 redirects (protects shared links and SEO).

#### `data_subject_requests` — C2
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | bigint | PK | |
| public_id | char(26) | UQ | Reference given to requester |
| user_id | bigint | FK users SET NULL | NULL if requester has no account |
| requester_name, requester_contact | varchar | | |
| request_type | varchar(24) | CHECK (`access`,`rectification`,`erasure`,`portability`,`objection`,`restriction`,`withdraw_consent`,`complaint`) | |
| status | varchar(16) | CHECK (`received`,`identity_check`,`in_progress`,`completed`,`rejected`,`extended`) | |
| received_at | timestamptz | NN | |
| due_at | timestamptz | NN | Per DPO policy / NDPA timelines (see SECURITY §9) |
| completed_at | timestamptz | | |
| handled_by_user_id | bigint | FK users SET NULL | DPO |
| response_summary | text | | |
| export_media_id | bigint | FK media SET NULL | Private; expiring |
| timestamps | | | |

#### `breach_register` — C1
`id`, `detected_at`, `reported_by_user_id`, `description`, `data_categories jsonb`, `approx_subjects int`, `risk_level` (`low`,`medium`,`high`), `ndpc_notified_at`, `subjects_notified_at`, `containment_actions text`, `root_cause text`, `status` (`open`,`contained`,`closed`), timestamps. Supports the 72-hour notification duty.

#### Framework tables (standard)
`jobs`, `job_batches`, `failed_jobs` (payload may contain C2; pruned after 7 days), `cache`/`cache_locks` (if DB cache used; Redis preferred), `sessions` (only if DB sessions are chosen; Redis preferred), `migrations`.

#### Future tables (not created at MVP)
`exchange_rates` (D-18: `currency`, `rate_to_ngn numeric(18,8)`, `source`, `fetched_at`), `payments`/`orders` (D-06), `identity_verifications` (D-05: provider reference only, never raw NIN response stored beyond what is required).

---

## 4. Entity-relationship diagrams

Split by area for readability. Cardinality: `||` exactly one, `o|` zero or one, `o{` zero or many, `|{` one or many.

### 4.1 Identity, Directory, Marketplace

```mermaid
erDiagram
    users ||--o{ model_has_roles : "has"
    roles ||--o{ model_has_roles : "assigned"
    roles ||--o{ role_has_permissions : ""
    permissions ||--o{ role_has_permissions : ""
    users ||--o{ otp_codes : "requests"
    users ||--o{ trusted_devices : "has"
    users ||--o{ consents : "gives"
    users ||--o{ assistance_mandates : "is helped under"
    users ||--o{ assistance_mandates : "acts as agent in"
    consents ||--o| assistance_mandates : "evidences"
    users ||--o| users : "assisted_by"

    users ||--o| artisan_profiles : "has"
    users ||--o{ business_members : "member of"
    businesses ||--|{ business_members : "has"
    trade_sections ||--o{ artisan_profiles : "located in"
    trade_sections ||--o{ businesses : "located in"
    categories ||--o{ categories : "parent of"
    categories ||--o{ artisan_profile_categories : ""
    artisan_profiles ||--o{ artisan_profile_categories : ""
    categories ||--o{ business_categories : ""
    businesses ||--o{ business_categories : ""

    artisan_profiles ||--o{ verification_requests : "subject"
    businesses ||--o{ verification_requests : "subject"
    verification_requests ||--o{ verification_documents : "has"
    verification_documents }o--|| media : "file (private)"

    businesses ||--o{ products : "sells"
    artisan_profiles ||--o{ products : "sells"
    businesses ||--o{ services : "offers"
    artisan_profiles ||--o{ services : "offers"
    categories ||--o{ products : "classifies"
    categories ||--o{ services : "classifies"
    products ||--o{ enquiries : "enquirable"
    services ||--o{ enquiries : "enquirable"
    users ||--o{ enquiries : "sends"
    enquiries ||--|{ enquiry_messages : "thread"
    users ||--o{ reports : "files"
    products ||--o{ share_links : "shared via"
    artisan_profiles ||--o| share_links : "shared via"
    businesses ||--o| share_links : "shared via"
```

### 4.2 Skills and SIWES

```mermaid
erDiagram
    users ||--o| apprentice_profiles : "has"
    businesses ||--o{ apprenticeship_opportunities : "hosts"
    artisan_profiles ||--o{ apprenticeship_opportunities : "hosts"
    apprenticeship_opportunities ||--o{ apprenticeship_applications : "receives"
    users ||--o{ apprenticeship_applications : "applies"
    apprenticeship_applications ||--o| apprenticeship_placements : "becomes"
    apprenticeship_placements ||--o{ apprenticeship_progress_logs : "logs"
    consents ||--o{ apprenticeship_applications : "guardian consent"

    training_providers ||--o{ training_programmes : "runs"
    training_programmes ||--o{ training_registrations : "has"
    users ||--o{ training_registrations : "registers"
    businesses ||--o| training_providers : "may be"
    institutions ||--o| training_providers : "may be"

    institutions ||--o{ institution_coordinators : "has"
    users ||--o{ institution_coordinators : "is"
    institutions ||--o{ student_profiles : "enrols"
    users ||--o| student_profiles : "has"
    businesses ||--o{ siwes_opportunities : "hosts"
    artisan_profiles ||--o{ siwes_opportunities : "hosts"
    siwes_opportunities ||--o{ siwes_applications : "receives"
    student_profiles ||--o{ siwes_applications : "submits"
    institutions ||--o{ siwes_applications : "scopes"
    siwes_applications ||--o| siwes_placements : "becomes"
    siwes_placements ||--o{ siwes_logbook_entries : "logs"

    partner_organisations ||--o{ innovation_opportunities : "runs"
    innovation_opportunities ||--o{ innovation_submissions : "receives"
    users ||--o{ innovation_submissions : "submits"
    innovation_submissions ||--o{ innovation_submission_members : "team"
```

### 4.3 Content

```mermaid
erDiagram
    sources ||--o{ source_refs : "cited by"
    history_entries ||--o{ source_refs : "cites"
    timeline_events ||--o{ source_refs : "cites"
    news_posts ||--o{ source_refs : "cites"
    homepage_blocks ||--o{ source_refs : "cites"
    leadership_profiles ||--o{ source_refs : "cites"
    history_entries ||--o{ timeline_events : "groups"
    leadership_profiles }o--o| consents : "publication consent"
    leadership_profiles }o--o| users : "linked account"
    partner_organisations ||--o{ events : "organises"
    pages ||--o{ media : "images"
    news_posts ||--o{ media : "images"
```

### 4.4 Platform and Engagement

```mermaid
erDiagram
    users ||--o{ notifications : "receives"
    users ||--o{ notification_preferences : "sets"
    users ||--o{ notification_deliveries : "sent to"
    users ||--o{ audit_logs : "actor"
    users ||--o{ audit_logs : "on behalf of"
    users ||--o{ data_subject_requests : "makes"
    users ||--o{ media : "uploads"
    media }o--o| data_subject_requests : "export file"
    search_documents }o--|| products : "indexes (polymorphic)"
    status_transitions }o--|| enquiries : "history (polymorphic)"
```

---

## 5. State machines

All transitions are executed by Actions, recorded in `status_transitions` and `audit_logs`, and trigger notifications. Any transition not drawn is rejected.

### 5.1 Verification request

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> submitted : user / Help Desk submits
    submitted --> under_review : officer picks up
    under_review --> info_requested : officer needs more
    info_requested --> submitted : user responds
    under_review --> approved : officer approves
    under_review --> rejected : officer rejects (reason)
    approved --> expired : verified_until passed (scheduler)
    approved --> revoked : fraud / complaint upheld
    rejected --> [*]
    expired --> [*]
    revoked --> [*]
    draft --> cancelled : user cancels
    submitted --> cancelled : user cancels
    info_requested --> cancelled : no reply within N days (scheduler)
```

Side effects: `approved` sets `verification_level` and `verified_until` on the subject and schedules document purge; `revoked`/`expired` lowers the badge. A Help Desk agent cannot approve (separation of duties). An officer cannot decide a request for their own profile or one they assisted.

### 5.2 Enquiry

```mermaid
stateDiagram-v2
    [*] --> new
    new --> read : recipient opens
    read --> replied : recipient replies
    new --> replied : recipient replies
    replied --> awaiting_reply : sender replies
    awaiting_reply --> replied : recipient replies
    replied --> closed : either party closes / 30 days inactive
    awaiting_reply --> closed : 30 days inactive
    read --> closed : recipient closes
    new --> spam : spam heuristics / moderator
    read --> spam : recipient marks spam
    spam --> new : moderator restores
    closed --> awaiting_reply : sender reopens within 30 days
    closed --> [*]
```

### 5.3 Apprenticeship application

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> pending_guardian_consent : applicant is minor
    pending_guardian_consent --> submitted : guardian confirms by OTP
    draft --> submitted : adult applicant submits
    submitted --> shortlisted : host
    submitted --> rejected : host (reason)
    shortlisted --> interview_scheduled : host sets date
    interview_scheduled --> offered : host
    interview_scheduled --> rejected : host
    shortlisted --> offered : host
    offered --> accepted : applicant (creates placement)
    offered --> declined : applicant
    offered --> lapsed : offer expired (scheduler)
    submitted --> withdrawn : applicant
    shortlisted --> withdrawn : applicant
    interview_scheduled --> withdrawn : applicant
    accepted --> [*]
    rejected --> [*]
    declined --> [*]
    withdrawn --> [*]
    lapsed --> [*]
```

`accepted` creates an `apprenticeship_placements` row (`active` → `paused` ↔ `active` → `completed` | `terminated`). Opportunity moves to `filled` when accepted count = slots.

### 5.4 SIWES application

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> submitted : student submits
    submitted --> pending_institution_endorsement : endorsement required (setting)
    pending_institution_endorsement --> endorsed : coordinator endorses
    pending_institution_endorsement --> not_endorsed : coordinator declines (reason)
    submitted --> under_host_review : endorsement not required
    endorsed --> under_host_review : automatic
    under_host_review --> offered : host offers slot
    under_host_review --> rejected : host (reason)
    offered --> accepted : student accepts (creates placement)
    offered --> declined : student
    offered --> lapsed : offer_expires_at passed
    submitted --> withdrawn : student
    pending_institution_endorsement --> withdrawn : student
    under_host_review --> withdrawn : student
    accepted --> cancelled : before start, by student/host/coordinator (reason)
    accepted --> [*]
    not_endorsed --> [*]
    rejected --> [*]
    declined --> [*]
    lapsed --> [*]
    withdrawn --> [*]
    cancelled --> [*]
```

Placement lifecycle (`siwes_placements`): `scheduled` → `in_progress` (host confirms attendance) → `completed` (host confirms completion; coordinator notified) or `terminated` (reason; coordinator notified). The platform records attachment facts only; **assessment and grading remain with the institution and ITF processes.**

### 5.5 Listing (products/services) and assistance mandate (summary)
- Listing: `draft` → `pending_review` → `published` | `rejected`; `published` ↔ `hidden` (owner); `published` → `archived`; moderator can force `hidden` on a report.
- Assistance mandate: `pending_review` (paper consent) → `active`; OTP consent → `active` directly; `active` → `revoked` (artisan/DPO/admin) | `expired` (scheduler).

---

## 6. Soft deletes

| Applies to | Behaviour |
|---|---|
| Users, profiles, businesses, listings, opportunities, applications, placements, content | `deleted_at` set; hidden everywhere; slugs/share links return 410 Gone; search documents removed immediately |
| Restore window | 30 days (setting), then hard-delete or anonymise by the retention job |
| Account deletion (NDPA erasure) | User soft-deleted at once, then within 30 days: personal fields anonymised (`name` → "Deleted user", phone/email nulled), public profile and listings deleted, enquiries kept only for the counterpart with sender anonymised, records under legal hold (e.g. open dispute, active placement with an institution) retained with restriction until hold ends |
| Not soft-deleted | `audit_logs`, `consents`, `status_transitions` (append-only), `otp_codes`, `notification_deliveries`, analytics aggregates (pruned by retention instead) |

---

## 7. Retention schedule (proposed; requires DPO / counsel sign-off, D-10)

| Data | Retention | Action at end |
|---|---|---|
| OTP codes | 30 days | Hard delete |
| Trusted devices | 90 days after expiry/revocation | Hard delete |
| Verification documents (files) | Until verification validity ends + 6 months; rejected requests: 6 months after decision | Purge file; keep tombstone row (type, dates, decision) |
| Paper consent evidence images | Duration of relationship + 2 years | Purge file |
| Consent records (rows) | Duration of account + 6 years (proof of lawful processing) | Anonymise user link |
| Enquiries & messages | 2 years after last message | Hard delete (unless reported/legal hold) |
| Apprenticeship / SIWES applications not accepted | 2 years after decision | Anonymise |
| Placements (apprenticeship, SIWES) | 6 years after end (institutions may need records for certificates/references) | Anonymise; keep aggregate counts |
| Minors' data | As above but guardian details purged at 18th birthday + 1 year or end of placement, whichever later | Purge guardian fields |
| Inactive accounts | No login for 3 years → notice by SMS/email → 60 days → deactivate and anonymise | Anonymise |
| Audit logs | 3 years (security/admin events 5 years) | Delete via maintenance role; archive hashes |
| Notification deliveries | 12 months | Hard delete |
| Search queries (anonymised) | 12 months | Hard delete |
| Analytics aggregates | Indefinite (no personal data) | — |
| Contact messages | 2 years | Hard delete |
| DSR records | 6 years after completion | Delete exports after 30 days |
| Breach register | Indefinite | — |
| Backups | Per DEPLOYMENT_GUIDE (max 12 months for monthly snapshots) | Expire; deleted data disappears from backups when the snapshot expires |
| Failed jobs | 7 days | Hard delete |

Implemented as scheduled jobs (`platform:retention-run` nightly) reading periods from `settings.retention.*`, with a dry-run report for the DPO.

---

## 8. Data classification register

| Table | Level | Personal data held | Lawful basis (indicative, for DPIA) |
|---|---|---|---|
| users | C2 (2FA C3) | Name, phone, email, DOB, IP | Contract (account) |
| otp_codes, trusted_devices | C2 | Hashed destination, IP | Contract / legitimate interest (security) |
| consents | C2 / C3 evidence | Consent choices, guardian details | Legal obligation (proof of consent) |
| assistance_mandates | C2 | Who helps whom | Consent |
| artisan_profiles, businesses | C0 when published, else C2 | Name, trade, shop location, public phone (opt-in) | Consent (public profile) / contract |
| business_members | C2 | Membership | Contract |
| verification_requests | C2 | Decision data | Legitimate interest (trust & safety) / consent |
| verification_documents | **C3** | ID documents, numbers | Consent; DPIA required |
| products, services | C0 | (Business data) | Contract |
| enquiries, enquiry_messages | C2 | Messages, contact preferences | Contract |
| reports | C2 | Reporter identity, allegations | Legitimate interest |
| apprentice_profiles | C2 / **C3 for minors** | Education, guardian | Consent (guardian for minors) |
| apprenticeship_* | C2 | Applications, placements | Consent / contract |
| student_profiles | C2 | Matric no., institution, course | Consent / contract |
| institution_coordinators | C2 | Staff identity | Contract / legitimate interest |
| siwes_* | C2 | Applications, placements, logbook | Consent / contract |
| training_registrations | C2 | Interest/registration | Consent |
| innovation_submissions | C2 (C0 if showcased) | Ideas, team names | Consent |
| leadership_profiles | C0 only with consent | Name, office, photo, bio | Consent |
| notifications, preferences, deliveries | C2 | Messages metadata | Contract |
| contact_messages | C2 | Name, contact, message | Legitimate interest |
| media (private) | **C3** | Documents, consent images | As parent record |
| audit_logs | C1 (redacted C2) | Actor IDs, IPs | Legal obligation / legitimate interest (security) |
| data_subject_requests, breach_register | C2 / C1 | Requester details | Legal obligation |
| search_queries, analytics_daily | C1 | None (anonymised) | — |

---

## 9. Assumptions and open decisions affecting the schema

| Ref | Item | Schema handling |
|---|---|---|
| D-02 | OTP channels | `channel` columns already allow sms/whatsapp/voice/email |
| D-03 | Hausa timing | All content translatable from day one; no migration needed to add Hausa or other languages |
| D-05 | NIN verification | Not stored at MVP; future `identity_verifications` table holds provider reference only, after DPIA |
| D-06 | Payments | No payment tables at MVP |
| D-07 | Minors | `is_minor`, guardian fields (ENC), `pending_guardian_consent` state; minimum age is a setting |
| D-08 | SIWES chain | `endorsement_required` captured per application from setting; logbook behind flag |
| D-10 | Retention | Periods held in `settings.retention.*` |
| D-11 | Reviews | `reviews` table defined, created only when flag enabled |
| D-12 | Pre-listed businesses | `claimed_at`, `import_source_id` |
| D-16 | Voice notes | Would add `audio` media collection on listings/enquiries/applications; no schema change beyond media |
| D-17 | Help Desk | `assistance_mandates`, `assisted_by_user_id`, `on_behalf_of_user_id` |
| D-18 | Multi-currency display | Future `exchange_rates`; prices remain NGN kobo |
| A-10 | Trade sections | Tables empty until OPMDA data is supplied; no invented seed data |

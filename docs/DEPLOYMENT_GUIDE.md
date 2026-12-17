# DEPLOYMENT GUIDE (PLANNING DRAFT): Old Panteka Digital

| Item | Value |
|---|---|
| Gate | **Gate 3: Technical Architecture. PENDING OWNER APPROVAL** |
| Author | Agent 9, Integration & Deployment (with Agent 4) |
| Date | 17 December 2026 |
| Status | **Planning draft only.** Nothing has been provisioned, purchased, configured or deployed. |

> ## ⚠️ No public deployment without owner approval
> No environment will be made publicly reachable, no domain pointed, and no real personal data loaded until the owner gives **written approval** at the relevant gate. Staging is protected (password + `noindex`) and uses fake or consented test data only.

---

## Contents
1. Environments
2. Hosting requirements
3. Environment variable catalogue
4. Domain, DNS, SSL and email authentication
5. CI/CD outline
6. Deployment procedure (zero-downtime)
7. Backup schedule (RPO/RTO)
8. Restore drill procedure
9. Monitoring and alerting
10. Go-live checklist (for later gates)
11. Open decisions

---

## 1. Environments

| Environment | Purpose | Data | Access | Hosting |
|---|---|---|---|---|
| **Local** | Development by agents/maintainers | Factories/seeders with fake data only | Developer machine (Docker/Laravel Sail or Herd) | Local; SMS/WhatsApp/email drivers = `log`; storage = local/MinIO |
| **Staging** | Owner previews, QA (Agent 8), usability testing | Fake data + owner-supplied consented samples; **never** a copy of production personal data | HTTP basic auth or Cloudflare Access + `noindex`, staging subdomain | Tier 0 VPS (`SYSTEM_ARCHITECTURE.md` §16) |
| **Production** | Live platform (after approval) | Real data | Public site; admin restricted (2FA, optional Cloudflare Access) | Tier 1 (recommended) or Tier 3 if in-country hosting required |

Rules
- Configuration differs only through environment variables; same build artifact promoted from staging to production.
- Staging sends SMS/WhatsApp only to an allowlist of test numbers (`OTP_TEST_ALLOWLIST`).
- Production data is never copied to staging or local. If a realistic dataset is needed, use an anonymisation script reviewed by the DPO.

---

## 2. Hosting requirements

### 2.1 Production server (Tier 1, single VPS)

| Component | Requirement |
|---|---|
| OS | Ubuntu Server LTS (current LTS at build time), unattended security upgrades |
| CPU / RAM / disk | 4 vCPU / 8 GB RAM / ≥ 160 GB SSD (NVMe preferred) |
| Web server | Nginx (HTTP/2, gzip/brotli), `client_max_body_size 12m` |
| PHP | PHP 8.3+ FPM with extensions: `pdo_pgsql`, `pgsql`, `mbstring`, `intl` (needed for locale/number formatting), `gd` or `imagick` (+ WebP/AVIF/HEIC support), `exif`, `fileinfo`, `bcmath`, `redis`, `zip`, `opcache`, `sodium`; Argon2 support in PHP build |
| Database | PostgreSQL 16+ with `pg_trgm`, `unaccent`, `citext`; WAL archiving enabled; listens on localhost only |
| Cache/queue | Redis 7, localhost only, password set, `maxmemory` policy configured |
| Workers | Supervisor (or systemd) running Laravel Horizon; scheduler via cron every minute |
| Antivirus | ClamAV daemon (`clamd`) + `freshclam` |
| PDF/QR | QR generated in PHP; PDF renderer selected at Gate 5 (must run without network access to user-supplied URLs) |
| Build tooling | Node.js LTS **only in CI** for asset build (not required on server) |
| Firewall | Allow 80/443 from Cloudflare IP ranges only (origin locked), 22 from admin IPs/VPN only; everything else closed |
| SSH | Key-only, no root login, fail2ban, named user accounts |
| Time | NTP sync, server in UTC; app displays `Africa/Lagos` |
| External | Object storage (2 buckets + backup bucket in a second provider/region), Cloudflare, SMS/WhatsApp/email providers, error tracking, uptime monitoring |

### 2.2 Staging
Same stack, smaller VPS (2 vCPU / 4 GB), separate database, separate buckets, separate provider keys.

### 2.3 Residency variant (Tier 3)
If the owner requires in-country hosting (D-04): Nigerian data-centre VPS/cloud with the same software stack; object storage in-country if available (otherwise MinIO on a second server); off-site backups to a second Nigerian location; Cloudflare in front (note: CDN caching of public content only; private documents bypass the CDN).

---

## 3. Environment variable catalogue

Names only. **No values or secrets in this document or in the repository.** `.env.example` (Agent 9) will mirror this list. "Secret" = must be stored as a secret and rotated per `SECURITY_DOCUMENTATION.md` §11.

### 3.1 Application

| Variable | Purpose | Secret | Local | Staging | Prod |
|---|---|---|---|---|---|
| `APP_NAME` | Display name | | ✓ | ✓ | ✓ |
| `APP_ENV` | `local` / `staging` / `production` | | ✓ | ✓ | ✓ |
| `APP_KEY` | Encryption key | **Yes** | ✓ | ✓ | ✓ |
| `APP_PREVIOUS_KEYS` | Key rotation | **Yes** | | ✓ | ✓ |
| `APP_DEBUG` | Must be `false` outside local | | ✓ | ✓ | ✓ |
| `APP_URL` | Canonical base URL | | ✓ | ✓ | ✓ |
| `APP_SHORT_URL` | Base for `/p/{code}` links/QR (may equal `APP_URL`) | | | ✓ | ✓ |
| `APP_TIMEZONE` | `UTC` (display tz separate) | | ✓ | ✓ | ✓ |
| `APP_DISPLAY_TIMEZONE` | `Africa/Lagos` | | ✓ | ✓ | ✓ |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE` | `en` | | ✓ | ✓ | ✓ |
| `APP_SUPPORTED_LOCALES` | e.g. `en,ha` | | ✓ | ✓ | ✓ |
| `HASH_DRIVER` | `argon2id` | | ✓ | ✓ | ✓ |
| `HASH_PEPPER` | HMAC pepper for `*_hash` lookup columns | **Yes** | ✓ | ✓ | ✓ |
| `TRUSTED_PROXIES` | Cloudflare ranges | | | ✓ | ✓ |
| `ADMIN_PATH` | Admin panel path | | ✓ | ✓ | ✓ |
| `ADMIN_IP_ALLOWLIST` | Optional CIDR list | | | ✓ | ✓ |
| `ADMIN_SESSION_IDLE_MINUTES` | Default 30 | | ✓ | ✓ | ✓ |
| `STAGING_BASIC_AUTH_USER`, `STAGING_BASIC_AUTH_PASSWORD` | Staging protection | **Yes** | | ✓ | |

### 3.2 Database, cache, queue, session

| Variable | Purpose | Secret |
|---|---|---|
| `DB_CONNECTION` | `pgsql` | |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE` | Connection | |
| `DB_USERNAME`, `DB_PASSWORD` | App role (DML only) | **Yes** |
| `DB_MIGRATOR_USERNAME`, `DB_MIGRATOR_PASSWORD` | DDL role used only during deploy | **Yes** |
| `DB_SSLMODE` | `prefer` local / `require` if DB remote | |
| `REDIS_HOST`, `REDIS_PORT` | Redis | |
| `REDIS_PASSWORD` | Redis auth | **Yes** |
| `CACHE_STORE` | `redis` | |
| `QUEUE_CONNECTION` | `redis` | |
| `SESSION_DRIVER` | `redis` | |
| `SESSION_LIFETIME` | Minutes (public) | |
| `SESSION_SECURE_COOKIE` | `true` outside local | |
| `SESSION_DOMAIN` | Cookie domain | |
| `TRUSTED_DEVICE_DAYS` | Default 90 | |
| `SANCTUM_STATEFUL_DOMAINS` | Own domain(s) only | |
| `HORIZON_ALLOWED_EMAILS` | Admins allowed to view Horizon (behind admin guard) | |

### 3.3 Storage and media

| Variable | Purpose | Secret |
|---|---|---|
| `FILESYSTEM_DISK` | Default disk | |
| `MEDIA_PUBLIC_DISK`, `MEDIA_PRIVATE_DISK` | Disk names | |
| `S3_PUBLIC_KEY`, `S3_PUBLIC_SECRET` | Public bucket credentials (scoped) | **Yes** |
| `S3_PUBLIC_BUCKET`, `S3_PUBLIC_REGION`, `S3_PUBLIC_ENDPOINT`, `S3_PUBLIC_URL` | Public bucket + CDN URL | |
| `S3_PRIVATE_KEY`, `S3_PRIVATE_SECRET` | Private bucket credentials (scoped) | **Yes** |
| `S3_PRIVATE_BUCKET`, `S3_PRIVATE_REGION`, `S3_PRIVATE_ENDPOINT` | Private bucket | |
| `S3_USE_PATH_STYLE_ENDPOINT` | Provider-dependent | |
| `PRIVATE_URL_TTL_SECONDS` | Default 300 | |
| `UPLOAD_MAX_IMAGE_MB`, `UPLOAD_MAX_DOCUMENT_MB` | 8 / 10 | |
| `CLAMAV_SOCKET` (or `CLAMAV_HOST`, `CLAMAV_PORT`) | Scanner | |
| `IMAGE_DRIVER` | `gd` / `imagick` | |

### 3.4 Messaging (OTP, SMS, WhatsApp, email)

| Variable | Purpose | Secret |
|---|---|---|
| `SMS_DRIVER` | `log` / provider name | |
| `SMS_API_KEY` | Provider key | **Yes** |
| `SMS_SENDER_ID` | Registered sender ID | |
| `SMS_WEBHOOK_SECRET` | Delivery-report verification | **Yes** |
| `VOICE_OTP_ENABLED` | Fallback toggle | |
| `WHATSAPP_ENABLED` | Feature toggle | |
| `WHATSAPP_ACCESS_TOKEN` | Meta Cloud API token | **Yes** |
| `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID` | Meta identifiers | |
| `WHATSAPP_APP_SECRET` | Webhook HMAC verification | **Yes** |
| `WHATSAPP_VERIFY_TOKEN` | Webhook subscription challenge | **Yes** |
| `OTP_TTL_SECONDS` | Default 600 | |
| `OTP_MAX_ATTEMPTS` | Default 5 | |
| `OTP_RESEND_COOLDOWN_SECONDS` | Default 60 | |
| `OTP_TEST_ALLOWLIST` | Staging-only allowlist of test numbers | |
| `SMS_DAILY_BUDGET_NGN`, `SMS_MONTHLY_BUDGET_NGN` | Spend caps (owner-set) | |
| `OTP_ALLOWED_COUNTRIES` | `NG` at launch | |
| `MAIL_MAILER` | `log` / `ses` / `smtp` / provider | |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION` | SMTP (if used) | |
| `MAIL_USERNAME`, `MAIL_PASSWORD` (or provider API key) | Credentials | **Yes** |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | Sender | |

### 3.5 Security, bots, monitoring, analytics

| Variable | Purpose | Secret |
|---|---|---|
| `TURNSTILE_SITE_KEY` | Public key | |
| `TURNSTILE_SECRET_KEY` | Server verification | **Yes** |
| `SENTRY_LARAVEL_DSN` (or GlitchTip DSN) | Error tracking | **Yes** (treat as secret) |
| `SENTRY_ENVIRONMENT`, `SENTRY_TRACES_SAMPLE_RATE` | Tracking config | |
| `LOG_CHANNEL`, `LOG_LEVEL`, `LOG_STACK` | Logging | |
| `ANALYTICS_DRIVER` | `none` / `plausible` / `umami` / `internal` | |
| `ANALYTICS_SITE_ID`, `ANALYTICS_SCRIPT_URL` | Self-hosted analytics | |
| `HEALTHCHECK_TOKEN` | Protects detailed health endpoint (public `/api/v1/health` stays minimal) | **Yes** |

### 3.6 Backups

| Variable | Purpose | Secret |
|---|---|---|
| `BACKUP_DISK` | Backup destination disk | |
| `BACKUP_S3_KEY`, `BACKUP_S3_SECRET` | Write-only where supported | **Yes** |
| `BACKUP_S3_BUCKET`, `BACKUP_S3_REGION`, `BACKUP_S3_ENDPOINT` | Second provider/region | |
| `BACKUP_ARCHIVE_PASSWORD` / `BACKUP_ENCRYPTION_KEY` | Encrypts archives before upload; copy held offline by owner | **Yes** |
| `PGBACKREST_*` / `WALG_*` | WAL archiving config (tool chosen at Gate 5) | Some **Yes** |
| `BACKUP_NOTIFY_EMAIL` | Success/failure notices | |

### 3.7 Feature flags (defaults pending owner decisions)

| Variable | Default | Decision |
|---|---|---|
| `FEATURE_HAUSA` | `true` when UI translation ready | D-03 |
| `FEATURE_WHATSAPP_OTP` | `false` until Meta approval | D-02 |
| `FEATURE_PASSWORD_LOGIN_PUBLIC` | `true` (optional password) | D-02 |
| `FEATURE_HELPDESK` | `true` | D-17 |
| `FEATURE_PAPER_CONSENT` | `false` until DPO approves | D-17 |
| `FEATURE_REVIEWS` | `false` | D-11 |
| `FEATURE_PAYMENTS` | `false` | D-06 |
| `FEATURE_NIN_VERIFICATION` | `false` | D-05 |
| `FEATURE_SIWES_LOGBOOK` | `false` | D-08 |
| `FEATURE_VOICE_NOTES` | `false` | D-16 |
| `FEATURE_MULTI_CURRENCY_DISPLAY` | `false` | D-18 |

(Feature flags may alternatively live in the `settings` table so admins can toggle them; env values act as hard defaults.)

---

## 4. Domain, DNS, SSL and email authentication

| Item | Plan |
|---|---|
| Domain | **Pending owner** (Gate 1 info request #5). Options: `.ng` / `.com.ng` via a NiRA-accredited registrar; optionally a `.com` for international recognition (D-21). Registered **in the owner's/controller's name**, not an agency's. Auto-renew on; registrar account with 2FA. |
| DNS | Cloudflare (free plan sufficient). Records: apex + `www` (redirect to canonical), `staging.` (Access-protected), `media.` (CDN for public bucket), mail records. |
| TLS | Cloudflare edge certificate + **Full (strict)** mode with a Cloudflare Origin Certificate (or Let's Encrypt via certbot) on Nginx; TLS 1.2 minimum; automatic HTTPS rewrites; HSTS enabled after verification; HSTS preload only after owner approval. |
| CAA | Restrict issuance to the CAs in use. |
| Email authentication | SPF, DKIM (provider keys), DMARC starting at `p=none` with reporting, moving to `quarantine`/`reject` after monitoring. Transactional mail from a subdomain (e.g. `notify.`) to protect the main domain's reputation. |
| SMS sender ID | Register brand sender ID with the SMS provider (and any required NCC/operator processes) well before launch: lead time can be weeks. |
| WhatsApp | Meta Business verification, display name approval and EN/HA template approval before enabling. |
| Search engines | Google Search Console + Bing Webmaster Tools verified via DNS TXT on **owner-held accounts**; sitemaps submitted at launch only. |
| Robots | Staging: `Disallow: /` + `X-Robots-Tag: noindex` + auth. Production: allow public pages; disallow dashboards, helpdesk, search-with-filters. |

---

## 5. CI/CD outline

Git host to be confirmed (GitHub assumed for planning). Protected `main` branch; pull requests require passing checks and at least one review (Agent 8 for milestone merges).

```mermaid
flowchart LR
    PR[Pull request] --> L[Lint: Pint, Blade/JS lint]
    L --> SA[Static analysis: Larastan]
    SA --> T[Tests: Pest unit + feature<br/>Postgres + Redis services]
    T --> SEC[composer audit, npm audit,<br/>secret scan]
    SEC --> B[Build assets: Vite<br/>Lighthouse CI budget check]
    B --> M{Merge to main}
    M --> ST[Auto-deploy to STAGING]
    ST --> E2E[E2E smoke + ZAP baseline<br/>Agent 8]
    E2E --> GATE{Owner approval<br/>manual gate}
    GATE -->|approved release tag| PROD[Deploy to PRODUCTION]
    PROD --> SMK[Post-deploy smoke checks]
```

| Stage | Detail |
|---|---|
| Lint / format | Laravel Pint; Prettier/ESLint for minimal JS |
| Static analysis | Larastan at an agreed level |
| Tests | Pest; real PostgreSQL in CI (not SQLite) so constraints, FTS and partial indexes are tested |
| Security | `composer audit`, `npm audit --omit=dev`, gitleaks, dependency update bot |
| Performance | Lighthouse CI against budgets (`SYSTEM_ARCHITECTURE.md` §14) on key pages |
| Accessibility | axe checks on key pages (Agent 8) |
| Artifact | Built once (vendor + compiled assets), versioned by commit SHA |
| Staging deploy | Automatic on `main` |
| Production deploy | **Manual, owner-approved**, from a release tag; requires a successful pre-deploy backup |
| Secrets | CI secrets scoped per environment; production deploy key usable only by the protected production job |

---

## 6. Deployment procedure (zero-downtime)

Release-directory (symlink) strategy, e.g. with Deployer or a scripted equivalent in `deploy/`:

1. Pre-checks: CI green, release tag approved, disk space, backup of the last 15 minutes confirmed (WAL) + on-demand logical dump for releases with migrations.
2. Upload artifact to `releases/{timestamp}`; link shared `.env` and `storage/`.
3. `php artisan migrate --force` using the **migrator** DB role. Migrations must be backwards-compatible with the running release (expand → migrate data → contract over two releases).
4. `php artisan optimize` (config, route, view, event caches); `filament:optimize` if applicable.
5. Atomically switch `current` symlink; reload PHP-FPM gracefully.
6. `php artisan horizon:terminate` (Supervisor restarts workers on new code).
7. Purge Cloudflare cache for changed assets (hashed assets need no purge) and tagged pages if needed.
8. Smoke tests: home, search, login OTP (test number), listing page, admin login page, health endpoint.
9. Rollback: switch symlink to previous release; if a migration must be reversed, restore per §8 (destructive down-migrations are not relied upon in production).
10. Maintenance mode (`php artisan down` with a secret bypass and a friendly EN/HA page) only for migrations that cannot be done online.

---

## 7. Backup schedule (RPO/RTO)

### 7.1 Targets (proposed; owner approval required)

| Tier | RPO (max data loss) | RTO (max time to restore service) |
|---|---|---|
| Tier 1 (single VPS) | **≤ 15 minutes** for database; ≤ 24 h for media metadata conversions (regenerable) | **≤ 8 hours** (rebuild VPS + restore) |
| Tier 2+ (managed DB, separate nodes) | ≤ 5 minutes | ≤ 2 hours |

### 7.2 Schedule

| What | How | Frequency | Retention | Location |
|---|---|---|---|---|
| PostgreSQL WAL | Continuous archiving (pgBackRest or WAL-G), encrypted | Continuous (archive at least every 5–15 min via `archive_timeout`) | 14 days of PITR | Off-site object storage, different provider/region |
| PostgreSQL base backup | pgBackRest/WAL-G full | Weekly full + daily differential | 4 weekly fulls | Off-site |
| Logical dump | `pg_dump -Fc`, encrypted (`spatie/laravel-backup` or script) | Nightly | 14 daily, 8 weekly, 12 monthly | Off-site |
| Public media bucket | Bucket versioning + nightly sync to backup bucket | Nightly | 30 days of versions | Second provider/region |
| Private media bucket | Versioning + nightly encrypted sync | Nightly | 30 days (retention purges must also propagate: purged files expire from backup within 30 days) | Second provider/region |
| Config & deploy scripts | In repository (no secrets); `.env` in secrets store/escrow | On change | — | Repo + owner-held encrypted escrow |
| Redis | Not backed up (cache/queues are rebuildable); queued jobs tolerate loss via retries/reconciliation | — | — | — |
| Audit hash anchors | Latest hash exported | Daily | Indefinite | Off-site |

Backup jobs report success/failure to email + monitoring; a missing backup triggers an alert within 2 hours.

---

## 8. Restore drill procedure

Run **quarterly** on an isolated server (never over production), plus after any major infrastructure change. Record results in a drill log (date, duration, RPO achieved, issues).

1. **Provision** a temporary VPS from the documented server setup (`deploy/` scripts); no public DNS; firewall closed except to the operator.
2. **Fetch** the latest base backup + WAL from off-site storage using read-only backup credentials.
3. **Decrypt** with the backup key retrieved from escrow (tests that the key is actually available).
4. **Restore** PostgreSQL to a chosen point in time (e.g. 30 minutes ago) with pgBackRest/WAL-G PITR; separately, restore last night's logical dump into a scratch database and compare row counts of key tables.
5. **Restore media**: sync a sample (and periodically all) of public and private buckets from backup; verify checksums (`media.sha256`).
6. **Deploy** the current release against the restored DB with a staging `.env` (SMS/WhatsApp/email drivers = `log` so no real messages are sent).
7. **Verify**: app boots; migrations status clean; log in as a test admin; open sample listing, enquiry, verification document (signed URL works); audit hash chain verification job passes; record counts within expected range.
8. **Measure** elapsed time (vs RTO) and data recency (vs RPO).
9. **Destroy** the temporary server and any decrypted copies; record evidence in the drill log; raise issues for any failure.

Production restore (real incident) follows the same steps, then: freeze writes (maintenance mode), restore to the last safe point, switch DNS/origin or rebuild in place, run integrity checks, communicate per incident plan (`SECURITY_DOCUMENTATION.md` §14).

---

## 9. Monitoring and alerting

| What | Tool (candidate) | Alert threshold (initial) |
|---|---|---|
| Uptime (home, search, login, API health) | UptimeRobot / Better Stack | 2 consecutive failures (1-min checks) |
| Errors | Sentry / GlitchTip (PII scrubbing) | New error type; error rate spike |
| Server resources | Provider metrics / Netdata / node exporter | CPU > 85 % 10 min; RAM > 90 %; disk > 80 % |
| Queues | Horizon metrics | Wait time > 5 min; failed jobs > 10/hour |
| Database | pg stats, slow query log (> 500 ms) | Connections > 80 %; replication/WAL archive failures |
| Backups | Backup job notifications | Any failure; no success in 26 h |
| TLS / domain | Uptime tool cert check; registrar | Cert < 14 days; domain < 30 days to expiry |
| SMS/WhatsApp spend | App metrics from `notification_deliveries` | 50 % / 80 % / 100 % of budget; hourly anomaly |
| OTP delivery | Delivery reports | Delivery success < 90 % over 1 h |
| Security | Audit alerts (see SECURITY §10), Cloudflare security events | As defined |
| Malware | ClamAV detections | Any detection |
| Performance | Real-user Core Web Vitals (analytics), Lighthouse CI | LCP p75 > 2.5 s |

Alerts go to the named maintainer and Agent 9 equivalents by email (and optionally WhatsApp/Telegram via the monitoring tool). An on-call rota is an owner decision (D-14).

---

## 10. Go-live checklist (for later gates, not now)

- [ ] Owner written approval for public deployment
- [ ] Data controller and DPO named; privacy notice, terms and consent texts approved (EN/HA)
- [ ] DPIA completed and signed
- [ ] DPAs signed with hosting, storage, SMS, WhatsApp, email, monitoring providers; transfer basis recorded
- [ ] Domain registered in owner's name; DNS, TLS, SPF/DKIM/DMARC verified
- [ ] SMS sender ID approved; WhatsApp templates approved (if used)
- [ ] Budgets and caps configured
- [ ] Admin accounts created with 2FA; break-glass account sealed
- [ ] Backups running and **one successful restore drill** completed
- [ ] Monitoring and alerting verified (test alerts received)
- [ ] Agent 8 QA, security and accessibility sign-off; penetration test (if approved)
- [ ] Content: no unsourced history claims; leadership consents on file; image rights confirmed
- [ ] Help Desk agents trained; consent scripts printed
- [ ] Rollback plan rehearsed

---

## 11. Open decisions

| Ref | Decision |
|---|---|
| D-04 | Hosting budget and residency (Tier 1 vs Tier 3) |
| D-02 | SMS provider, WhatsApp enablement, OTP budget caps |
| D-14 | Maintainer, on-call arrangement, SLA |
| D-21 | Domain name(s) and canonical domain |
| — | Git host and CI provider (GitHub assumed) |
| — | RPO/RTO targets (§7.1) |
| — | Monitoring tool choices (SaaS vs self-hosted, cost) |

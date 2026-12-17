# Agent Assignments

Status key: COMPLETED · IN PROGRESS · PENDING APPROVAL · BLOCKED · NOT STARTED

| # | Agent | Owns (boundary) | Gate 1 task | Status |
|---|---|---|---|---|
| 0 | Lead Architect / Coordinator | Integration decisions, `docs/` index, cross-agent interfaces, reports to owner | Discovery report | COMPLETED (pending approval) |
| 1 | Research & Documentation | `docs/HISTORICAL_RESEARCH.md`, `docs/HISTORICAL_REFERENCES.md`, image inventory, History page copy | Gate 2: historical research, references, image inventory | COMPLETED, PENDING APPROVAL (snippet-based; full-text reading blocked) |
| 2 | UI/UX Design | `docs/UI_UX_DESIGN_GUIDE.md`, `design/` (tokens, prototypes, assets) | Gate 4: design guide and 22-page static prototype | COMPLETED, PENDING APPROVAL |
| 3 | Frontend Development | Layouts, shared components, CSS/JS, `lang/` (en/ha), PWA | n/a (Gate 6) | NOT STARTED |
| 4 | Backend & Database Architect | Models, migrations, policies, identity/RBAC, shared services, `docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`, `docs/SYSTEM_ARCHITECTURE.md` | Gate 3: architecture, schema, API, security docs | COMPLETED, PENDING APPROVAL |
| 5 | Marketplace & Directory | Marketplace/Directory domain, routes, views, admin resources | n/a (Gate 6) | NOT STARTED |
| 6 | Skills & SIWES | Skills/Apprenticeship/SIWES/Training domain, routes, views, admin resources | n/a (Gate 6) | NOT STARTED |
| 7 | Administration & CMS | Content domain, admin panel resources for content, public content pages | n/a (Gate 6) | NOT STARTED |
| 8 | Security & QA | `tests/`, `e2e/`, `docs/TESTING_REPORT.md`, `docs/SECURITY_DOCUMENTATION.md` (review) | n/a (reviews each milestone) | NOT STARTED |
| 9 | Integration & Deployment | CI, `deploy/`, `.env.example`, infra config, dependency manifests, `docs/DEPLOYMENT_GUIDE.md` | Gate 3: DEPLOYMENT_GUIDE.md (planning draft) | COMPLETED, PENDING APPROVAL |

## Working rules
1. One owner per file or folder. Other agents ask the owner for a change instead of editing it themselves.
2. Shared models (User, Media, Role) and the admin panel provider belong to Agent 4 only.
3. Dependency manifests (package/composer files) change only through Agent 9.
4. Each module's migrations carry a module prefix, so filenames never clash.
5. Module agents use shared UI components but do not change the design system. Changes go to Agents 2 and 3.
6. Agents hand over work through documented deliverables and interface notes. Where an input is missing, they record it as a dependency instead of inventing it.
7. Agent 8 reviews every milestone independently before it is integrated.

## Notes added after Gate 3
- "Market Help Desk Agent" is a **platform user role** (market office staff who register artisans with consent). It is not a development agent. It is defined in `SYSTEM_ARCHITECTURE.md` §7–8.
- Test ownership: Agent 8 owns `tests/` and `e2e/` structure and the independent review. Each module agent writes unit/feature tests for its own module inside `tests/<Module>/`, and Agent 8 reviews them.
- Safeguarding: minors in apprenticeship and scrap-collection work (raised by Agent 1) are assigned to Agent 6 (workflow) and Agent 8 (review). See decision D-07.

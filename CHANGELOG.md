# Changelog

## 1.3.0 — 2026-12-15

- **Anti-Personification Guard** — The server screens AI replies in Ask, Research, Schoolwork and Play before they reach the child or enter activity history. It checks for claims of human identity or feelings, offers of friendship or romance, and language encouraging dependency or secrecy.
- **What families see** — A short AI identity reminder replaces a rejected reply. Games can fall back to built-in content. The guard alone never raises an alert about the child. The original turn and provider cost still count.
- **Upgrade from 1.2.3** — The guard is on automatically. No new settings, credentials, database migration or additional AI calls are required. The rules focus on English and can miss indirect phrasing or misread fictional dialogue. See [coverage and limitations](docs/THREAT_MODEL.md#anti-personification-guard).

## 1.2.3 — 2026-12-14

- **Production upgrade** — Set `SESSION_SECRET` or `APP_KEY` before starting the server. Reuse your existing encryption secret, including the contents of a legacy `data/.encryption_secret` file. See the [upgrade guide](SELF_HOSTING.md#upgrading-an-existing-installation).
- **Backup and restore** — Use `npm run restore -- <backup-file>` with the server stopped. The CLI now rejects conflicting operations.
- **Quiet Hours** — In Parent Settings → Everyday Limits, add daily, weekday or weekend windows. The family time zone determines when each window starts. Friday bedtime can extend into Saturday. Overlapping windows keep the Treehouse asleep until the last one ends. Extra minutes do not override Quiet Hours. Remove all windows and save to turn the feature off. Existing households start with no windows.


## 1.2.2 — 2026-11-12

- **Protected First-Run Setup (`SETUP_TOKEN`)**:
  - Added a dedicated setup-token input to the initial family initialization screen when `SETUP_TOKEN` is configured on the instance.
  - Eliminated token transmission in URL query strings to avoid leaking secrets in reverse-proxy or web server access logs; tokens are accepted strictly via the JSON request body or `x-setup-token` header.
  - Kept `/api/bootstrap` non-leaking (`setupTokenRequired: boolean`).
  - Added test suite covering protected setup, wrong-token rejection, header/body transmission, query-param rejection, and replay protection.
- **Docker Networking & Default Security**:
  - Defaulted `docker-compose.yml` host port binding to `127.0.0.1:4120:4120` (`${MARMALADE_BIND_IP:-127.0.0.1}`) to prevent unintended exposure on public networks.
  - Documented LAN configuration (`MARMALADE_BIND_IP=0.0.0.0`) for home Wi-Fi access alongside reverse-proxy (Caddy, Nginx, Cloudflare Tunnel) configurations for public VPS deployments.
  - Recommended `SETUP_TOKEN` across `fly.example.toml`, `render.yaml`, and self-hosting documentation.
- **Honest Onboarding & Quickstart Accuracy**:
  - Clarified the first-run experience in `README.md` and `SELF_HOSTING.md`: launch container -> 60-second household setup (parent & child logins) -> instant Demo Mode with zero API keys required.
- **Provider Compliance & Model Guidance Verification**:
  - Aligned OpenAI descriptions with current Under-18 API Guidance: recommend safety-aligned models (`gpt-4o-mini`, `gpt-4o`) with system instructions, avoiding static "flagship" labels.
  - Clarified COPPA parental consent and under-13 Zero Data Retention (ZDR) requirements for self-hosters.
  - Clarified that ZDR status in the UI represents parent self-acknowledgment and preflight connectivity testing, rather than independent API-level contract verification.
- **Search Pricing Claims**:
  - Corrected Brave Search API documentation to reference developer credit plans and official pricing at `brave.com/search/api` rather than an outdated fixed 2,000 queries per month allowance.

## 1.2.1 — 2026-11-11

- **Finalized Marmalade Project Rename**:
  - Replaced legacy Sprout naming across documentation, deployment files, and user-visible messages.
  - Introduced `MARMALADE_PORT`, `MARMALADE_HOST`, and `MARMALADE_DB_PATH` environment variables with silent backward-compatible fallback to `SPROUT_*`.
  - Defaulted new database paths to `data/marmalade.db`, session cookies to `marmalade_session`, and CSRF protection headers to `X-Marmalade-CSRF` while transparently accepting legacy `sprout.db`, `sprout_session`, and `X-Sprout-CSRF`.
  - Renamed internal database and application classes to `MarmaladeDatabase` and `MarmaladeApp` with backward-compatible aliases.
- **Documentation Claims & Specification Alignment**:
  - Aligned privacy claims: clarified that Marmalade is private by design and fully offline with Ollama, while cloud providers receive redacted prompts under their respective terms.
  - Updated PII redaction description to clearly state it is a safety net rather than an absolute guarantee.
  - Clarified Trivia Arcade rules to specify finite 10-question rounds with scores for the round rather than unbounded streaks.
  - Aligned child crisis helpline numbers for India to Tele-MANAS (14416) and Childline (1098) across all documentation.
  - Standardized supported age range to ages 6–16 across all documentation and Study Nook calibration.
  - Replaced third-party documentation links with official Khan Academy help resources.
- **Repository Hygiene & Community Standards**:
  - Added `CITATION.cff` for academic and community citation.
  - Added GitHub issue templates for new story genres/trivia packs and non-security safety concerns.
  - Documented five good first issue starter tasks on the roadmap.

## 1.2.0 — 2026-11-11

- **Official Open-Source Release**: Complete open-sourcing under the MIT License with multi-architecture GHCR publishing (`linux/amd64`, `linux/arm64`).
- **Sanctuary Learning Workspace**: Four distinct learning spaces:
  - **Question Room (Ask & Learn)**: Bite-sized explanations with conversational boundaries (8 turn cap).
  - **Field Guide (Safe Web Research)**: Pluggable Brave Search API and private SearXNG support with numbered citation source cards.
  - **Study Nook (Schoolwork Coach)**: Socratic homework guidance calibrated to child age (6–16) that coaches rather than gives answers.
  - **Game Loft (Creative Play)**: Interactive Story Relay (6-act narrative arc with Craft Coach tips), dynamic Trivia Arcade (10-question rounds), and Twenty Questions.
  - **Treasure Chest**: Explicitly saved work notebook with Markdown exports.
- **Privacy by Architecture & Zero-Transcript Guarantee**:
  - The parent dashboard features zero chat history reading or transcript browsing.
  - Daily time allowances, cooldown breaks, and spend caps replace surveillance feeds.
  - Transient session memory automatically expires 15 minutes after idle, on logout, or on server restart.
  - Zero external telemetry: No analytics, tracking pixels, or remote CDNs. All fonts (Fredoka, Nunito, Outfit) and icons are bundled locally with strict CSP.
- **Defense-in-Depth Child Safety**:
  - Immediate crisis intervention with localized helpline resources (US/Canada 988, UK 111, India 14416 / 1098, International).
  - Domestic abuse disclosure protection: suppresses parental dashboard alerts to safeguard children while providing immediate helpline support.
  - PII filtering: catches common patterns (emails, phone numbers, street addresses, school names, full names) before prompts reach a cloud provider. It's a safety net, not a guarantee.
  - Input XML delimiter escaping to prevent prompt boundary breakout.
- **Provider Compliance & Multi-Provider Support**:
  - Provider compliance gate restricts models not compliant with minor terms (Google Gemini restricted for minor workspaces).
  - 100% offline local AI support via Ollama (`llama3.2`, `gemma2:9b`).
  - Active commercial models via Anthropic Claude (`claude-haiku-5-5`, `claude-sonnet-5-5`) and OpenAI (`gpt-4o-mini`, `gpt-4o`).
- **Hardened Self-Hosting**:
  - Non-root container security with `su-exec` privilege-dropping entrypoint.
  - Header spoofing protection: explicit proxy trust verification (`TRUST_PROXY`, `FLY_APP_NAME`) and progressive delay per-username rate limiting.
  - AES-256-GCM encryption at rest for stored API keys keyed by per-instance secret.
  - Online SQLite hot backup and restore CLI (`npm run backup`, `npm run restore`) with automatic WAL/SHM file cleanup.
  - Direct parent password reset CLI (`npm run reset-password`).
  - First-run setup protection via `SETUP_TOKEN`.

## 1.1.0.0 — 2026-11-03

- Rebuilt parent onboarding and the daily dashboard, with visible connection readiness, household controls and read-only built-in guardrails.
- Reworked the child workspace into Ask, Research, Schoolwork and Play, with explicit saved-work reading, editing and exports.
- Added transient recovery, contextual Ask follow-ups, reliable provider errors, actual elapsed-time accounting and fractional API-cost estimates.
- Bounded AI conversations and creative contributions, added participation prompts and age-appropriate fan-fiction guidance, and preserved finite game rounds.
- Added a private SearXNG adapter and optional local service configuration; real web search still requires separate service validation.
- Improved mobile layouts, including expanded time controls, and added regression coverage and GitHub CI.
- Corrected provider privacy claims and disabled the legacy SQLite-on-Cloud-Storage deployment script. This release publishes code; it does not change the existing family cloud instance.

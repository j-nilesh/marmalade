# Marmalade Product Roadmap & Release Plan

> **Core Philosophy:** *Trust children. Govern the technology.*  
> Marmalade trades transcript surveillance for child privacy. Parental governance focuses on boundaries, time limits, model routing, and objective safety indicators—never an invasive activity feed.

---

## Current release

[**v1.3.0 — Anti-Personification Guard**](https://github.com/j-nilesh/marmalade/releases/tag/v1.3.0) shipped on 15 December 2026. The guard runs automatically in Ask, Research, Schoolwork and Play. Development is paused here.

The server screens model replies before displaying them or adding them to activity history. It checks for claims of human identity or feelings, offers of friendship or romance, and requests for secrecy or exclusive trust. A guard intervention alone does not raise an alert about the child.

The rules focus on English. Indirect wording can slip through, and quoted dialogue may trigger a replacement. See [coverage and limitations](docs/THREAT_MODEL.md#anti-personification-guard) and [example replies](tests/personification.test.ts). The design draws inspiration from [Kitegate](https://github.com/peter-manton/kitegate). Marmalade’s implementation and tests are original.

### Verification at release

- All 213 tests passed, including 66 new checks. The [verification workflow](https://github.com/j-nilesh/marmalade/actions/runs/49470609205) also checked TypeScript, the production build, documentation links and Compose settings.
- The [container image](https://github.com/j-nilesh/marmalade/pkgs/container/marmalade) supports Linux on AMD64 and ARM64. Upgrading from v1.2.3 requires no new credentials or database migration.
- The deployment passed health and database checks. The deployed guard replaced synthetic claims of being alive, being a best friend and sharing a secret. It allowed an ordinary astronomy answer. These checks used no family conversations or live AI requests.

## Next in v1.3

Both items are planned. Neither ships in v1.3.0.

1. **Optional parent alerts outside the dashboard.** Start by testing when alerts must be suppressed, including disclosures of abuse at home. Then add parent-configured email or webhook delivery, off by default. For eligible critical events, send only category, timestamp and activity mode. Keep transcripts and identifying details out of notifications and use no central relay.
2. **Research domain allowlists.** Let parents inspect and edit a starter list of educational sources in Field Guide, prefer or restrict results to those domains, or disable the list. Test domain matching and what children see when no eligible results remain.

## Earlier releases

| Release | What shipped |
| --- | --- |
| v1.2.3 | Quiet Hours with family time zones and overnight schedules, production secret checks and restore fixes. [Upgrade instructions](SELF_HOSTING.md#upgrading-an-existing-installation) |
| v1.2.2 | Protected first-run setup, local-only Docker binding by default and clearer provider guidance. |
| v1.2.1 | Marmalade rename, compatibility with existing Sprout installations, updated onboarding and screenshots. |
| v1.2.0 | Activity limits, privacy-preserving parent controls, safety interventions, provider checks and self-hosting support. |

See the [changelog](CHANGELOG.md) for version-by-version details.

---

## v1.4: Curiosity and agency (After that)

1. **"This Answer Seems Wrong" Button**: An inline flag on AI answers allowing the child to question an explanation and add a note on why. Flagged exchanges reach the parent dashboard *only because the child chose to share them*. Displays an encouraging message (*"Good catch! AIs make mistakes, and checking them makes you a great researcher."*). *(Status: Planned)*
2. **Share with My Parent**: A one-tap action on any saved story, research note, or completed trivia round that sends it to the parent dashboard. Parents can read the work and leave a short encouraging note back. Sharing is always the child's voluntary choice, preserving privacy while fostering family connection. *(Status: Planned)*
3. **Age-Band Presets**: Four developmental presets (**Ages 6–7**, **Ages 8–10**, **Ages 11–13**, and **Ages 14–16**). Each preset tunes vocabulary complexity, Socratic scaffolding depth, turn caps, and session lengths. Selected during setup and adjustable in parent settings. *(Status: Planned)*
4. **Multi-Child Households Evaluation**: Evaluate pulling multi-child support into v1.4 versus anchoring v2.0. *(Status: Planned)*  
   *Effort Estimate*: ~3–4 weeks of engineering (medium-to-high complexity). Requires database schema migrations to scope `daily_usage`, `saved_artifacts`, `ledger_notes`, and `extension_requests` to individual `user_id`s, separate child credentials, and sibling-proof storage isolation. Recommended as the cornerstone of v2.0 so v1.3 and v1.4 can ship high-value safety and agency features rapidly.

---

## v2.0: Households (Later)

1. **Multi-Child Household Support**: Complete multi-child profiles on a single family instance (if not shipped in v1.4). Separate child logins, individual age-band presets, per-child time allowances, and sibling-proof privacy isolation (one child cannot browse or edit another child's chest). *(Status: Planned)*
2. **No-Links Policy in Ask Mode**: Strict information hygiene separating quick Q&A from in-depth research. Outbound links and web images appear exclusively in **The Field Guide (Research)** where sources are domain-vetted and cited. **The Question Room (Ask)** stays completely self-contained text to prevent external distraction. *(Status: Planned)*

---

## Ideas we're considering (Under Exploration)

*Promising ideas under technical exploration with no strict release commitment:*
- **Values Packs**: Modular, cryptographically signed configuration files allowing families or homeschool groups to customize referral wording, regional emergency numbers, and sensitive topic guidance. *(Status: Planned)*
- **Translations & Localization**: Localizing the treehouse interface into additional languages, beginning with Hindi. *(Status: Planned)*

---

## Good First Issues

Looking to contribute to Marmalade? Here are starter issues for new contributors:

1. **New Trivia Pack** ([#2](https://github.com/j-nilesh/marmalade/issues/2)): Add a curated 10-question trivia pack on oceans, space exploration, or ancient history in `src/server/activities/engine.ts`.
2. **Translated Crisis Helplines** ([#3](https://github.com/j-nilesh/marmalade/issues/3)): Add regional youth crisis and support helplines for an additional country or language in `src/shared/safety.ts`.
3. **Documentation & Self-Hosting Guide** ([#5](https://github.com/j-nilesh/marmalade/issues/5)): Improve or clarify setup documentation for unRAID, TrueNAS, or Synology NAS deployments in `SELF_HOSTING.md`.
4. **Raspberry Pi 5 Test Report** ([#6](https://github.com/j-nilesh/marmalade/issues/6)): Test and document performance benchmarks running Marmalade with local Ollama (`llama3.2:1b` or `llama3.2:3b`) on Raspberry Pi 5.

Track all beginner-friendly tasks under the [`good first issue`](https://github.com/j-nilesh/marmalade/labels/good%20first%20issue) label.

---

## Why these design choices

Citable commercial and research precedents supporting Marmalade's technical decisions:

- **Structured Activities Over Open-Ended Chat:** Character.AI replaced open-ended bot chats for users under 18 with *Stories* (a bounded, choice-based format), validating Marmalade's decision to provide distinct modes with natural stopping points.  
  *Source:* [Character.AI Help Center](https://support.character.ai)
- **Per-Mode Turn Caps:** Extended unguided conversations significantly increase the likelihood of AI hallucination, sycophancy, and behavioral drift; bounded interactions keep models reliable.  
  *Source:* [Khan Academy Khanmigo Safety](https://support.khanacademy.org/hc/en-us/articles/17901155424281-What-safety-features-does-Khanmigo-have)
- **Prominent Limitation Disclosures:** Persistent disclosures reinforce that AI output can make mistakes, encouraging children to verify facts with parents, books, or teachers.  
  *Source:* [OpenAI Under-18 API Guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance)
- **Non-Surveillance Boundaries:** Youth privacy and safety research emphasizes that surveillance-based parental controls discourage healthy curiosity and trust, whereas structural limits protect safety without invading privacy.  
  *Source:* [Pinwheel Child Safety Research](https://www.pinwheel.com)

# Architecture decision records

These are claudalisk's standards for the apps it builds. Each ADR is written once here. The knowledge skills in [`skills/`](../skills) index the ADRs for their area and link to them through `${CLAUDE_PLUGIN_ROOT}/adr/…`. Claude loads an ADR only when the work needs it. A skill with `paths` loads when Claude works with matching files. The review skill, `/claudalisk:review`, plans a review from the same `paths` and ADR lines: a changed file is checked against the ADRs of every skill whose `paths` match it ([CLA-0023](0023-ready-signoff-and-merge.md)). Keep a skill's `paths` covering the files its ADRs govern.

An app's `AGENTS.md` wins where it differs. It lists each deliberate deviation by ADR id ([CLA-0028](0028-app-agents-md-wins.md)).

## Index

| ADR | Decision | Status | Area |
|---|---|---|---|
| [CLA-0001](0001-modular-monolith.md) | The backend is a modular monolith | accepted | backend-architecture |
| [CLA-0002](0002-interfaces-projects.md) | Modules are referenced only through their Interfaces projects | accepted | backend-architecture |
| [CLA-0003](0003-lean-interfaces-projects.md) | Module contracts are messages: POCOs in a lean Interfaces project, sent through the dispatcher | accepted | backend-architecture |
| [CLA-0004](0004-module-registration.md) | Module registration is idempotent and declares dependencies | accepted | backend-architecture |
| [CLA-0005](0005-modules-expose-thin-controllers.md) | Modules may expose their own API, and controllers stay thin | accepted | backend-architecture |
| [CLA-0006](0006-architecture-tests-by-convention.md) | Architecture tests discover modules by naming convention and prove that each rule can fail | accepted | backend-architecture |
| [CLA-0007](0007-persistence-owns-ef-core.md) | Each module owns its schema; cross-module work uses a unit of work or the queue | accepted | data-and-migrations |
| [CLA-0008](0008-migrations-are-a-deploy-step.md) | Migrations are an explicit deploy step | accepted | data-and-migrations |
| [CLA-0009](0009-no-data-changes-at-startup.md) | No data changes at startup | accepted | data-and-migrations |
| [CLA-0010](0010-applied-migrations-are-immutable.md) | Applied migrations are never edited | accepted | data-and-migrations |
| [CLA-0011](0011-fresh-database-migrates.md) | A fresh, empty database migrates end to end | accepted | data-and-migrations |
| [CLA-0012](0012-one-off-data-fixes.md) | Data fixes are EF Core migrations | accepted | data-and-migrations |
| [CLA-0013](0013-external-data-on-explicit-trigger.md) | External data is refreshed only on an explicit trigger, and never from tests | accepted | data-and-migrations |
| [CLA-0014](0014-frontend-stack-and-api-module.md) | The frontend is React, TypeScript and Vite, with React Router 7, oxlint, Vitest and a typed API client generated from OpenAPI | accepted | frontend |
| [CLA-0015](0015-ui-renders-api-values.md) | The UI renders what the API returns and never duplicates backend rules | accepted | frontend |
| [CLA-0018](0018-real-postgres-never-skipped.md) | Tests run on throwaway stacks with real PostgreSQL, and never skip silently | accepted | testing |
| [CLA-0019](0019-parallel-safe-tests.md) | Tests are parallel-safe | accepted | testing |
| [CLA-0020](0020-no-wall-clock-assertions.md) | No wall-clock assertions in tests | accepted | testing |
| [CLA-0021](0021-issue-driven-work.md) | All work is issue-driven | accepted | workflow |
| [CLA-0022](0022-bugs-found-become-issues.md) | Bugs found along the way become new issues | accepted | workflow |
| [CLA-0023](0023-ready-signoff-and-merge.md) | Open the pull request at the first push; review and verify before the uat deploy; the owner reviews on uat and merges | accepted | workflow |
| [CLA-0024](0024-owner-merges.md) | Only the owner merges, in GitHub | accepted | workflow |
| [CLA-0026](0026-no-real-data-or-secrets-in-git.md) | Real data and secrets never go into commits, pull requests or issues | accepted | workflow |
| [CLA-0027](0027-scripts-in-node.md) | Scripts are written in Node.js | accepted | code-standards |
| [CLA-0028](0028-app-agents-md-wins.md) | The app's AGENTS.md wins, and deviations cite ADR ids | accepted | workflow |
| [CLA-0029](0029-dev-and-uat-environments.md) | Two local environments: dev for the agent, uat for the owner's real data | accepted | environments |
| [CLA-0030](0030-guarded-uat-deploys.md) | The agent deploys pull requests to uat with a guarded deploy script | accepted | environments |
| [CLA-0031](0031-backups-and-restores.md) | Uat backups are versioned; restores are verified and swapped in | accepted | environments |
| [CLA-0032](0032-dev-refreshed-from-uat.md) | Dev is refreshed one way from uat | accepted | environments |
| [CLA-0033](0033-shared-machine-infrastructure.md) | The proxy and CI runners are shared by every app on the machine | accepted | environments |
| [CLA-0034](0034-ci-workflow.md) | CI runs once per pushed commit, fully parallel | accepted | environments |
| [CLA-0035](0035-no-code-comments.md) | Code carries no comments | accepted | code-standards |
| [CLA-0036](0036-feature-sliced-design-pages-first.md) | The frontend follows Feature-Sliced Design, pages first, and Steiger checks its boundaries in CI | accepted | frontend |
| [CLA-0037](0037-entities-mirror-backend-modules.md) | Frontend entities mirror backend modules | accepted | frontend |
| [CLA-0038](0038-server-state-in-tanstack-query.md) | Server state lives in TanStack Query | accepted | frontend |
| [CLA-0039](0039-client-state-in-zustand-stores.md) | Shared client state lives in Zustand stores that components only subscribe to | accepted | frontend |
| [CLA-0041](0041-module-api-is-a-bounded-context.md) | A module's API is a bounded context that speaks its ubiquitous language | accepted | backend-architecture |
| [CLA-0042](0042-resources-are-aggregates.md) | Resources are aggregates, and read models are their own resources | accepted | backend-architecture |
| [CLA-0043](0043-state-changes-are-domain-commands.md) | State changes are domain commands, posted to a sub-resource named after the command | accepted | backend-architecture |
| [CLA-0044](0044-hypermedia-links-and-actions.md) | Representations carry links and the commands available now; the UI shows only those | accepted | backend-architecture |
| [CLA-0045](0045-http-semantics-and-problem-details.md) | The API uses HTTP's own semantics: status codes, Problem Details and conditional writes | accepted | backend-architecture |
| [CLA-0046](0046-openapi-document.md) | The OpenAPI document groups endpoints by module, and frontend API types are generated from it | accepted | backend-architecture |
| [CLA-0047](0047-modules-organized-by-feature.md) | A module is organized by feature folders, its dependencies go down, and code starts in its feature | accepted | backend-architecture |
| [CLA-0048](0048-aggregates-in-a-domain-project.md) | Aggregates live in a Domain project per module, and the stores map them | accepted | backend-architecture |
| [CLA-0049](0049-features-go-through-the-dispatcher.md) | Every feature sends its commands and queries through the dispatcher | accepted | backend-architecture |
| [CLA-0051](0051-database-naming.md) | Database names are lowercase snake_case, set by convention | accepted | data-and-migrations |
| [CLA-0052](0052-cqrs-naming.md) | Commands, queries, events and their handlers follow fixed naming patterns | accepted | backend-architecture |
| [CLA-0053](0053-shadcn-ui-design-system.md) | shadcn/ui is the design system, and its components live in `shared/ui` | accepted | frontend |
| [CLA-0054](0054-tailwind-and-design-tokens.md) | Styling is Tailwind CSS v4, with design tokens as CSS variables | accepted | frontend |
| [CLA-0055](0055-claudalisk-registry-and-ai-tooling.md) | Claudalisk ships a shadcn registry, and sets up shadcn's MCP server and skill | accepted | frontend |
| [CLA-0056](0056-version-column-for-optimistic-concurrency.md) | Every aggregate root table has a version column for optimistic concurrency | accepted | data-and-migrations |
| [CLA-0057](0057-validation-fluentvalidation-and-aggregates.md) | Input shape is checked by FluentValidation validators, and domain rules by the aggregate | accepted | backend-architecture |
| [CLA-0058](0058-queued-work-jobs-library.md) | Queued work runs as jobs through the claudalisk jobs library, with a swappable transport | accepted | backend-architecture |
| [CLA-0059](0059-batch-jobs.md) | Long jobs are batch jobs that the library commits one batch at a time | accepted | backend-architecture |
| [CLA-0060](0060-jobs-router-and-job-resource.md) | The UI starts jobs through module endpoints and follows them through the jobs router | accepted | backend-architecture |
| [CLA-0061](0061-scheduler-module.md) | Recurring work comes from the claudalisk scheduler module, configured per command and module | accepted | backend-architecture |
| [CLA-0062](0062-claudalisk-nuget-packages.md) | Infrastructure ships as claudalisk NuGet packages | accepted | backend-architecture |
| [CLA-0063](0063-domain-exceptions-and-one-problem-handler.md) | Domain errors are `DomainException`s, and one API-wide handler turns every error into Problem Details | accepted | backend-architecture |
| [CLA-0064](0064-repository-and-test-layout.md) | Every app has the same repository layout, with a test project per module | accepted | backend-architecture |
| [CLA-0066](0066-environment-state-outside-the-checkout.md) | Environment files and backups live outside the checkout, per app and machine | accepted | environments |
| [CLA-0068](0068-events-fan-out-as-jobs.md) | Events fan out to every subscriber as a job after the commit | accepted | backend-architecture |
| [CLA-0069](0069-hand-written-mapping.md) | Mapping is hand-written, with no AutoMapper or other mapping library | accepted | backend-architecture |
| [CLA-0070](0070-testing-layers.md) | Every behaviour change ships with tests, and each rule is tested at the lowest layer that can see it | accepted | testing |
| [CLA-0071](0071-security-scans.md) | Security scans run in CI at three levels, and every suppression expires | accepted | environments |
| [CLA-0072](0072-dependabot-updates.md) | Dependabot opens grouped dependency updates, and the owner merges them | accepted | workflow |
| [CLA-0073](0073-one-session-per-issue.md) | One session works on one issue, compacts at milestones, and hands over through a note on the issue | accepted | workflow |
| [CLA-0074](0074-main-thread-plans-subagent-iterates.md) | The main thread plans and reviews, and an implementer subagent runs the build, test and fix loop | accepted | workflow |
| [CLA-0076](0076-one-verify-script-per-cycle.md) | CI is the only verifier, and one verify call per cycle pushes, waits without polling and prints only the failures | accepted | workflow |
| [CLA-0078](0078-read-by-range-never-re-read.md) | Read files by range, and never re-read a file that has not changed | accepted | workflow |
| [CLA-0079](0079-subagent-model-and-effort-follow-the-role.md) | A subagent's model and effort follow its role | accepted | workflow |
| [CLA-0081](0081-releases-tagged-by-a-workflow.md) | A workflow tags, checks and publishes each release from the plugin version | accepted | workflow |
| [CLA-0082](0082-app-config-and-machine-registry.md) | An app's config has one schema, and a machine-wide registry lists every app | accepted | environments |
| [CLA-0083](0083-guardrail-hook.md) | One guardrail hook checks every shell command against the protected resources | accepted | environments |
| [CLA-0084](0084-environment-scripts-package.md) | The environment scripts ship as a pinned npm package, called by thin entries | accepted | environments |
| [CLA-0085](0085-session-start-router.md) | A session-start hook prints what dev and uat run and points to the workflow skill | accepted | environments |
| [CLA-0086](0086-runners-stack-from-the-kit.md) | One org-wide runner stack from the public kit, configured and guarded by the plugin | accepted | environments |
| [CLA-0088](0088-measure-before-building-token-saving-features.md) | Token-saving features ship only on a measured saving, as claudalisk's own deterministic tools that work on every surface | accepted | workflow |
| [CLA-0094](0094-no-loop-guard.md) | No loop guard, because agent loops cost about half a percent of spend | accepted | workflow |
| [CLA-0095](0095-no-tool-output-compression.md) | No tool-output compression, because the output it could filter is a small share of context | accepted | workflow |
| [CLA-0096](0096-design-work-in-a-design-repository.md) | Design work lives in a separate design repository, and apps turn Artifacts off | accepted | workflow |
| [CLA-0097](0097-plugin-enabled-per-app.md) | The plugin is off at user scope, and each app turns it on in its project settings | accepted | workflow |
| [CLA-0098](0098-artifacts-follow-semantic-versioning.md) | Every claudalisk artifact follows Semantic Versioning | accepted | workflow |
| [CLA-0099](0099-apps-carry-a-version.md) | Every app carries a semantic version, and deploys and backups record it | accepted | workflow |
| [CLA-0100](0100-no-learned-facts-across-sessions.md) | No learned facts across sessions, because sessions rarely rediscover the same facts | accepted | workflow |
| [CLA-0101](0101-existing-apps-adopt-in-stages.md) | An existing app adopts claudalisk in stages by a guide, and the plugin says nothing false about the parts it lacks | accepted | workflow |

## Format

Each ADR is `NNNN-short-slug.md` with id `CLA-NNNN`. Ids are stable and are never reused. An ADR starts with:

```markdown
# CLA-NNNN: Decision as a sentence

- **Status:** proposed | accepted | superseded by CLA-NNNN
- **Date:** YYYY-MM-DD
- **Area:** backend-architecture | data-and-migrations | frontend | testing | workflow | environments | code-standards (cross-cutting)
- **Enforced by:** hook | test | CI | reviewer | prompt only (be specific)
- **Issue:** #n (optional)
```

Then come **Context** (optional), **Decision** and **Consequences**. Keep an ADR short and generic. Never name a private app, its domain or its data, and never cite an existing app as the reason for a decision. State the problem in general terms.

- **proposed**: the decision comes from a design issue that is not agreed yet.
- **accepted**: the epic or the issue settles the decision.

## What goes in an ADR

Claude reads an ADR before it acts on it, so every sentence costs tokens on every read. An ADR holds the decision and the reasons for it, and nothing that lives better elsewhere.

- **At most 800 words, and aim for about 400.** `check-adrs.mjs` fails a longer ADR.
- **One decision, and each rule in one place.** An ADR that needs another ADR's rule cites its id and does not restate it.
- **Evidence stays where it was gathered.** Measurements, spike test lists and benchmark tables stay in the issue or the spike. The ADR gives the result in a sentence, and its `Issue:` line leads to the rest.
- **Mechanics live with the code.** Timeouts, flags, file formats, step-by-step recipes and parser details go in the tool's README, its tests or the skill that runs it. The ADR says what must hold.
- **A rejected option gets one line** in Context when an agent might propose it again. Decisions not to build something are ADRs too.
- **No history.** An ADR reads as the decision today, and git keeps earlier versions. While a decision holds, its ADR is edited in place. When it is reversed, a new ADR supersedes it.
- **No product names** beyond the tools a decision adopts, such as Claude Code features. Sources go in the issue.

## Retired ids

A retired id has no file and is never reused. An app's `AGENTS.md` deviation that cites one moves to the ADR named here, so retiring an id is a breaking change of the plugin ([CLA-0098](0098-artifacts-follow-semantic-versioning.md)).

- CLA-0016: merged into CLA-0070
- CLA-0017: merged into CLA-0018
- CLA-0025: removed before the ADRs were first accepted (stacked pull requests)
- CLA-0040: merged into CLA-0036
- CLA-0050: merged into CLA-0047
- CLA-0065: merged into CLA-0014
- CLA-0067: merged into CLA-0003
- CLA-0075: merged into CLA-0073
- CLA-0077: merged into CLA-0076
- CLA-0080: removed; code discovery is not part of the plugin, and #106 and #237 hold the reasons
- CLA-0087: merged into CLA-0074, and the work-issue skill describes the tools
- CLA-0089: removed; no language-server host is built, and #203 holds its measurements
- CLA-0090: removed; no role gets code-intelligence tools, and #205 holds its measurements
- CLA-0091: removed with the language-server setup; #200 holds its measurements
- CLA-0092: removed; the plugin sets up no language servers, and #200 and #237 hold the reasons
- CLA-0093: never used

## Adding or changing an ADR

1. Add or edit the file.
2. Add or update its row above.
3. Add or update its line in every knowledge skill whose area it touches:

   `- [CLA-NNNN](${CLAUDE_PLUGIN_ROOT}/adr/NNNN-slug.md) (status): one-sentence decision.`

4. Run `node tools/check-adrs.mjs`. CI runs it too. It fails when:
   - an ADR is missing from this index or from every skill;
   - a link does not resolve;
   - a status in an index line does not match the ADR.

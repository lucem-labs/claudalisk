# CLA-0101: An existing app adopts claudalisk in stages by a guide, and the plugin says nothing false about the parts it lacks

- **Status:** accepted
- **Date:** 2026-12-19
- **Area:** workflow
- **Enforced by:** `templates/ADOPTING.md`; `hooks/session-start.mjs` and its tests in CI's `adrs` job; reviewer
- **Issue:** #245

## Context

`/claudalisk:new-app` builds an app that fits the ADRs. An existing app cannot take everything in one change: its environments, CI, backend and frontend each differ, and some steps move real data. So the move takes many pull requests, and for most of that time the plugin runs against an app that only partly fits it.

On plugin 0.5.0, an app with only `.claude/claudalisk.json` hit these:

- the config needs a `uat` block before the app has a uat;
- the session-start line said `dev runs unknown@unknown; uat is down` while both of the app's environments ran, because the health answer had no deployed ref or sha and nothing answered at the uat host name;
- the workflow skills assume `scripts/verify.mjs` and `scripts/deploy.mjs`;
- the runner line said that CI jobs would queue, while they ran on a stack the registry did not list;
- `review.uatData` must name the app's own environment scripts, and too wide a glob sends every script change to the quorum.

What worked: the app's `AGENTS.md` listed each gap under Deviations by ADR id with the issue that removes it, and each later pull request deleted its own lines (CLA-0028).

## Decision

- **A guide, not a skill.** `templates/ADOPTING.md` gives the order, what each part of the plugin needs from the app, the first-day config, a Deviations template and the steps that move real data. Each existing app differs in ways a skill would have to guess, most of all which environment holds the real data, and the guide is read once per app.
- **The config and the registry come first,** so the guardrail protects the real data from the first pull request. An app without a uat fills the `uat` block with the environment that holds its real data, and renames it later.
- **Every gap is listed under Deviations on the first day,** grouped by area, each with its issue (CLA-0028).
- **The session-start line reports only what it read** (amends CLA-0085):
  - an environment with no answer reads `<env> does not answer at <host>`, because the plugin cannot tell a stopped uat from one the app does not have yet;
  - a health answer with neither `deployedRef` nor `deployedSha` says so, instead of `unknown@unknown`;
  - with no registered stack for the repository, the runner line says whether its jobs have a runner is unknown.
- **`work-issue` does not check for missing entries.** Until the app has `scripts/verify.mjs` and `scripts/deploy.mjs`, its `AGENTS.md` maps each workflow step to the app's own command, and the agent follows it.

## Consequences

- An app with only the config gets a session-start line with nothing false in it.
- The guardrail protects an app's real data before any other part of the plugin fits.
- A half-adopted app depends on its `AGENTS.md` being complete, so the reviewer checks Deviations against the change.
- **What reopens it:** a third app adopted by hand that repeats the same first-day work; a skill that reads the app and writes the config and Deviations would then pay.

# CLA-0023: Open the pull request at the first push; review and verify before the uat deploy; the owner reviews on uat and merges

- **Status:** accepted
- **Date:** 2026-10-25
- **Area:** workflow
- **Enforced by:** the uat deploy script (deploys only open pull requests whose CI succeeded); guardrail hook rule 6 (no draft pull requests, CLA-0083); the claudalisk review skill (`/claudalisk:review`) and its plan script (`tools/review-plan.mjs`); reviewer
- **Issue:** #90, #127, #53

## Context

Rejected: draft pull requests. Someone had to click "Ready for review" before anything happened, and the draft state told the owner nothing.

Rejected: opening the pull request only once CI is green on the head. The agent waited for a run before opening, and the fixes after it ran CI again. A failure is fixed either way, and CI runs once per pushed commit with or without a pull request (CLA-0034).

Tests and the owner's review on uat still miss some bugs. Three models reviewing independently, with a finding counted when two of them reached it, once found a data-loss bug in the uat deploy script that the tests and a single review had missed. Three models on every pull request cost more than most changes need, and a reviewer per domain spent most of its tokens finding code and checking what tests and lint already check. So the review is scaled by risk, and each agent starts from its slice.

## Decision

- **No draft pull requests.** Every pull request opens ready, and none is turned back into a draft.
- **Open at the first push.** Once the first verify cycle (CLA-0076) has pushed the issue branch, the implementer opens the pull request into `main`, titled after the issue, with `Closes #<issue>`, whatever CI reports. It does not wait for green CI, dev or the review.
- **While working,** each verify cycle pushes to the open pull request, and failures are fixed on it. The agent deploys dev by hand and verifies there (CLA-0029).
- **A multi-agent review before the uat deploy.** When CI is green on the head and dev is verified, the agent runs `/claudalisk:review` on the pull request.
  - A script, not a model, plans it from the diff: whether the change is high-risk, and each agent's slice of the diff and ADRs. The review skill describes the mapping.
  - **ADR conformance:** one agent for every area the change touches, on the review model of CLA-0079.
  - **uat data safety,** when the change touches migrations, backups, restores or deploys: one agent on the review model.
  - **Correctness and security:** the built-in `/code-review`, at medium effort, or high on a high-risk change.
  - **A high-risk change** alters how uat data is backed up, restored, migrated or deployed, or touches security-relevant code. Its uat data safety review is a quorum of Opus, Sonnet and Haiku at medium effort, and a finding counts when two of the three reached it independently.
  - **What tools check is not reviewed.** While the architecture tests, the linters, the no-comments check and CI are green, no agent checks the rules they enforce.
  - **Findings are fixed or answered** before the uat deploy. A fix goes through the same loop: CI green and dev verified on the new head, then a review of only the domains whose files the fix changed.
- **The pull request reports the review:** the domains and models that reviewed it, each counted finding and what was done about it. A quorum domain lists the findings only one model reported separately, as optional.
- **The agent puts it on uat** once CI is green on the head, the change is verified on dev and the review is done. It review-deploys that head (CLA-0030) and tells the owner which pull request and commit uat runs, and what to check.
- **The owner reviews on uat** with real data, and merges in GitHub when satisfied (CLA-0024). Nothing deploys after the merge, because uat already runs the merged tree (CLA-0030).
- **Changes after review** go through the same loop. When CI is green on the new head, the agent review-deploys it. The review runs again only for the domains the changes touch, and a change that makes the pull request high-risk gets the quorum before the deploy.

## Consequences

- The owner reviews the exact commit that will merge, running on real data.
- An open pull request means work in progress. The uat deploy and the handoff note (CLA-0073) say it is ready for review.
- A change pays for one CI run per pushed commit, and none for opening the pull request.
- A new or updated pull request replaces the one on uat. The agent says so when another awaits review.
- The owner sees what the agents found, and spends the uat review on behaviour.
- Most pull requests pay for one or two Opus reviewer agents and `/code-review`. Three models are spent only where a missed bug can lose real data.

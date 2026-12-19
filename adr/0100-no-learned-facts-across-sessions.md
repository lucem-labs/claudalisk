# CLA-0100: No learned facts across sessions, because sessions rarely rediscover the same facts

- **Status:** accepted
- **Date:** 2026-12-19
- **Area:** workflow
- **Enforced by:** reviewer (CLA-0023): a change that stores repository facts for later sessions must cite a later ADR that amends this one; that ADR needs a new transcript spike first (CLA-0088)
- **Issue:** #213, #200

## Context

Claudalisk already carries knowledge from one session to the next in three ways:

- ADRs;
- each app's `AGENTS.md`;
- the handoff note on the issue (CLA-0073).

A store of learned facts would add a fourth. Facts would come from what sessions read and asked, and later sessions would get them without reading the code again. This pays only if sessions keep rediscovering the same facts.

#213 measured every transcript on the owner's machine from 2026-11-17 to 2026-12-19: 183 sessions, 99,590 requests and $4,971 at list price. No session in that window had code-intelligence tools, because #209 wired none in (CLA-0088). The table by repository and the method are on the issue.

- Each read's lines were compared by content with the lines another session read before. So "unchanged" needs no git history, and it holds for worktrees that are gone.
- Scout questions were matched across sessions by text similarity, and the closest matches were checked by hand.
- A read's cost is its share of context until the next compaction, as in CLA-0095.

## Decision

- **No learned facts.** Claudalisk keeps no store of repository facts between sessions.
  - Unchanged re-reads from another session cost $7.95, or 0.16% of spend. Partly repeated reads add $2.46.
  - Only 3 of 228 scout questions were asked again in another session, and they cost $0.06. The scout runs on Haiku, so all scout questions together cost $7.88.
  - Even if each of the turns that issued the repeats were saved whole, all the repeats together would stay below 0.6% of spend. That is less than the benchmark of #202 can tell from noise.
- **Facts would go stale as often as they would help.** 465 reads found most lines changed since another session read them, about as many as the 460 that found them unchanged. A fact dropped when its files change would have been dropped in about half of the cases.
- **Few facts would ever qualify.** 249 files were re-read unchanged by a later session, and only 14 of them by four or more. A lifecycle that injects a fact only after repeated confirmation would cover almost nothing.
- **ADRs, `AGENTS.md` and handoff notes stay the only cross-session knowledge.** In-session re-reads stay under CLA-0078.
- **What reopens it:** a spike over at least four weeks, by the same method, that finds cross-session repeats above 2% of spend. A design would then have to meet these constraints:
  - facts are deterministic and versioned, carry the commit they were observed at, and are dropped when the files they cite change;
  - ADRs stay authoritative, and a fact never overrides one;
  - facts load lazily, never as a block injected at every session start.

## Consequences

- Sessions keep no memory of what earlier sessions read. A session that needs a fact reads the code again.
- There is no fact store to keep in sync with the code, and no stale fact can mislead a session.
- Claudalisk's own repository had the highest share, 1.7%, mostly from sessions re-reading the same ADRs. A later spike should watch it first.

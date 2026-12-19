# Adopting an existing app

`/claudalisk:new-app` builds an app that fits the ADRs from its first commit. An existing app gets there over many pull requests, because its environments, CI, backend and frontend each differ from the ADRs and some steps move real data. For most of that time the plugin runs against an app that only partly fits it. This guide gives the order, what each part of the plugin needs from the app, and how to keep the gaps visible ([CLA-0101](../adr/0101-existing-apps-adopt-in-stages.md)).

Each step below is one issue and one pull request, or a few (CLA-0021). Open the issues up front, so every gap has a number to cite.

## The order

1. **Config, plugin switch and registry.** The first pull request adds `.claude/claudalisk.json` (see the first-day config below), `"enabledPlugins": { "claudalisk@claudalisk": true }` in the committed `.claude/settings.json` (CLA-0097), `CLAUDE.md` as the `@AGENTS.md` shim, and the Deviations section of `AGENTS.md`. Then register the app from the plugin folder with `node tools/app-registry.mjs register <path to the app>` (CLA-0082). From here on the guardrail protects the real data, so this step comes before any other.
2. **Environments and the scripts package.** Route dev and the real-data environment through the shared proxy as `<hostPrefix>.dev.localhost` and `<hostPrefix>.uat.localhost` (CLA-0033), make `/api/health` return `deployedRef` and `deployedSha` (CLA-0029), and rename the real-data environment to uat (a step that moves real data, below). Then add `@claudalisk/scripts` and its entries, as Environment scripts in [`README.md`](README.md) describes (CLA-0084).
3. **Build and CI.** Add `scripts/verify.mjs` (CLA-0076), the CI workflow from Wiring CI in [`README.md`](README.md), the security jobs (CLA-0071) and the app version (CLA-0099). Enroll the repository on a registered runner stack with `/claudalisk:runners` (CLA-0086).
4. **Backend.** Modules behind their Interfaces projects (CLA-0001, CLA-0002), a schema per module (CLA-0007), migrations as a deploy step (CLA-0008), and the architecture tests (CLA-0006).
5. **Frontend.** The stack and the generated API client (CLA-0014), and the testing layers (CLA-0070).

Steps 4 and 5 can run in parallel with each other once step 3 is done. Steps 1 to 3 cannot: each needs the one before it.

## What each part of the plugin needs

| Part | Needs from the app | Until the app has it |
|---|---|---|
| Guardrail hook (CLA-0083) | A valid `.claude/claudalisk.json` with the `uat` block, and the app in the registry | Nothing protects the real data. Do step 1 first |
| Guardrail command lists | `askCommands` and `ownerOnlyCommands` naming the app's own scripts that touch real data | Those scripts run without a question. List them in step 1 |
| Session-start line (CLA-0085) | The proxy routes for `<hostPrefix>.dev.localhost` and `<hostPrefix>.uat.localhost`, and `deployedRef` and `deployedSha` in the health answer | It says that an environment does not answer, or that its health gives no deployed ref or sha |
| `work-issue` and the implement-and-review workflow | `scripts/verify.mjs` and `scripts/deploy.mjs` | The agent maps each step to the app's own script. Write that mapping under Commands in `AGENTS.md` |
| Review plan (CLA-0023) | `review.uatData` and `review.security` globs for the app's own environment scripts and security paths | Changes to those files get no uat-data or security review. Keep the globs narrow: a glob as wide as `scripts/**` sends every script change to the three-model quorum |
| Runner line (CLA-0086) | The runner stack that serves the repository, registered on this machine | It says whether the CI jobs have a runner is unknown |
| Environment scripts (CLA-0084) | The Compose files, services, profiles, `.env.<env>.example` files and API image the package README lists | Keep the app's own scripts and list the gap under Deviations |

## The first-day config

An app without a uat yet still fills the `uat` block, with the Compose project and volumes of the environment that holds its real data, whatever it is called. The guardrail then protects that environment from the first day.

```json
{
  "$schema": "https://raw.githubusercontent.com/lucem-labs/claudalisk/main/tools/app-config.schema.json",
  "name": "my-app",
  "hostPrefix": "my-app",
  "repo": "my-org/my-app",
  "databases": [{ "role": "app", "envVar": "ConnectionStrings__Default" }],
  "ports": { "devDb": 5433, "apiLocal": 5100 },
  "dev": { "volume": "my-app-dev_db-data" },
  "uat": {
    "composeProject": "my-app-prod",
    "volume": "my-app-prod_db-data",
    "protectedVolumes": ["my-app-prod_uploads"]
  },
  "askCommands": ["pwsh -File scripts/deploy-prod.ps1"],
  "ownerOnlyCommands": ["pwsh -File scripts/restore-prod.ps1"],
  "runnerLabel": "ci",
  "review": { "uatData": ["scripts/*-prod.ps1"], "security": [] }
}
```

- Set `dev.volume` when dev's volume is not `<name>-dev_postgres-data`, or a dev deploy that recreates the volume looks for the wrong one.
- Use the ports the app already uses. Registration refuses ports another app holds, and says which.
- Names derived from the config are wrong until step 2 renames the environment: `<hostPrefix>.uat.localhost` does not answer, and the scripts package expects `compose.uat.yml`. List both under Deviations.
- After the rename, change `uat.composeProject` and `uat.volume` to the new names, remove the old command entries, and register the app again. Keep the old volume in `protectedVolumes` while it is the rollback.

## The Deviations section

Write every gap into `AGENTS.md` on the first day, grouped by area, each with the issue that removes it (CLA-0028). Each later pull request deletes its own lines, so the list shrinks to the deliberate deviations that stay.

```markdown
## Deviations

### environments
- Deviates from CLA-0029: the real-data environment is `prod`, not uat, and answers at `my-app.localhost`. Removed by #12.
- Deviates from CLA-0084: deploys and backups run through `scripts/*.ps1`, not `@claudalisk/scripts`. Removed by #13.

### workflow
- Deviates from CLA-0076: no `scripts/verify.mjs`; verify with `pwsh -File scripts/test.ps1`, push and watch CI. Removed by #14.

### data-and-migrations
- Deviates from CLA-0007: every module shares the `public` schema. Removed by #15.

### backend-architecture
- Deviates from CLA-0001: the backend is one project. Removed by #16.

### frontend
- Deviates from CLA-0014: the API client is written by hand. Removed by #17.
```

A deviation the app keeps for good carries its reason instead of an issue.

## Steps that move real data

Each of these runs on the real data once, so each gets a rehearsal on a copy and a backup taken just before. The owner runs them; the agent prepares and rehearses (CLA-0029, CLA-0030).

| Step | Rehearsal | Backup and rollback |
|---|---|---|
| Renaming the real-data environment to uat | Restore the latest backup into a throwaway Compose project and run the rename there, then deploy and check `/api/health` on it | Back up the old volume, and keep it untouched in `protectedVolumes` until the owner has checked uat |
| A schema per module | Run the migration that moves the tables on a restored copy, check row counts per table before and after, and check that a fresh database still migrates (CLA-0011) | Back up just before the deploy that runs it. An applied migration is never edited (CLA-0010), so a fix is a new migration |
| Renamed tables or columns | Run the migration on a restored copy and run the app's tests against it | As above |

Before the app has `scripts/backup.mjs` and `scripts/restore.mjs`, rehearse with its own backup and restore, and write the commands into the issue.

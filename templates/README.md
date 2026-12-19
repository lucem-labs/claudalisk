# App templates

Files that belong in a claudalisk app, laid out as they sit in the app's repository (CLA-0064). `/claudalisk:new-app` copies them into a new app, and an existing app copies them in by hand, in the order [`ADOPTING.md`](ADOPTING.md) gives.

| File | What it is |
|---|---|
| `app/scripts/verify.mjs` | `node scripts/verify.mjs [-m "<message>"] [--backend] [--frontend] [--e2e] [--fail-fast] [--timeout <minutes>]`: commits, pushes, waits for CI on that commit and prints only the failures ([CLA-0076](../adr/0076-one-verify-script-per-cycle.md)) |
| `app/scripts/check-e2e-locators.mjs` | `node scripts/check-e2e-locators.mjs [<folder>]`: fails on CSS and element locators in the end-to-end tests ([CLA-0070](../adr/0070-testing-layers.md)). Without a folder it checks `frontend/e2e`, found from the script's own location (`scripts/..`). Add `node ../scripts/check-e2e-locators.mjs` to the frontend's `lint` script |
| `app/scripts/trx-annotations.mjs` | Run in CI, a thin entry like the next five: turns the failing tests of .NET TRX reports into annotations and a job summary |
| `app/scripts/no-comments.mjs` | `node scripts/no-comments.mjs [<root>] [--skip <path>]...`: fails when a tracked file has a comment ([CLA-0035](../adr/0035-no-code-comments.md)) |
| `app/scripts/check-scanners.mjs` | `node scripts/check-scanners.mjs --tool <name>[,<name>]...`: fails with a message that names each of betterleaks, osv-scanner, trivy, uv or zizmor the runner lacks. The runner image sets `CI_SCANNER_<NAME>` to the path of each binary; the script runs its version command and adds its folder to `GITHUB_PATH` ([CLA-0071](../adr/0071-security-scans.md)) |
| `app/scripts/scan-images.mjs` | `node scripts/scan-images.mjs [--build] [--scan] --image <name>=<Dockerfile>...`: builds the images, then scans each one with Trivy from a `docker save` archive. The build context is the Dockerfile's top folder, `backend` or `frontend` |
| `app/scripts/zap-baseline.mjs` | `node scripts/zap-baseline.mjs --target http://<app>.dev.localhost [--proxy-host <IPv4 address>]` (without it, the proxy container on its network, else `host.docker.internal`): runs the ZAP baseline against dev with `.zap/rules.tsv`, and refuses any other target and a proxy address outside loopback and the private ranges |
| `app/scripts/deploy.mjs`, `backup.mjs`, `restore.mjs`, `refresh-dev.mjs`, `init.mjs`, `migrate.mjs`, `check-migrations.mjs`, `check-version.mjs` | The environment entry scripts ([CLA-0084](../adr/0084-environment-scripts-package.md)). Each only calls `runMain` with the function of the same name from `@claudalisk/scripts`, so the guards, backups and restores live in the package, not in the app. See Environment scripts below |
| `app/scripts/base-status.mjs` | `node scripts/base-status.mjs [--open-pulls]`: sets the commit status `up to date with main` through the GitHub API with Node's `fetch`, and exits 1 when the commit is behind (CLA-0034). With `--open-pulls` it sets it on every open pull request into `main` and exits 0 whatever they show |
| `app/scripts/free-ports.mjs` | `node scripts/free-ports.mjs NAME...`: appends `NAME=<free port>` for each name to `GITHUB_ENV` (CLA-0019) |
| `app/scripts/check-forbidden-files.mjs`, `check-source-hygiene.mjs`, `check-suppressions.mjs` | The forbidden-file check (CLA-0026), the source-hygiene check and the suppression-expiry check (CLA-0071). `check-source-hygiene.mjs` takes `--skip <path>` like `no-comments.mjs` and skips binary files and `fixtures` folders |
| `app/scripts/no-comments.mjs`, `check-e2e-locators.mjs`, `check-scanners.mjs`, `scan-images.mjs`, `zap-baseline.mjs`, `trx-annotations.mjs`, `base-status.mjs`, `free-ports.mjs`, `check-forbidden-files.mjs`, `check-source-hygiene.mjs`, `check-suppressions.mjs` | The CI-run scripts above are thin entries of the same kind: their logic is in `@claudalisk/scripts`, so an app gets a fix or a pin bump by a version bump |
| `app/scripts/*.test.mjs` | Their tests: `node --test scripts/*.test.mjs` |
| `app/frontend/.oxlintrc.json` | The frontend's oxlint configuration ([CLA-0014](../adr/0014-frontend-stack-and-api-module.md)). It keeps `fetch` inside `src/shared/api` and turns `react/only-export-components` off in `src/shared/ui`, where shadcn's components export their variants beside them, so the warning stays meaningful everywhere else |
| `app/.github/workflows/ci.yml` | The `ci` workflow, once per pushed commit: the jobs `base`, `backend`, `frontend`, `e2e`, `scripts` and `security` (CLA-0034). See Wiring CI |
| `app/.github/workflows/base.yml` | The `base` workflow: on every push to `main`, sets the `up to date with main` status on every open pull request into `main` |
| `app/.github/workflows/security.yml` | The weekly `security` workflow: the dependency rescans, the image scans and the ZAP baseline |
| `app/package.json` | The root `package.json`: private, ESM, with `@claudalisk/scripts` at an exact version. The app commits the lockfile `npm install` writes |
| `app/.gitattributes` | `* text=auto eol=lf`: the line endings are LF (CLA-0034). The migration check hashes migrations with LF endings |
| `app/.zap/rules.tsv` | The ZAP rules file, with the three informational rules every single-page app trips set to `INFO` |
| `app/.github/zizmor.yml` | zizmor's config: every action is pinned to a commit SHA |
| `app/osv-scanner.toml`, `app/.trivyignore.yaml` | The OSV-Scanner and Trivy suppression files, empty |
| `app/backend/Root.Api/Dockerfile`, `app/backend/.dockerignore` | The API image, at `backend/<Root>.Api/Dockerfile` in the app |
| `app/frontend/Dockerfile`, `app/frontend/.dockerignore`, `app/frontend/nginx.conf` | The frontend image and its server |

## Backend skeleton

`app/backend/` is the backend of a new app and `module/` is one module. Both are generated, never copied by hand:

```
node tools/scaffold.mjs backend <app folder> --root <Root> [--module <Name> --aggregate <Aggregate> [--plural <Plural>]]
node tools/scaffold.mjs add-module <app folder> --module <Name> --aggregate <Aggregate> [--plural <Plural>]
```

`backend` writes `backend/` and `global.json`. Without `--module` and `--aggregate` the app has no modules yet: its architecture rules pass on empty scans, and the tests that need a migration are skipped until the first module exists (CLA-0006). `add-module` is also the `add-module` skill.

- In a file, `<Root>`, `<Name>`, `<Aggregate>`, `<Aggregates>`, `<aggregates>`, `<schema>`, `<route>`, `<routes>`, `<root>` and `<timestamp>` are replaced. In a path, `Root`, `Name`, `Aggregate` and `Timestamp` are.
- Every `Claudalisk.*` package is pinned to one exact version in `Directory.Packages.props` (CLA-0062).
- `<Root>.ArchitectureTests` has one test for each rule that an ADR's "Enforced by" line names, in `ArchitectureRuleTests.cs`, and a guard test of the same name in `RuleGuardTests.cs`. A new rule changes both and its ADR. The project references the module projects with a wildcard, so a new module needs no change.
- The Host takes `--initialize-databases`, `--list-migrations` (prints `schema/id`) and `--health-check`. Without them it refuses to start while migrations are pending (CLA-0008).
- The tests run on Microsoft.Testing.Platform, set by `global.json` at the app root, so run `dotnet test` from there: `dotnet test --solution backend/<Root>.slnx`.

## App config

`app/.claude/claudalisk.json` is the app's config (CLA-0082). Copy it, rename `example-app` and fill in the repository, databases, ports and uat names. `tools/app-config.schema.json` defines its shape, and the `$schema` line lets an editor check it. Unknown keys are an error.

`name` is the one source of the app name: `verify.mjs` and the other scripts keep their state in `~/.claudalisk/apps/<name>/`.

To list the app in the machine-wide registry `~/.claudalisk/apps.json`, run this from the plugin folder:

```
node tools/app-registry.mjs register <path to the app>
```

It validates the config and fails, writing nothing, when another app already uses the same repository, host prefix, uat project, uat volume or port, or when the name is already registered for another repository. Add `--replace` when the repository moved.

## Environment scripts

The deploy, backup, restore, refresh, init, migrate, check-migrations and check-version scripts, and the CI-run no-comments, check-e2e-locators, install-security-tools, scan-images, zap-baseline, trx-annotations, base-status, free-ports, check-forbidden-files, check-source-hygiene and check-suppressions scripts, are the npm package `@claudalisk/scripts` (CLA-0084), built from `packages/scripts` in the plugin repository. The app keeps only the nineteen thin entries at `scripts/<name>.mjs`, copied from `app/scripts/`. They hold no logic and are never edited, because a fix arrives as a new package version.

To add the package to an app:

1. Copy the nineteen entries into the app's `scripts/` folder.
2. Copy `app/package.json` to the app root, or run `npm install --save-dev --save-exact @claudalisk/scripts` there, not in `frontend/`. The version is exact. Run `npm install` and commit the root `package.json` and `package-lock.json`, so a deploy is reproducible from its commit. Every workflow step that runs a `scripts/*.mjs` entry needs `npm ci --ignore-scripts --no-audit --no-fund` at the root first, and the owner runs the same commands by hand.
3. Fill in `.claude/claudalisk.json` (see App config). The package reads the databases, ports, uat project and volume and the repository from it, and stops with a message naming any missing field.
4. Keep the conventions the package expects: `compose.base.yml` plus `compose.<env>.yml` with the services `api` and `db` and the profile `migrate`, `.env.<env>.example` files with `CHANGE_ME` as the password, and an API image that sets `DEPLOYED_SHA` and `DEPLOYED_REF`. The package README lists them all.

Every environment command refuses to run when `CI` or `GITHUB_ACTIONS` is set. The CI-run scripts and check-migrations run in CI. `node --test packages/scripts/**/*.test.mjs` runs the package's tests in the plugin repository, and the entries are checked there as text, because `@claudalisk/scripts` does not resolve inside it.

## Comment check

CLA-0035's CI check is `no-comments.mjs`, a thin entry of `@claudalisk/scripts`. It reads the files `git ls-files` lists and needs no linter or test runner, so it doesn't depend on a linter or test runner staying in the app. It covers:

| Files | Comments it finds |
|---|---|
| `.cs` | `//`, `///` and `/* */`, outside strings, verbatim and raw strings |
| `.ts`, `.tsx`, `.mts`, `.cts`, `.js`, `.jsx`, `.mjs`, `.cjs` | `//` and `/* */`, outside strings, template literals and regular expressions |
| `.css` | `/* */` |
| `.sql` | `--` and `/* */`, outside strings, `E'…'` strings and dollar quotes |
| `.json`, `.jsonc` | `//` and `/* */` |
| `.csproj`, `.props`, `.targets`, `.slnx`, `.config`, `.xml`, `.html` | `<!--` |
| `.yml`, `.yaml` | `#` at the start of a line or after a space, outside quotes and block scalars (`|`, `>`) |
| `.toml`, `.conf` | `#` at the start of a line or after a space, outside quotes |
| `.gitignore`, `.gitattributes`, `.dockerignore` | `#` at the start of a line |
| `.editorconfig` | `#` or `;` at the start of a line |
| `Dockerfile`, `Dockerfile.*`, `*.Dockerfile` | `#` at the start of a line |

It allows the exceptions CLA-0035 lists:

- shebangs;
- lint suppressions (`eslint-disable`, `oxlint-disable` and their `-enable`, `-line` and `-next-line` forms, `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `@ts-check`, `ReSharper disable` and `restore`) and `/// <reference />`;
- a bare `/// <inheritdoc />` in a migration file (`Migrations/<14-digit timestamp>_<name>.cs`);
- `syntax=`, `escape=` and `check=` parser directives in the leading lines of a Dockerfile;
- EF Core designer files and model snapshots, and files that start with a generated-file header (`<auto-generated`, `This file was auto-generated`, `@generated`).

Name any other vendored or generated file or folder with `--skip`, such as `--skip frontend/.claude/skills/shadcn`, or a generated API types file whose generator writes no header. A migration that has run (applied to uat or tracked on `origin/main`), or SQL it runs, is never edited to pass the check: name it with `--skip` (CLA-0010). In GitHub Actions the checker also writes an `::error` annotation for each comment, so `verify.mjs` can print it. Markdown is documentation and isn't checked. In JSX text, write `//`, `/*` and a backtick as strings, such as `{'//'}`: the checker reads them as code.

When a file type the app uses isn't in the table, add it to the checker in claudalisk (`packages/scripts/src/commands/no-comments.mjs`).

## Wiring CI

`app/.github/workflows/ci.yml` and `base.yml` are the whole CI of CLA-0034. Copy them with `app/.gitattributes` and `app/package.json`, then replace `<Root>` with the solution name. Everything a step does beyond one command is in a tested script, so every `run` is one line ([CLA-0027](../adr/0027-scripts-in-node.md)).

`ci.yml` runs on every push except to `main`, and on dispatch. A newer push to a ref cancels the run before it. Each job runs on `vars.CI_RUNS_ON`, a JSON array, and falls back to `["self-hosted","linux","ci"]`. It checks out without credentials and runs `npm ci --ignore-scripts --no-audit --no-fund` at the root before any `scripts/*.mjs`.

| Job | What it does |
|---|---|
| `base` | `base-status.mjs`: sets the `up to date with main` status on the pushed commit and fails the run when the branch is behind. The only job with `statuses: write` |
| `backend` | Checks out all history, because `check-migrations.mjs` needs `origin/main` and the merge base. Then the migration check, `dotnet build`, `dotnet test` with TRX, and the TRX annotations when a test failed. The tests start PostgreSQL through Testcontainers (CLA-0018), so the job has no `services:` |
| `frontend` | `npm ci` in `frontend/`, then the lint, typecheck, test and build scripts below |
| `e2e` | Installs Chromium with its system packages on GitHub-hosted runners only (the self-hosted image has the browsers), takes two free ports, runs Playwright, and uploads `frontend/playwright-report` when it fails |
| `scripts` | `node --test scripts/*.test.mjs` and `no-comments.mjs` |
| `security` | The scans, see Security jobs |

`base.yml` runs on every push to `main` and sets the same status on the head of every open pull request into `main`, so a pull request turns red once `main` moves past it. It has `pull-requests: read` as well, and no permissions at the top.

The frontend's `package.json` defines these scripts, and the jobs call them by name:

| Script | What it runs |
|---|---|
| `lint` | oxlint and `node ../scripts/check-e2e-locators.mjs`, for people |
| `lint:ci` | The same with `oxlint --format=github`, so the findings are annotations |
| `typecheck` | `tsc` over the app and the tests |
| `test` | `vitest run` |
| `build` | The production build |
| `e2e` | `node e2e/harness/run.mjs`, the end-to-end harness |

The harness in `app/frontend/e2e/harness` builds the API, starts PostgreSQL through Testcontainers, applies the migrations, and starts the API, Vite and the third-party stubs of `e2e/stubs/index.mjs`. It then runs `playwright test --project=parallel` and, whatever that returned, `playwright test --project=serial`. The run fails if either call failed (CLA-0019).

- **Ports.** `E2E_API_PORT`, `E2E_WEB_PORT`, `E2E_STUB_PORT` and `E2E_POSTGRES_PORT` override the ports. Any that is unset is bound to port 0, so the OS picks it at bind time, and the harness reads the real port back from the server (CLA-0019). Nothing probes a port and binds it later, so parallel runs on one runner don't collide. The `e2e` job sets none of them.
- **Startup.** The harness waits for the "Now listening on:" line of the API and the "Local:" line of Vite, and takes each URL from that line. It latches the line before it trims the log, so a noisy startup can't lose it. Nothing waits on a sleep.
- **Background workers.** The API under test runs with `Jobs__WorkersEnabled=false` and `Scheduling__Enabled=false`. A spec that needs them imports `test` from `./harness/fixtures` and calls `startWorkers()`, which starts a second API with workers on against the same database until the test ends. Tag that spec `@serial`, because its workers drain every queued job.
- **Serial specs.** Add `@serial` to the title of a spec that reads global state or writes to a singleton aggregate. The `serial` project runs those with one worker.

Pin `@playwright/test` in `frontend/package.json` to the exact version of the browsers in the shared runner image, currently `1.63.0` (the Dockerfile of github-runner-dind). When the image moves, every app bumps the pin together. On GitHub-hosted runners the job installs the browser for the pinned version.

`verify.mjs` reads the failures from the annotations of the failed CI jobs, so each job has to produce them:

- Name each job after its layer, such as `backend`, `frontend` or `e2e`, so the layer flags can find it.
- `setup-dotnet` and `setup-node` register problem matchers that turn .NET compiler and `tsc` errors into annotations, so `ci.yml` uses them even where the runner image has the tools. `setup-dotnet` therefore runs unguarded in `backend` and `e2e`, for its problem matcher; only `security` guards it with `runner.environment == 'github-hosted'`. The `setup-node` steps use Node 24, the major of the runner image.
- Vitest adds its `github-actions` reporter in GitHub Actions. If the app sets `reporters`, list `github-actions` too.
- Give Playwright the `github` reporter in CI, such as `reporter: process.env.CI ? [['github'], ['list']] : 'list'`.
- `no-comments.mjs` needs a `--skip` for each generated or vendored path. Add them to the `scripts` job.
- Keep every step's `run` to one line. Anything longer goes into a tested script under `scripts/`.

Repository settings the new app sets once:

- Allow **Update branch** (Settings, General, Pull Requests); `/claudalisk:runners enroll` does it. It pushes a merge of `main` into the branch, and CI runs on the combined code.
- Add the repository to the organisation's runner group with `/claudalisk:runners enroll`. Until it is added, jobs on the self-hosted runners queue silently and GitHub cancels them after 24 hours.
- Set `CI_RUNS_ON` only to fall back to GitHub-hosted runners, for example `["ubuntu-latest"]`.

## Security jobs

CLA-0071's scans run on the shared self-hosted runners (CLA-0033). Those runners use a Docker-in-Docker sidecar, which doesn't share the job's workspace with the Docker daemon: container actions and `docker run -v "$PWD"` see an empty folder. So the scanners avoid mounts:

- Betterleaks, OSV-Scanner, Trivy, zizmor and uv are binaries in the CI runner image, which pins each one and sets a `CI_SCANNER_<NAME>` variable to its path. No job downloads them. `check-scanners.mjs` fails a job whose runner lacks one, with a message that names it. To move a scanner to a new release, change the runner image; every app gets it when the runners move to that image.
- Semgrep runs through `uv` at a pinned version, on a pinned Python. The runner image has no Python, and an unpinned `uv` picked a pre-release that one of Semgrep's dependencies has no wheel for. `UV_EXCLUDE_NEWER` makes uv resolve Semgrep's dependencies as they were on that date, so a release published later can't reach the job. Move it forward together with `SEMGREP_VERSION`. Unlike the binaries, these packages aren't checked against a SHA-256 of ours: PyPI's own hashes are the check. The `p/csharp` and `p/typescript` rule packs also come from the Semgrep registry on each run, unpinned. The `UV_*` and `TRIVY_CACHE_DIR` folders under `RUNNER_TEMP` keep uv's cache, tools and Python, and Trivy's vulnerability database, out of the runner's home folder, where another job's could be reused.
- Trivy scans images from `docker save` archives, not from the daemon.
- ZAP gets its rules on stdin and writes its report to a `tmpfs` folder. The script prints the report to the log, and to the job summary when it runs in GitHub Actions.

The app's first CI run needs the root `package-lock.json` committed, because every job starts with `npm ci` at the root and fails without it.

The `security` job in `ci.yml` runs beside the test jobs. After `npm ci` it runs `npm audit signatures`, checks that the runner has the scanners, and runs the forbidden-file (CLA-0026), source-hygiene and suppression checks, gitleaks, the NuGet audit, OSV-Scanner, Semgrep, zizmor and Trivy. Every step runs when an earlier one failed (`!cancelled()`), so one run shows all the findings. Its checkout fetches all history, because the forbidden-file check reads the commits of `origin/main..HEAD`.

- `.betterleaks.toml` keeps Betterleaks' default rules and turns `generic-password` off. That rule reports any quoted value assigned to a name such as `password`, which fails a new app on the `CHANGE_ME` placeholders of its example env files and on test passwords. The other rules, which look for the shape of real keys and tokens, stay on. An app that wants the rule deletes the line and lists its false positives in `.betterleaksignore`.
- The Betterleaks step scans the whole history on every push, on purpose: that is a superset of the pushed commits and does not depend on how much the checkout fetched. An app that wants only the pushed commits replaces it with a script of its own that takes `github.event.before`, through `env`, never inline.
- `!cancelled()` lets every scan run after another one fails, so one run shows all the findings.

The weekly `security.yml` repeats the dependency scans, builds and scans the images, and runs the ZAP baseline:

- The image scan fails on fixable HIGH and CRITICAL vulnerabilities in the images, in their OS packages and in the libraries the app ships (`--severity HIGH,CRITICAL --ignore-unfixed`). A finding with no fixed release can't be acted on until one exists. When one appears, the next weekly run fails.
- The base images are tagged by major version, not by digest, and `--pull` takes the latest patch each week. Dependabot raises the major version in a pull request of its own (CLA-0072).
- The `zap` job runs only on the self-hosted `ci` runner on the owner's PC, where dev and the proxy run, so it doesn't read `CI_RUNS_ON` and never falls back to GitHub-hosted runners. It reaches dev through the machine-wide proxy container on the proxy's Docker network, on the Docker daemon the runner shares with dev. It needs no published port and no `host.docker.internal`, so it passes with a proxy bound only to `127.0.0.1` and on a runner that runs in a container. dev may hold data refreshed from uat (CLA-0032), and the report quotes what ZAP saw, so the job summary may show it. The runners serve only private repositories (CLA-0033).
- GitHub dispatches a workflow only once it is on the default branch. To try a change to it before the merge, push it to a throwaway branch with a temporary `push` trigger, and delete the branch afterwards.

## Images

Trivy's config scan fails on a container that runs as root and on an image without a `HEALTHCHECK`. The template images pass it:

- The API runs as the ASP.NET image's non-root `app` user (`USER $APP_UID`) on port 8080. Its `HEALTHCHECK` runs the API's own binary with `--health-check`, which calls the health endpoint and exits 0 or 1. The runtime image has no `curl`, so the check needs no extra tools. Until `Claudalisk.AspNetCore` provides the argument, the Host handles it first thing in `Program.cs`, before it builds the app. Without it the check starts a second server, which can't bind the port, and the container never becomes healthy:

  ```csharp
  if (args.Contains("--health-check", StringComparer.Ordinal))
  {
      var port = (Environment.GetEnvironmentVariable("ASPNETCORE_HTTP_PORTS") ?? "8080").Split([';', ','], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).FirstOrDefault() ?? "8080";
      using var client = new HttpClient { BaseAddress = new Uri($"http://127.0.0.1:{port}"), Timeout = TimeSpan.FromSeconds(5) };
      try
      {
          using var response = await client.GetAsync(HealthEndpoint.Path);
          Environment.ExitCode = response.IsSuccessStatusCode ? 0 : 1;
      }
      catch (Exception exception) when (exception is HttpRequestException or TaskCanceledException)
      {
          Environment.ExitCode = 1;
      }
      return;
  }
  ```

- The one-shot `migrate` service runs the API image with `healthcheck: disable: true` in Compose.
- The frontend is served by `nginx/nginx-unprivileged` on port 8080, as the `nginx` user, and its `HEALTHCHECK` is a `wget` of the page. `nginx.conf` proxies `/api` and `/openapi` to the Compose service named `api`.
- The `.dockerignore` files keep `bin`, `obj`, `node_modules`, `dist`, env files and `*.local.json` files out of the build context. A Vite build bakes the `VITE_*` values of a `.env.local` into the bundle.

### Security headers

`nginx.conf` sends the security headers the ZAP baseline checks for on every response, a Content Security Policy among them.

- nginx drops the server's `add_header` lines in a `location` that has its own. So the locations add none, and a location that needs a header of its own repeats every server-level line. For caching, use `expires`, which isn't an `add_header`: `index.html` is never cached, so a deploy reaches the browser at once.
- `/assets/` answers 404 for a missing file, so a stale chunk after a deploy fails as a missing file, not as `index.html` with the wrong type. Other paths fall back to `index.html` for the client-side routes.
- The CSP allows no inline script or style. Some components inject a `<style>` element at runtime: Radix's scroll lock behind dialogs and sheets, sonner and shadcn's chart. Check the browser console for CSP violations after adding a UI library, and fix one with that style's `'sha256-…'` source or a nonce, in the one directive at fault. `'unsafe-inline'` is never the fix, and ZAP flags it.
- When the app loads images or fonts from another host, add that host to `img-src` or `font-src`, and nothing wider. `Cross-Origin-Embedder-Policy: credentialless` loads such images without cookies, and a font from another host needs CORS headers there.
- The template serves no Swagger UI through the frontend. Its inline scripts need a CSP of their own, in a `location` of their own.

## Running the ZAP baseline by hand

The script finds the proxy the way it does in CI: it reads the proxy's Compose project and network from `~/.claudalisk/apps.json` (`traefik` for both when the registry names none), takes the running proxy container's IPv4 address on that network from `docker inspect`, starts ZAP on that network and maps the dev host name to that address. So by hand it needs only the target:

```powershell
node scripts/zap-baseline.mjs --target http://<app>.dev.localhost
```

When no proxy container runs on this Docker daemon, the script falls back to `host.docker.internal`. `--proxy-host <IPv4 address>` skips the lookup and maps dev to that address, and `--proxy-host host.docker.internal` keeps the old route. Either way ZAP starts on the default network.

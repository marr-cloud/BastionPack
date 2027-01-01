# Troubleshooting

Use this when a `mise run` command printed an error with a `docs:` link, or something in the pack misbehaves. Every error from the scripts links to a section below. Start with `mise run doctor`: it checks your tools, `pakku.jar`, the Prism instance, mod sides and override paths in one go.

Each entry is symptom, cause, fix.

## Setup and tools

### Tool missing

- Symptom: `<tool> was not found`, `<tool> not found on PATH`, or `mise tasks ls --json` failed during `mise run check`.
- Cause: a required program (java, bun, mise, git, docker) is not installed or not on `PATH`, or mise does not trust this folder yet (`mise.toml` defines tasks, so mise asks once per clone).
- Fix: run `mise trust` and then `mise install` in the repo (the toolchain is pinned in `mise.toml`), open a new terminal, then `mise run doctor`. Docker is separate: install Docker Desktop for the `server:` tasks.

### Java version

- Symptom: `Java 21+ is required` or `Java 21+ required (found …)`.
- Cause: an older or missing JDK is first on `PATH`.
- Fix: `mise install`, new terminal, `mise run doctor`. Pakku needs Java 21.

### Bun version

- Symptom: `Bun 1.5+ required`.
- Cause: the scripts are TypeScript run directly by the Bun pinned in `mise.toml`; an older one is first on `PATH`.
- Fix: `mise install`, new terminal, `mise run doctor`.

### Bun install

- Symptom: `bun install failed` during `mise run setup`.
- Cause: no network, a registry outage, or `bun.lock` out of sync with `package.json`.
- Fix: read the bun output above, check your network, and re-run `mise run setup`. If the lockfile is out of sync, run `bun install` once and commit `bun.lock`.

### Setup env

- Symptom: `PAKKU_VERSION is not set` / `PAKKU_SHA256 not set`.
- Cause: the script was run with `bun scripts/...` instead of `mise run`. The pinned Pakku version and SHA-256 live in the `[env]` section of `mise.toml`.
- Fix: run `mise run setup` or `mise run doctor`.

### Repo root not found

- Symptom: `Could not find pakku.json in any parent directory`.
- Cause: the command ran outside the repository.
- Fix: `cd` into the repo (the folder that contains `pakku.json`) and retry.

### Hooks install

- Symptom: `git config core.hooksPath failed`.
- Cause: the folder is not a git checkout (for example a downloaded zip).
- Fix: use a `git clone`, then `mise run setup`.

## Pakku

### Pakku missing

- Symptom: `pakku.jar not found`.
- Cause: `pakku.jar` is not committed; `mise run setup` downloads it.
- Fix: `mise run setup`.

### Pakku jar

- Symptom: `pakku.jar is missing` or `pakku.jar hash differs from the pinned one` (from `mise run doctor`).
- Cause: the file is absent, partial, or a different Pakku version than the one pinned in `mise.toml`.
- Fix: `mise run setup` re-downloads and verifies it.

### Pakku download

- Symptom: `Failed to download Pakku`.
- Cause: no network, a proxy, or GitHub is unreachable.
- Fix: check the connection and retry `mise run setup`. The URL is in the error.

### Pakku checksum

- Symptom: `pakku.jar checksum mismatch`.
- Cause: the download was corrupted, or the release asset no longer matches `PAKKU_SHA256`.
- Fix: retry `mise run setup`. If it persists, do not bypass it: verify the asset and update `PAKKU_VERSION` and `PAKKU_SHA256` together in `mise.toml`.

### Pakku fetch

- Symptom: `pakku fetch failed` during `mise run setup`.
- Cause: a mod file could not be downloaded (network or a removed version). Fetching never needs a CurseForge key.
- Fix: read the Pakku output above the error. Retry.

### Pakku lock invalid

- Symptom: `pakku-lock.json has no Minecraft version or loader`.
- Cause: the lock was edited by hand or damaged by a merge.
- Fix: `git checkout pakku-lock.json`, then re-apply your changes with `mise run mods:add` / `mise run mods:rm`. See [lockfile-merge-conflict](guides/lockfile-merge-conflict.md).

### Pakku config invalid

- Symptom: `pakku.json` is unreadable, not valid JSON, or has an unexpected shape.
- Cause: a hand-edit left a syntax error (trailing comma, missing quote) or a wrong field type.
- Fix: restore it with `git checkout pakku.json` or fix the JSON, then `mise run doctor`.

### Mods usage

- Symptom: a `mods:` task prints a usage error.
- Cause: no slug given, or `prj --cf` on a pack that only targets Modrinth.
- Fix: `mise run mods:add sodium`. Use `mise run mods:find <query>` to look up slugs. For CurseForge: `mise run mods:add --cf <slug>`.

### Mods pakku failed

- Symptom: `pakku add … failed`, `Not added from CurseForge`, `pakku diff failed`, or a failure "after changing the lock".
- Cause: unknown slug, no version for Minecraft 1.21.1 + NeoForge, or a dependency problem.
- Fix: read the Pakku output above the error and check the slug with `mise run mods:find`. If the lock changed, review the printed diff; undo with `git checkout pakku-lock.json pakku.json`.

### CurseForge key

- Symptom: `CURSEFORGE_API_KEY is not set` or `CURSEFORGE_API_KEY looks incomplete`.
- Cause: the pack uses CurseForge mods, and adding or updating mods needs an API key. "Looks incomplete" means the `$` signs in `.env` were read as variables.
- Fix: copy `.env.example` to `.env` and set the key, writing every `$` as `\$`. In GitHub, set the secret `CURSEFORGE_API_KEY` without backslashes. See [mod-not-on-modrinth](guides/mod-not-on-modrinth.md#from-curseforge).

### Stale config project

- Symptom: `pakku.json projects."x" matches no mod in pakku-lock.json`.
- Cause: you removed a mod but its entry stayed in `pakku.json`, or the slug is misspelled.
- Fix: delete or correct that entry in `pakku.json`.

### Duplicate overrides

- Symptom: `<path> exists in both overrides and .pakku/server-overrides/`.
- Cause: the same path in both places makes Pakku's export pick a winner unpredictably (Pakku issue #120).
- Fix: keep the file in one place only. See [configuration](reference/configuration.md).

### Crash Assistant creators

- Symptom: `mise run doctor` warns that Crash Assistant `modpack_creators` is empty or CHANGE_ME.
- Cause: the shipped placeholder was never replaced. With an empty list the mod adds whoever launches the game as a creator, which breaks the added/removed mods diff in crash reports.
- Fix: run `mise run init`, or put your Minecraft nickname in `modpack_creators` in `config/crash_assistant/config.toml`.

### Crash Assistant help link

- Symptom: `mise run doctor` warns that Crash Assistant `help_link` is CHANGE_ME.
- Cause: the placeholder was never replaced, so the help button opens the NeoForge Discord instead of your support page.
- Fix: run `mise run init`, or set `help_link` (starting with `https://`) in `config/crash_assistant/config.toml`.

### Doctor check failed

- Symptom: `mise run doctor` reports `<name> check failed` or `check skipped`.
- Cause: that check could not run (unreadable `pakku.json` / `pakku-lock.json`, or an unexpected error).
- Fix: read the message; usually `git checkout pakku-lock.json pakku.json` or `mise run setup`. Run `BASTION_DEBUG=1 mise run doctor` for a stack trace.

## Build and release

### Export failed

- Symptom: `pakku … failed` during build, or `pakku export finished but produced no .mrpack`.
- Cause: Pakku could not fetch or export (bad `pakku.json`, missing files, network). `mise run build` runs `pakku fetch` first, because export silently drops GitHub-hosted mods whose jars were never downloaded.
- Fix: read the Pakku output above the error, run `mise run doctor`, then `mise run build`.

### Mods left out

- Symptom: `Mods missing from the .mrpack`, or `its author blocks redistribution` in `mise run doctor`.
- Cause: the author turned off third-party distribution on CurseForge, or a mod file could not be downloaded. Pakku only prints a line and continues, so you would have the mod but players and the server would not.
- Fix: see [mods that block redistribution](guides/mod-not-on-modrinth.md#mods-that-block-redistribution). For a download problem, run `mise run setup` and build again.

### Bundled CurseForge jars

- Symptom: `The pack contains CurseForge jars and would be published`.
- Cause: those jars are inside the `.mrpack`, and the repository is public (or you are uploading to Modrinth).
- Fix: see [redistribution](guides/mod-not-on-modrinth.md#redistribution). If you set `ALLOW_BUNDLED_CF_JARS`, re-run the job. If you made the repository private, a re-run still sees it as public: delete the tag and push it again.

### Version detect

- Symptom: `git … failed` during `mise run build`.
- Cause: not a git checkout, or no commits yet.
- Fix: pass the version explicitly: `mise run build --version 0.1.0`.

### Invalid version

- Symptom: `… is not a valid semver` / `not a valid version` / `Missing version` / `Unknown build argument`.
- Cause: versions are `MAJOR.MINOR.PATCH` with an optional `-prerelease`, no leading `v`.
- Fix: for example `mise run release 1.2.0` or `mise run build --version 1.0.0-beta.1`.

### Mrpack invalid

- Symptom: `Cannot read … as an .mrpack`, `has no modrinth.index.json`, or `declares no known mod loader`.
- Cause: a truncated or stale build.
- Fix: delete `build/`, then `mise run build`.

### Release branch

- Symptom: `Releases are cut from main`.
- Cause: you are on another branch.
- Fix: merge your work into `main`, `git switch main`, retry.

### Release dirty tree

- Symptom: `The working tree has uncommitted changes`.
- Cause: the release commit must contain only the changelog change.
- Fix: commit or stash first.

### Release empty changelog

- Symptom: `The [Unreleased] section of CHANGELOG.md is empty`.
- Cause: nothing is described for this release.
- Fix: add bullets under `## [Unreleased]` in `CHANGELOG.md`, commit, retry.

### Release version exists

- Symptom: `CHANGELOG.md already has a section for x` or `Tag x already exists`.
- Cause: that version was already released.
- Fix: pick a new version number.

### Release version order

- Symptom: `Version x must be greater than the previous release y`.
- Cause: the new version is not above the highest existing tag. Tags copied from the template repository count too.
- Fix: bump higher, or delete tags that are not yours.

### Release out of date

- Symptom: `Local main is behind or diverged from origin/main`.
- Cause: someone (often the weekly mod-update PR) changed `main`.
- Fix: `git pull --rebase`, then `mise run release x.y.z` again.

### Release git failed

- Symptom: `git … failed` during `mise run release`.
- Cause: a git command failed (no remote, no push rights, tag clash). The git message is in the hint.
- Fix: fix the cause. If the release commit or tag was already created locally, inspect with `git log -3` and `git tag`, and delete the local tag/commit before retrying.

### Release notes usage

- Symptom: `--out needs a file path` or `not a valid release version`.
- Cause: `scripts/release-notes.ts` was called wrongly (normally only CI calls it).
- Fix: `bun scripts/release-notes.ts <version> [--out <file>]`.

### Summary diff failed

- Symptom: `pakku diff failed` while writing the release notes.
- Cause: the previous tag's lock could not be read or Pakku was not set up.
- Fix: the notes say the mod diff is unavailable and the release continues; locally `mise run setup` and retry.

## Publishing to Modrinth

### Publish failed

- Symptom: the release workflow warns "Modrinth upload failed, but the GitHub Release already exists".
- Cause: a Modrinth error (token, project id, outage). The GitHub Release is unaffected.
- Fix: re-run the job (versions already on Modrinth are skipped), or locally: `mise run build --version x.y.z` then `mise run publish:modrinth --version x.y.z`. See [first-modrinth-release](guides/first-modrinth-release.md).

### Publish usage

- Symptom: `Unknown argument` or `No version given and no release tag found`.
- Cause: bad flags.
- Fix: `mise run publish:modrinth [--dry-run] [--skip-existing] [--version x.y.z]`.

### Publish mrpack missing

- Symptom: `No .mrpack found in build/modrinth` or more than one.
- Cause: nothing built yet, or stale files from older builds.
- Fix: clear `build/modrinth/`, then `mise run build --version x.y.z`.

### Publish version mismatch

- Symptom: `The built pack is a, not b`.
- Cause: the `.mrpack` was built with another version than the one you are publishing.
- Fix: `mise run build --version x.y.z`, then publish again.

### Publish version exists

- Symptom: `version x already exists on Modrinth`.
- Cause: Modrinth refuses duplicate version numbers.
- Fix: bump the version, or delete the mistaken version on Modrinth. CI uses `--skip-existing`, so re-runs are safe.

### Modrinth auth

- Symptom: `Modrinth rejected the request (HTTP 401/403)`.
- Cause: missing or wrong `MODRINTH_TOKEN`, or the token lacks the create-version scope.
- Fix: create a personal access token with version-create scope, put it in the root `.env` (local) or the `MODRINTH_TOKEN` repo secret (CI). Never paste it into commands.

### Modrinth rate limited

- Symptom: `Modrinth rate limit hit (HTTP 429)`.
- Cause: too many requests.
- Fix: wait a minute and retry.

### Modrinth server error

- Symptom: `Modrinth returned HTTP 5xx` or `unreadable response`.
- Cause: Modrinth is having trouble.
- Fix: check https://status.modrinth.com and retry later.

### Modrinth unreachable

- Symptom: `Can't reach Modrinth` (requests time out after 15 s), or `Modrinth side check skipped` in `mise run doctor`.
- Cause: network, proxy or outage.
- Fix: check your connection; `mise run doctor` still works offline, minus the side check.

### Modrinth request failed

- Symptom: `Modrinth request failed (HTTP 4xx)`.
- Cause: wrong project slug/id or bad parameters.
- Fix: for publishing check `MODRINTH_PROJECT_ID` (the id, not the slug); for `mise run mods:find` check the query.

## GitHub Actions

### Actions cannot create pull requests

- Symptom: the "Mod updates" workflow fails with `GitHub Actions is not permitted to create or approve pull requests`.
- Cause: the repository (or organization) workflow permission that lets `GITHUB_TOKEN` open pull requests is off.
- Fix: Settings, Actions, General, Workflow permissions, tick **Allow GitHub Actions to create and approve pull requests**. If it is greyed out, the organization setting overrides it; ask an owner, or set a `BOT_TOKEN` secret instead. Then re-run "Mod updates"; the `bot/mod-updates` branch is reused.

## Prism

### Prism layout

- Symptom: `mise run setup:prism` refuses to run.
- Cause: the clone is not at `<Prism>/instances/<name>/minecraft`.
- Fix: clone into that exact place (see [getting-started](getting-started.md)). Close Prism first, then `mise run setup:prism`.

### Prism lock

- Symptom: `pakku-lock.json has no Minecraft version or NeoForge loader` or `Invalid pack name for instance.cfg`.
- Cause: the lock lacks NeoForge (this template is NeoForge-only) or `name` in `pakku.json` is empty or multi-line.
- Fix: restore the lock from git; set a single-line `name` in `pakku.json`.

### Prism out of sync

- Symptom: `Prism mmc-pack.json differs from pakku-lock.json`.
- Cause: Minecraft or NeoForge changed in the lock but the instance still has the old versions.
- Fix: close Prism, `mise run prism:sync`.

## Server

### Docker missing

- Symptom: `Docker is not available` or `docker compose … failed`.
- Cause: Docker Desktop is not running, or not installed.
- Fix: start Docker Desktop and retry. See [local-server-docker](guides/local-server-docker.md).

### Server env missing

- Symptom: `server/.env not found`.
- Cause: it is gitignored and must be created.
- Fix: copy `server/.env.example` to `server/.env` and set `PLAYIT_SECRET_KEY`.

### Failed to verify username

- Symptom: the player sees "Failed to verify username!" and the server log says `tried to join with an invalid session`.
- Cause: the launcher and the server use different auth servers, typically an Ely.by launcher against a server that checks Mojang.
- Fix: set `AUTH_SERVER=ely.by` in `server/.env` and run `mise run server:up`. If you moved to a Microsoft account, empty `AUTH_SERVER` instead. See [alternative-accounts](guides/alternative-accounts.md).

### Auth server invalid

- Symptom: `AUTH_SERVER in server/.env is not valid`.
- Cause: the value has spaces or quotes, is not a hostname, or is a URL that does not start with `https://`.
- Fix: use a value like `ely.by` or `https://auth.example.com/api/yggdrasil`.

### Authlib download

- Symptom: `Failed to download authlib-injector`, or `AUTHLIB_VERSION / AUTHLIB_SHA256 are not set`.
- Cause: no network or GitHub unreachable; or the script was run without the `mise.toml` pins.
- Fix: check the connection and retry `mise run server:up` (do not call `scripts/server.ts` directly).

### Authlib checksum

- Symptom: `authlib-injector.jar checksum mismatch`.
- Cause: a corrupted download, or the release asset no longer matches `AUTHLIB_SHA256`.
- Fix: retry `mise run server:up`. If it persists, verify the asset and update `AUTHLIB_VERSION` and `AUTHLIB_SHA256` together in `mise.toml`.

### Server usage

- Symptom: `Unknown server command`.
- Cause: script called directly with a wrong command.
- Fix: use `mise run server:up`, `server:down`, `server:logs`, `server:update`.

### Server smoke failed

- Symptom: `Server smoke test failed: … before it was ready`, with the last log lines.
- Cause: usually a mod that cannot load on a dedicated server (client-only mod with the wrong side), a missing dependency, or too little memory. A transient installer download error can also cause it.
- Fix: read the log tail and crash report in the output. If a mod is client-only, fix its `side` ([wrong-mod-side](guides/wrong-mod-side.md)). Then `mise run build` and `mise run server:smoke`. Re-run once for network errors.

## Init and docs

### Init invalid input

- Symptom: `mise run init` rejects a name, author, description or slug.
- Cause: empty, multi-line, or an invalid Modrinth slug.
- Fix: re-run `mise run init` with valid values (see the message for the rule).

### Init already initialized

- Symptom: `This repository is already initialized as "…"`.
- Cause: `pakku.json` no longer has the template name.
- Fix: nothing to do; to redo it on purpose use `mise run init --force`.

### Init failed

- Symptom: `init failed partway`.
- Cause: a file write failed midway.
- Fix: follow the hint: re-run `mise run init` (nothing changed yet) or `mise run init --force`.

### Docs check failed

- Symptom: `mise run check` reports `docs check found N problem(s)`.
- Cause: a broken relative link, a `task <name>` that does not exist, a troubleshooting anchor referenced by a script or workflow but missing here, or a page missing its "Use this when" opening or "Verify it worked" section.
- Fix: fix each listed line. When you add a new error with `docs: …#some-anchor`, add a heading here whose text slugs to `some-anchor` (lowercase, spaces to `-`, punctuation dropped).

## Verify it worked

Run `mise run doctor`: no `error` lines and the original command succeeds. For docs, `mise run check` passes.

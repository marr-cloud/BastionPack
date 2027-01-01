# Changelog

All notable changes to this modpack are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- The template is now Prism first: playing with friends is the main path, and publishing is optional.
- Adding or updating mods without a required CurseForge key is an error. Pakku used to wait for input or report "up to date".
- **Breaking:** the toolchain is now mise, Java and Bun. go-task, pnpm and Node are gone, and every command runs as `mise run <task> [args]`: `task mods:add -- create` is now `mise run mods:add create`. Run `mise trust` and `mise install` once, then `mise run setup`.
- **Breaking:** build and server options are flags: `mise run build --version x.y.z --serverpack` (was `VERSION=` and `SERVERPACK=true`) and `mise run server:up --env-pack` (was `SERVER_USE_ENV_PACK=true`). Unknown build arguments are an error instead of a silent dev build.
- The local server uses a newer playit agent (was 1.0.8): plain logs in `docker logs` and a clean `docker stop`. Dependabot now also opens PRs for the pinned Docker images in `server/compose.yaml`.

### Added

- CurseForge mods: `mise run mods:add --cf <slug...>` adds them with their dependencies. Their jars go inside the `.mrpack`, so players and the server need no API key.
- `mise run build` fails if a mod in the lock is missing from the `.mrpack`, for example because its author blocks redistribution. `mise run doctor` reports those mods.
- A public repository does not publish or upload a `.mrpack` that contains CurseForge jars unless `ALLOW_BUNDLED_CF_JARS` is `true`. Modrinth uploads have the same check.
- Guide for [alternative account systems](docs/guides/alternative-accounts.md): authlib-injector, Drasl for mixed accounts, Loki, and the UUID change when a player switches.

### Removed

- `docs/superpowers/` (internal design notes) is no longer part of the template, and the folder is gitignored.
- The CI job summary. The `.mrpack` is still uploaded as an artifact, and release notes still include the mod diff.
- The `check:staged` and `hooks:install` tasks: use `check` and `setup`.

### Fixed

- `mise run publish:modrinth --version` without a value is an error instead of using the latest tag.
- Packs made from the template no longer fail `mise run test` right after `mise run init`: the init tests use the template's own files as fixtures and now skip once the repo is initialized. CI also initializes a copy of the template and runs its checks and tests.
- `mise run init` names the local server's Docker Compose project after the pack (it was `bastionpack` in every pack, so two packs on one PC shared a project and the same world volume).
- Server-only mods (side `SERVER`, for example worldgen mods) are now in the `.mrpack`, marked server-only. `mise run build` used `pakku export --no-server`, which also dropped them, so a server installed from the `.mrpack` (the local Docker server, the CI smoke test) never had them.

## [0.3.0] - 2026-10-26

### Added

- Guide for switching the recipe viewer to EMI (keeping JEI so mods' JEI plugins still show).
- Performance guide: optional ModernFix and ImmediatelyFast tweaks, garbage collector advice, and per-pack mods (More Culling, C2ME, Iris, LambDynamicLights).

### Changed

- Lithium replaces Noisium in the base modset: Noisium is rated a negligible improvement by the MC Optimization Guide and is no longer updated.
- Refreshed BastionPack icon (one row shorter, better centered).

## [0.2.1] - 2026-10-23

### Added

- Local server: optional `AUTH_SERVER` in `server/.env` (for example `ely.by`) runs the server with a pinned authlib-injector so Ely.by and other Yggdrasil accounts can join.

## [0.2.0] - 2026-10-23

### Added

- BastionPack icon (original pixel art): README logo and default `kubejs/config/packicon.png`, with its Aseprite source in `docs/assets/`.
- Crash Assistant ships configured for the pack: `task init` asks for creator nicknames and a help link, and `task doctor` warns while they are still `CHANGE_ME`.

### Changed

- Guide `mod-not-on-modrinth`: new verified path for mods published as GitHub Releases (for example a fork of ProjectE).
- Tooling runtime moved to Node 26. Dev builds are now versioned `<tag>+dev.<sha>`.

### Fixed

- The local server keeps `/data` in a named Docker volume instead of a bind mount; on Docker Desktop for Windows the bind mount made the NeoForge install take many minutes. The server guide covers backups.
- Scripts no longer silently do nothing when the repo is reached through a symlink or junction.
- `task setup` now installs npm dependencies; `task release` rejects extra arguments; stalled Pakku downloads time out.
- `task server:up` always recreates the container and resyncs the local pack.
- `task setup:prism` writes `instance.cfg` values escaped the way Prism (Qt) reads them; the pre-launch `pakku fetch` command was being run with its arguments glued together.
- `task build` runs `pakku fetch` before exporting, so GitHub-hosted mods are no longer silently left out of the `.mrpack`.
- First-launch files are gitignored: KubeJS's `web_server.json` (holds an auth token), ProbeJS's generated agents and `package.json`, `command_history.txt` and per-player Sodium settings. The template ships `kubejs/startup_scripts/` and `kubejs/client_scripts/` placeholders and KubeJS's default `common.json`/`client.json`, so the first launch no longer generates example scripts.
- Removed PanPack's pack icon (`kubejs/config/packicon.png`).

## [0.1.0] - 2026-10-23

### Added

- BastionPack icon (original pixel art): README logo and default `kubejs/config/packicon.png`, with its Aseprite source in `docs/assets/`.

- First release of the BastionPack template: Minecraft 1.21.1 NeoForge base pack with performance mods, KubeJS + ProbeJS, JEI, Jade, Crash Assistant and spark.

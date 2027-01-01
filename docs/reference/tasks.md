# Task reference

Use this when you need the exact name or arguments of a command. `mise tasks` is the live source; this page groups the same tasks. Everything after the task name goes to the script.

## Setup

| Task                   | Does                                                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `mise run setup`       | Install npm dependencies, download the pinned Pakku (checksum verified), fetch mods, enable git hooks. Idempotent.                         |
| `mise run init`        | Turn the template into your pack. Flags: `--name N --author A --description D --modrinth-slug S --creators NICKS --help-link URL --force`. |
| `mise run doctor`      | Diagnose tools, `pakku.jar`, Prism sync, mod sides, duplicate overrides. Each finding links to the docs.                                   |
| `mise run setup:prism` | Write `instance.cfg` and `mmc-pack.json` for the Prism instance. Close Prism first.                                                        |
| `mise run prism:sync`  | Rewrite only `mmc-pack.json` from `pakku-lock.json` after a Minecraft or NeoForge bump.                                                    |

## Mods

| Task                          | Does                                                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| `mise run mods:find <query>`  | Search Modrinth for mods compatible with the pack.                                                        |
| `mise run mods:add <slug...>` | Add mods through Pakku and print the lock diff. `--cf <slug...>` adds from CurseForge (needs an API key). |
| `mise run mods:rm <slug...>`  | Remove mods and print the lock diff.                                                                      |
| `mise run mods:update`        | Update all mods, or only the given `<slug...>`.                                                           |

## Quality

| Task                   | Does                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `mise run check`       | oxfmt check, oxlint, tsc, and the docs check.                        |
| `mise run fix`         | Apply oxfmt and oxlint fixes.                                        |
| `mise run test`        | Run script and lint-plugin tests.                                    |
| `mise run check:types` | Type-check KubeJS against ProbeJS typings (opt-in, needs `.probe/`). |

## Build and release

| Task                            | Does                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `mise run build`                | Build the `.mrpack` into `build/` (dev version; `--version x.y.z`; `--serverpack` adds the server zip). |
| `mise run release x.y.z`        | Validate, promote the changelog, commit, tag and push.                                                  |
| `mise run publish:modrinth ...` | Upload the built `.mrpack`. Flags: `--dry-run`, `--skip-existing`, `--version x.y.z`. Reads `.env`.     |

## Local server

| Task                     | Does                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mise run server:up`     | Build the dev pack and start server + playit (`--env-pack` skips the build; `AUTH_SERVER` in `server/.env` enables Ely.by and other auth servers). |
| `mise run server:down`   | Stop them.                                                                                                                                         |
| `mise run server:logs`   | Follow the logs.                                                                                                                                   |
| `mise run server:update` | Pull images and force a modpack resync.                                                                                                            |
| `mise run server:smoke`  | Boot a throwaway server from the built `.mrpack` and wait for the ready line.                                                                      |

## Verify it worked

`mise tasks` shows every task above; `mise run check` fails if this documentation mentions a task that does not exist.

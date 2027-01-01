# Concepts

Use this when you need to understand how the pack's files relate before changing them.

## Source of truth

- `pakku.json` is **your** configuration: pack name, version, override folders, per-mod settings. Edit it by hand.
- `pakku-lock.json` is **generated** by Pakku: the exact mods, versions, loader and Minecraft version. Never edit it by hand; use `mise run mods:add`, `mise run mods:rm`, `mise run mods:update`.
- The client `.mrpack` and the server are both built from the same lock, so their mod lists cannot diverge.

## Target

`pakku-lock.json` has a `target`: `modrinth` (default here), `curseforge` or `multiplatform`. With `modrinth`, no CurseForge key is ever needed. The first `mise run mods:add --cf <slug>` switches it to `multiplatform`, which lets Pakku resolve and update CurseForge mods ([mod-not-on-modrinth](guides/mod-not-on-modrinth.md)). Either way `mise run build` produces one `.mrpack` for players and server.

## Sides

Each mod has a `side`: `CLIENT`, `SERVER` or `BOTH`. Sides decide where a mod is installed: client-only mods are skipped on the server, and server-only mods are in the `.mrpack` marked server-only (`client: unsupported`), so launchers skip them and the server installs them. Pakku reads sides from Modrinth metadata, and that is sometimes wrong (Pakku issue #131: Create is read as `SERVER`). `mise run doctor` catches this. An explicit override on a mod that Modrinth tags as both-sides is intentional and not flagged. Fix: [wrong-mod-side](guides/wrong-mod-side.md).

## Overrides

Overrides are files copied into the instance as-is:

- `config/`, `defaultconfigs/`, `kubejs/` go to everyone (listed in `overrides` in `pakku.json`).
- `.pakku/overrides/` also goes to everyone, `.pakku/client-overrides/` and `.pakku/server-overrides/` to one side only.
- Never put the same path in two places (Pakku issue #120). `mise run doctor` warns about it.
- `.pakku/prism-overrides/` is not exported: it is the template for the Prism instance files.

## Versions

`pakku.json` keeps `"version": "0.0.0-dev"`. The real version is applied at build time (`mise run build --version x.y.z`; releases do it for you) and is never committed.

## Pakku binary

Pakku is pinned in `mise.toml` (`PAKKU_VERSION` and `PAKKU_SHA256`). `mise run setup` downloads `pakku.jar` (gitignored). CI uses the same task, so local and CI builds match. See [reference/pakku](reference/pakku.md).

## Verify it worked

`mise run doctor` is green, and you can say for any file whether it is hand-edited (`pakku.json`, configs, KubeJS) or generated (`pakku-lock.json`, `build/`).

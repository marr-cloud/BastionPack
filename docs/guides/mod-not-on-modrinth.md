# Mod not on Modrinth

Use this when a mod you want is not on Modrinth (examples: FTB Quests, ProjectE).

First check for an equivalent with `mise run mods:find <name>`. If there is none, pick a path by how you share the pack.

| You share the pack               | Use                                      |
| -------------------------------- | ---------------------------------------- |
| Privately, with friends          | [CurseForge](#from-curseforge)           |
| Publicly (public repo, Modrinth) | [GitHub Releases](#from-github-releases) |

## From CurseForge

1. Get an API key at https://console.curseforge.com/ (API keys tab). Only people who add or update mods need one: players, the server and `mise run setup` do not.
2. Copy `.env.example` to `.env` and set `CURSEFORGE_API_KEY`. The key contains `$` signs; write each one as `\$`.
3. Add the mod by the slug in its CurseForge URL. Dependencies are added too.

    ```sh
    mise run mods:add --cf ftb-quests-forge
    mise run doctor
    ```

    The first CurseForge mod switches the pack's target to `multiplatform`. From then on every `mods:add` and `mods:update` needs the key.

4. For the weekly update PR, add the key as the repository secret `CURSEFORGE_API_KEY`, without the backslashes.

`mise run build` packs CurseForge jars inside the `.mrpack` and keeps Modrinth mods as links. Friends import that one file in Prism, and the server uses the same file.

### Redistribution

A jar inside the `.mrpack` is a copy you hand out. Many CurseForge mods (the FTB mods, for example) have no license that allows it. So in a **public** repository the release stops, and CI does not upload the `.mrpack`, when the pack contains CurseForge jars. Publishing to Modrinth stops in any repository.

Keep the pack's repository private, or check the license of every mod in the error message and then set the repository variable `ALLOW_BUNDLED_CF_JARS` to `true` (in `.env` for local Modrinth uploads).

### Mods that block redistribution

Some authors turn off third-party distribution. Pakku leaves those mods out of the `.mrpack`, so `mise run build` fails and names them, and `mise run doctor` lists them. Choose another mod, or get the author's permission and set `"redistributable": true` for it under `projects` in `pakku.json`.

## From GitHub Releases

Pakku resolves mods from GitHub Releases, and the `.mrpack` then downloads the jar from `github.com` with full hashes. If the upstream repo already publishes release jars for your Minecraft version and loader, skip to step 3 and use the upstream repo. To build and publish it yourself, the mod's license must allow it (MIT, Apache-2.0, LGPL and similar do).

1. Fork the mod's repository and add a workflow that builds the jar and publishes **one jar per release** (Pakku takes every release asset as a file of the project). Working example: [marr-cloud/ProjectE](https://github.com/marr-cloud/ProjectE), `.github/workflows/release.yml` and `FORK.md`. It builds a chosen ref with Gradle and tags the release `mc<minecraft>-<version>-<sha7>`, adding `-beta` when requested (Pakku reads the release type from the tag name).
2. Run the workflow: `gh workflow run release.yml -R <you>/<mod> -f ref=<branch-or-commit>`.
3. Add it to the pack (Pakku asks for confirmation):

    ```sh
    mise run mods:add prj --gh <you>/<mod>
    ```

    Pin a release with `--gh <you>/<mod>@<tag>`. Without a pin, `mise run mods:update` (and the weekly update PR) moves to the newest release, so publish only builds for this pack's Minecraft version and loader in that repo.

4. Set the side if it is not `BOTH` ([wrong-mod-side](wrong-mod-side.md)). `mise run doctor` cannot cross-check GitHub or CurseForge projects against Modrinth.

## Verify it worked

`mise run build` succeeds: it fails if any mod in the lock is missing from the `.mrpack`. Then `mise run server:smoke` passes and the mod loads in Prism.

<p align="center"><img src="docs/assets/bastionpack-icon.png" alt="BastionPack icon: a blackstone keep with a gold-framed gate" width="128"></p>

# BastionPack

A Minecraft 1.21.1 NeoForge modpack template for playing with friends on **Prism Launcher**, with mods from Modrinth, CurseForge and GitHub, and a server that always matches the client. Reliable, robust, easy to troubleshoot: when something goes wrong, the tooling says what happened and links to the fix.

BastionPack is derived from [PanPack](https://github.com/ThePansmith/PanPack) by ThePansmith (LGPL-3.0). Thanks to the PanPack authors for the original template and ideas.

## Features

- **Mods from any platform, one file**: `mise run build` produces a `.mrpack` that friends import in Prism and the server installs. Only you need a CurseForge key, and only if you use CurseForge mods.
- **No silent gaps**: the build fails if a mod would be missing from the pack, and a public repo does not publish CurseForge jars by accident.
- **Releases**: `mise run release x.y.z` tags, and CI creates the GitHub Release. Publishing to Modrinth, Discord and CurseForge is optional.
- **One source of truth**: the client pack and the server are built from the same `pakku-lock.json`, so their mod lists cannot diverge.
- **One command per action**: `mise tasks` shows everything: setup, add a mod, check, build, run a server, release.
- **Pinned and verified tools**: Pakku is pinned with a SHA-256; Java and Bun come from `mise`, which also runs every command.
- **`mise run doctor`**: checks your tools, the Prism instance, mod sides against Modrinth and override paths.
- **Server smoke test** in CI: a real `itzg/minecraft-server` boots the built pack before anything is published.
- **Weekly mod-update PR** with a readable diff and the smoke-test result.
- **Local server** with Docker and playit.gg: `mise run server:up`.
- **Batteries included**: Sodium, ModernFix, FerriteCore, ImmediatelyFast, EntityCulling, Lithium, KubeJS, JEI, Jade and more.

## 5-minute start

Clone into a Prism instance (`<Prism>/instances/<name>/minecraft`), then:

```sh
mise trust
mise install
mise run setup
mise run init
mise run setup:prism
```

Then, in your GitHub repository, tick Settings, Actions, General, **Allow GitHub Actions to create and approve pull requests** so the weekly mod-update PR works. Open Prism and press Play. Add a mod with `mise run mods:add <slug>`. Full walkthrough: [docs/getting-started.md](docs/getting-started.md).

## Documentation

- [Getting started](docs/getting-started.md), [Concepts](docs/concepts.md), [For players](docs/players.md)
- [Troubleshooting](docs/troubleshooting.md): every script error links here
- Guides in [docs/guides/](docs/guides/): [wrong mod side](docs/guides/wrong-mod-side.md), [mod not on Modrinth](docs/guides/mod-not-on-modrinth.md), [local server](docs/guides/local-server-docker.md), [alternative accounts](docs/guides/alternative-accounts.md), [first Modrinth release](docs/guides/first-modrinth-release.md), [KubeJS](docs/guides/kubejs-recipes-and-optional-compat.md), [performance](docs/guides/performance-low-end.md), [switching to EMI](docs/guides/switching-to-emi.md)
- Reference: [tasks](docs/reference/tasks.md), [workflows](docs/reference/workflows.md), [configuration](docs/reference/configuration.md), [Pakku](docs/reference/pakku.md)
- AI agents: [AGENTS.md](AGENTS.md). Contributors: [CONTRIBUTING.md](CONTRIBUTING.md)

## License

LGPL-3.0, see [LICENSE.md](LICENSE.md). Packs created from this template choose their own license for their content.

## Credits

[PanPack](https://github.com/ThePansmith/PanPack) by ThePansmith, itself using a build script adapted from TerraFirmaGreg. [Pakku](https://github.com/juraj-hrivnak/Pakku) does the heavy lifting.

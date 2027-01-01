# Enable CurseForge

Use this when you want to **publish** the pack on CurseForge. To only **use** CurseForge mods, see [mod-not-on-modrinth](mod-not-on-modrinth.md).

> **UNVERIFIED.** `mise run build` does write the CurseForge zip, but uploading and importing it has not been tested. Check the first one by hand.

## Steps

1. The pack must target both platforms. Adding a CurseForge mod does it (`mise run mods:add --cf <slug>`); otherwise run `java -jar pakku.jar set -t multiplatform`.

    `mise run build` then also writes `build/curseforge/*.zip`. Mods without a CurseForge id are packed inside that zip. Exporting needs no API key; adding and updating mods does.

2. Create a CurseForge project and an upload API token (CurseForge for Studios, https://console.curseforge.com/).
   This upload token is not the API key used to add mods.

3. In the GitHub repo set secret `CURSEFORGE_TOKEN` and variables `CURSEFORGE_ID` (project id) and `ENABLE_CURSEFORGE` set to `true`. Optional: `BUILD_SERVERPACK` set to `true` also builds the server zip.
4. Release as usual (`mise run release x.y.z`). Without `ENABLE_CURSEFORGE` the step is skipped.

If the build has no `build/curseforge/*.zip`, the workflow fails with a message pointing here: the target is not `multiplatform`.

## Verify it worked

The release workflow's CurseForge step runs and the file appears on the CurseForge project (CurseForge reviews files before listing).

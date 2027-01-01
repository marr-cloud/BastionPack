import assert from "node:assert/strict";
import { test } from "node:test";
import { BastionError } from "./errors.ts";
import type { LockProject, PakkuConfig, PakkuLock } from "./lock.ts";
import { assertShareable, findBundled, findLeftOut } from "./redistribution.ts";

const proj = (slug: string, ...files: [string, string][]): LockProject => ({
    pakku_id: slug,
    type: "MOD",
    slug: { curseforge: slug },
    name: { curseforge: slug },
    id: { curseforge: "1" },
    files: files.map(([type, file_name]) => ({ type, file_name })),
});
const lock: PakkuLock = {
    target: "multiplatform",
    mc_versions: ["1.21.1"],
    loaders: { neoforge: "1" },
    projects: [
        proj("cf-only", ["curseforge", "cf+1.jar"]),
        proj("linked", ["curseforge", "l-cf.jar"], ["modrinth", "l-mr.jar"]),
        proj("dev-only", ["modrinth", "dev.jar"]),
    ],
};
const config: PakkuConfig = {
    name: "T",
    version: "0",
    projects: { "dev-only": { export: false } },
};
const full = {
    linked: ["mods/l-mr.jar"],
    overrides: ["overrides/mods/cf+1.jar", "overrides/config/a.toml", "overrides/mods/mine.jar"],
};

test("findLeftOut reports lock mods missing from the pack, except export: false", () => {
    assert.deepEqual(findLeftOut(lock, config, full), []);
    assert.deepEqual(findLeftOut(lock, config, { linked: [], overrides: full.overrides }), [
        "linked",
    ]);
    assert.deepEqual(findLeftOut(lock, config, { linked: full.linked, overrides: [] }), [
        "cf-only",
    ]);
});

test("a config file with the jar's name does not count as the mod", () => {
    const fake = { linked: full.linked, overrides: ["overrides/config/cf+1.jar.toml"] };
    assert.deepEqual(findLeftOut(lock, config, fake), ["cf-only"]);
});

test("findBundled lists only CurseForge jars packed as overrides", () => {
    assert.deepEqual(findBundled(lock, full), ["cf-only"]);
    assert.deepEqual(findBundled(lock, { linked: full.linked, overrides: [] }), []);
});

test("bundled jars stop a public release unless explicitly allowed", () => {
    assertShareable([], { isPublic: true, allow: false });
    assertShareable(["cf-only"], { isPublic: false, allow: false });
    assertShareable(["cf-only"], { isPublic: true, allow: true });
    assert.throws(
        () => assertShareable(["cf-only"], { isPublic: true, allow: false }),
        (e: unknown) =>
            e instanceof BastionError &&
            e.message.includes("cf-only") &&
            e.docs?.endsWith("#bundled-curseforge-jars") === true,
    );
});

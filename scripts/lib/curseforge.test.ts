import assert from "node:assert/strict";
import { test } from "node:test";
import { findBlocked, needsCurseForgeKey, requireCurseForgeKey } from "./curseforge.ts";
import { BastionError } from "./errors.ts";
import type { LockProject, PakkuConfig, PakkuLock } from "./lock.ts";

const proj = (slug: string, files: string[], redistributable?: boolean): LockProject => ({
    pakku_id: slug,
    type: "MOD",
    slug: { curseforge: slug },
    name: { curseforge: slug.toUpperCase() },
    id: { curseforge: "1" },
    files: files.map((type) => ({ type, file_name: `${slug}.jar` })),
    ...(redistributable === undefined ? {} : { redistributable }),
});
const lockOf = (target: string, ...projects: LockProject[]): PakkuLock => ({
    target,
    mc_versions: ["1.21.1"],
    loaders: { neoforge: "1" },
    projects,
});
const cfg = (projects: PakkuConfig["projects"] = {}): PakkuConfig => ({
    name: "T",
    version: "0",
    projects,
});

test("only packs that target CurseForge need a key", () => {
    assert.equal(needsCurseForgeKey(lockOf("modrinth")), false);
    assert.equal(needsCurseForgeKey(lockOf("multiplatform")), true);
    assert.equal(needsCurseForgeKey(lockOf("curseforge")), true);
});

test("a missing, blank or cut key is an error that explains the $ escaping", () => {
    // Unescaped, Bun expands $2a and $10 in .env, which leaves a key without its prefix.
    for (const key of [undefined, "", "  ", "/restOfTheKey"]) {
        assert.throws(
            () => requireCurseForgeKey({ CURSEFORGE_API_KEY: key }),
            (e: unknown) =>
                e instanceof BastionError &&
                e.docs?.endsWith("#curseforge-key") === true &&
                /\\\$/.test(e.hint ?? "") &&
                !e.message.includes("restOfTheKey"),
        );
    }
    requireCurseForgeKey({ CURSEFORGE_API_KEY: "$2a$10$abc" });
});

test("findBlocked lists mods that would be left out of the .mrpack", () => {
    const lock = lockOf(
        "multiplatform",
        proj("blocked", ["curseforge"], false),
        proj("allowed", ["curseforge"], true),
        proj("default", ["curseforge"]),
        proj("on-modrinth-too", ["curseforge", "modrinth"], false),
        proj("on-github-too", ["curseforge", "github"], false),
    );
    assert.deepEqual(findBlocked(lock, cfg()), ["blocked"]);
    assert.deepEqual(findBlocked(lock, cfg({ blocked: { redistributable: true } })), []);
    assert.deepEqual(findBlocked(lock, cfg({ blocked: { export: false } })), []);
    assert.deepEqual(findBlocked(lock, cfg({ allowed: { redistributable: false } })), [
        "blocked",
        "allowed",
    ]);
});

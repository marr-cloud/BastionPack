import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { changeMods, parseModsArgs } from "./mods.ts";
import { BastionError } from "./lib/errors.ts";

test("find/add/rm require arguments", () => {
    for (const cmd of ["find", "add", "rm"]) {
        assert.throws(() => parseModsArgs([cmd]), BastionError);
    }
});

test("update accepts no arguments", () => {
    assert.deepEqual(parseModsArgs(["update"]), { cmd: "update", rest: [] });
});

test("find joins the query", () => {
    assert.deepEqual(parseModsArgs(["find", "iron", "farming"]), {
        cmd: "find",
        rest: ["iron", "farming"],
    });
});

test("unknown command is rejected", () => {
    assert.throws(() => parseModsArgs(["nope"]), BastionError);
    assert.throws(() => parseModsArgs([]), BastionError);
});

const LOCK = JSON.stringify({
    target: "modrinth",
    mc_versions: ["1.21.1"],
    loaders: { neoforge: "1" },
    projects: [],
});
const res = (code: number, stdout = "", stderr = "") => ({ code, stdout, stderr });

function fixture(withLock = true): string {
    const dir = mkdtempSync(join(tmpdir(), "bp-mods-"));
    if (withLock) writeFileSync(join(dir, "pakku-lock.json"), LOCK);
    return dir;
}

test("missing lock -> pakku-lock-invalid", async () => {
    const dir = fixture(false);
    try {
        await assert.rejects(
            changeMods(dir, "add", ["x"], { pakku: async () => res(0), log: () => {} }),
            (e: BastionError) => e instanceof BastionError && /pakku-lock-invalid/.test(e.docs!),
        );
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test("diff failure is an error, not 'No changes'", async () => {
    const dir = fixture();
    const logs: string[] = [];
    try {
        await assert.rejects(
            changeMods(dir, "add", ["x"], {
                pakku: async (a) => (a[0] === "diff" ? res(1, "", "boom") : res(0)),
                log: (l) => logs.push(l),
            }),
            (e: BastionError) => e instanceof BastionError && e.hint === "boom",
        );
        assert.deepEqual(logs, []);
        assert.ok(!existsSync(join(dir, "build", ".lock-before.json")));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test("pakku failure after lock change prints diff then errors; temp file removed", async () => {
    const dir = fixture();
    const logs: string[] = [];
    try {
        await assert.rejects(
            changeMods(dir, "add", ["x"], {
                pakku: async (a) => {
                    if (a[0] === "diff") return res(0, "+ x");
                    writeFileSync(join(dir, "pakku-lock.json"), LOCK + " ");
                    return res(1);
                },
                log: (l) => logs.push(l),
            }),
            BastionError,
        );
        assert.deepEqual(logs, ["+ x"]);
        assert.ok(!existsSync(join(dir, "build", ".lock-before.json")));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test("pakku failure without lock change errors without diff", async () => {
    const dir = fixture();
    const calls: string[] = [];
    try {
        await assert.rejects(
            changeMods(dir, "rm", ["x"], {
                pakku: async (a) => (calls.push(a[0]!), res(1)),
                log: () => {},
            }),
            BastionError,
        );
        assert.deepEqual(calls, ["rm"]);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

const KEY = { CURSEFORGE_API_KEY: "$2a$10$abc" };
const withTarget = (target: string, ...slugs: string[]) =>
    JSON.stringify({
        ...JSON.parse(LOCK),
        target,
        projects: slugs.map((s) => ({
            pakku_id: s,
            type: "MOD",
            slug: { curseforge: s },
            name: { curseforge: s },
            id: { curseforge: "123456" },
            files: [],
        })),
    });
const isKeyError = (e: unknown) =>
    e instanceof BastionError && e.docs?.endsWith("#curseforge-key") === true;

test("--cf without a slug is rejected", () => {
    assert.throws(() => parseModsArgs(["add", "--cf"]), BastionError);
});

test("without a key, CurseForge work fails before Pakku runs", async () => {
    const dir = fixture();
    const calls: string[][] = [];
    const deps = {
        pakku: async (a: string[]) => (calls.push(a), res(0)),
        log: () => {},
        env: {},
    };
    try {
        await assert.rejects(changeMods(dir, "add", ["--cf", "projecte"], deps), isKeyError);
        writeFileSync(join(dir, "pakku-lock.json"), withTarget("multiplatform"));
        await assert.rejects(changeMods(dir, "add", ["create"], deps), isKeyError);
        await assert.rejects(changeMods(dir, "update", [], deps), isKeyError);
        assert.deepEqual(calls, []);
        await changeMods(dir, "rm", ["create"], deps); // removing needs no key
        assert.equal(calls[0]?.[0], "rm");
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test("add --cf switches the target once and adds each slug", async () => {
    const dir = fixture();
    const calls: string[] = [];
    const lockFile = join(dir, "pakku-lock.json");
    const deps = {
        pakku: async (a: string[]) => {
            calls.push(a.join(" "));
            if (a.includes("set")) writeFileSync(lockFile, withTarget("multiplatform"));
            if (a.includes("--cf")) writeFileSync(lockFile, withTarget("multiplatform", "a", "b"));
            return res(0);
        },
        log: () => {},
        env: KEY,
    };
    try {
        await changeMods(dir, "add", ["--cf", "a", "b"], deps);
        assert.deepEqual(calls.slice(0, 3), [
            "-y set -t multiplatform",
            "-y add prj --cf a",
            "-y add prj --cf b",
        ]);
        calls.length = 0;
        await changeMods(dir, "add", ["--cf", "a"], deps);
        assert.equal(calls[0], "-y add prj --cf a");
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test("add --cf that adds nothing is an error and restores the lock", async () => {
    const dir = fixture();
    const lockFile = join(dir, "pakku-lock.json");
    try {
        await assert.rejects(
            changeMods(dir, "add", ["--cf", "typo"], {
                // Pakku exits 0 even when it finds nothing.
                pakku: async (a) => {
                    if (a.includes("set")) writeFileSync(lockFile, withTarget("multiplatform"));
                    return res(0);
                },
                log: () => {},
                env: KEY,
            }),
            (e: unknown) => e instanceof BastionError && e.message.includes("typo"),
        );
        assert.equal(readFileSync(lockFile, "utf8"), LOCK);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test("add prj --cf on a Modrinth-only pack points to add --cf", async () => {
    const dir = fixture();
    try {
        await assert.rejects(
            changeMods(dir, "add", ["prj", "--cf", "x"], {
                pakku: async () => res(0),
                log: () => {},
                env: KEY,
            }),
            (e: unknown) => e instanceof BastionError && /mods:add --cf/.test(e.hint ?? ""),
        );
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

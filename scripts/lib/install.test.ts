import assert from "node:assert/strict";
import { test } from "node:test";
import { BastionError } from "./errors.ts";
import { installDependencies } from "./install.ts";

test("installDependencies runs a frozen bun install in the repo root", async () => {
    const seen: unknown[] = [];
    await installDependencies("/repo", async (cmd, args, opts) => {
        seen.push([cmd, args, opts]);
        return { code: 0, stdout: "", stderr: "" };
    });
    assert.deepEqual(seen, [
        ["bun", ["install", "--frozen-lockfile"], { cwd: "/repo", inherit: true }],
    ]);
});

test("installDependencies maps a failure to a BastionError linking #bun-install", async () => {
    await assert.rejects(
        installDependencies("/repo", async () => ({ code: 1, stdout: "", stderr: "" })),
        (e: unknown) => e instanceof BastionError && e.docs?.endsWith("#bun-install") === true,
    );
});

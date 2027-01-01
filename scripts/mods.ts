import { copyFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { BastionError, main } from "./lib/errors.ts";
import { needsCurseForgeKey, requireCurseForgeKey } from "./lib/curseforge.ts";
import { readLock } from "./lib/lock.ts";
import { createModrinthClient, defaultUserAgent, formatSearchTable } from "./lib/modrinth.ts";
import type { RunResult } from "./lib/exec.ts";
import { pakku } from "./lib/pakku.ts";
import { repoRoot } from "./lib/paths.ts";

const USAGE_DOCS = "docs/troubleshooting.md#mods-usage";

export type ModsCommand = { cmd: "find" | "add" | "rm" | "update"; rest: string[] };

export function parseModsArgs(argv: string[]): ModsCommand {
    const [cmd, ...rest] = argv;
    if (cmd !== "find" && cmd !== "add" && cmd !== "rm" && cmd !== "update") {
        throw new BastionError(`Unknown mods command: ${cmd ?? "(none)"}`, {
            hint: "use mise run mods:find|mods:add|mods:rm|mods:update",
            docs: USAGE_DOCS,
        });
    }
    if (cmd !== "update" && (rest.length === 0 || (rest.length === 1 && rest[0] === "--cf"))) {
        throw new BastionError(`mods:${cmd} needs at least one argument`, {
            hint: `e.g. mise run mods:${cmd} <${cmd === "find" ? "query" : "slug"}>`,
            docs: USAGE_DOCS,
        });
    }
    return { cmd, rest };
}

async function find(root: string, query: string): Promise<void> {
    const lock = readLock(root);
    const gameVersion = lock.mc_versions[0];
    const loader = Object.keys(lock.loaders)[0];
    if (!gameVersion || !loader) {
        throw new BastionError("pakku-lock.json has no Minecraft version or loader", {
            hint: "restore pakku-lock.json from git",
            docs: "docs/troubleshooting.md#pakku-lock-invalid",
        });
    }
    const client = createModrinthClient({
        userAgent: await defaultUserAgent(root),
        token: process.env.MODRINTH_TOKEN,
    });
    const hits = await client.search(query, { gameVersion, loader });
    console.log(
        hits.length
            ? formatSearchTable(hits)
            : `No ${loader} mods found for "${query}" on ${gameVersion}`,
    );
}

export type ChangeDeps = {
    pakku: (args: string[], opts?: { inherit?: boolean; noInput?: boolean }) => Promise<RunResult>;
    log: (line: string) => void;
    env?: Record<string, string | undefined>;
};

const inLock = (root: string, slug: string) =>
    readLock(root).projects.some(
        (p) => p.slug["curseforge"] === slug || p.id["curseforge"] === slug,
    );

/**
 * `add --cf <slug...>`. Pakku resolves CurseForge dependencies and updates only in a multiplatform
 * pack, so the first CurseForge mod switches the target. It exits 0 even when it adds nothing.
 */
async function addFromCurseForge(
    root: string,
    slugs: string[],
    deps: ChangeDeps,
): Promise<{ code: number; args: string[] }> {
    const quiet = { inherit: true, noInput: true };
    const steps = slugs.map((s) => ["-y", "add", "prj", "--cf", s]);
    if (!needsCurseForgeKey(readLock(root))) steps.unshift(["-y", "set", "-t", "multiplatform"]);
    for (const args of steps) {
        const r = await deps.pakku(args, quiet);
        if (r.code !== 0) return { code: r.code, args };
    }
    return { code: 0, args: [] };
}

export async function changeMods(
    root: string,
    cmd: "add" | "rm" | "update",
    rest: string[],
    deps: ChangeDeps = { pakku, log: console.log },
): Promise<void> {
    const lock = readLock(root); // validates the lock exists and is well-formed
    const fromCf = cmd === "add" && rest[0] === "--cf";
    if (cmd === "add" && !fromCf && rest.includes("--cf") && !needsCurseForgeKey(lock)) {
        throw new BastionError(
            "This pack only targets Modrinth, so Pakku would skip dependencies",
            {
                hint: "use `mise run mods:add --cf <slug...>`",
                docs: USAGE_DOCS,
            },
        );
    }
    if (cmd !== "rm" && (fromCf || needsCurseForgeKey(lock))) requireCurseForgeKey(deps.env);
    const lockPath = join(root, "pakku-lock.json");
    const before = join(root, "build", ".lock-before.json");
    mkdirSync(dirname(before), { recursive: true });
    copyFileSync(lockPath, before);
    let args = cmd === "update" ? ["update", ...(rest.length ? rest : ["-a"])] : [cmd, ...rest];
    try {
        let r: { code: number };
        if (fromCf) {
            const slugs = rest.slice(1);
            const result = await addFromCurseForge(root, slugs, deps);
            r = result;
            if (result.code !== 0) args = result.args;
            const missing = slugs.filter((s) => !inLock(root, s));
            if (missing.length === slugs.length) copyFileSync(before, lockPath); // undo the target switch
            if (r.code === 0 && missing.length > 0) {
                throw new BastionError(`Not added from CurseForge: ${missing.join(", ")}`, {
                    hint: "use the slug from the mod's CurseForge URL, and check it has a file for this Minecraft version and loader",
                    docs: "docs/troubleshooting.md#mods-pakku-failed",
                });
            }
        } else {
            r = await deps.pakku(args, { inherit: true });
        }
        const changed = readFileSync(lockPath, "utf8") !== readFileSync(before, "utf8");
        if (r.code !== 0 && !changed) {
            throw new BastionError(`pakku ${args.join(" ")} failed (exit ${r.code})`, {
                hint: "read the Pakku output above; check the slugs with `mise run mods:find`",
                docs: "docs/troubleshooting.md#mods-pakku-failed",
            });
        }
        const d = await deps.pakku(["diff", "-v", before, lockPath]);
        if (d.code !== 0) {
            throw new BastionError(`pakku diff failed (exit ${d.code})`, {
                hint: d.stderr.trim() || "run `mise run setup` and retry",
                docs: "docs/troubleshooting.md#mods-pakku-failed",
            });
        }
        deps.log(d.stdout.trim() || "No changes to the lock.");
        if (r.code !== 0) {
            throw new BastionError(
                `pakku ${args.join(" ")} failed (exit ${r.code}) after changing the lock`,
                {
                    hint: "review the diff above; `git checkout pakku-lock.json pakku.json` to undo",
                    docs: "docs/troubleshooting.md#mods-pakku-failed",
                },
            );
        }
    } finally {
        rmSync(before, { force: true });
    }
}

if (import.meta.main) {
    main(async () => {
        const { cmd, rest } = parseModsArgs(process.argv.slice(2));
        const root = repoRoot();
        if (cmd === "find") await find(root, rest.join(" "));
        else await changeMods(root, cmd, rest);
    });
}

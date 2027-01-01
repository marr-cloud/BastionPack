import { BastionError } from "./errors.ts";
import { projectConfig, type PakkuConfig, type PakkuLock } from "./lock.ts";

type Env = Record<string, string | undefined>;

/** Pakku asks CurseForge on every `add` and `update` unless the pack targets Modrinth only. */
export function needsCurseForgeKey(lock: PakkuLock): boolean {
    return lock.target !== "modrinth";
}

/**
 * Pakku 1.5.0 does not fail without a key: `add` waits for input and `update` reports "up to date".
 * CurseForge keys start with `$`; one that does not was cut by variable expansion in .env.
 */
export function requireCurseForgeKey(env: Env = process.env): void {
    const key = env["CURSEFORGE_API_KEY"]?.trim() ?? "";
    if (key.startsWith("$")) return;
    throw new BastionError(
        key === "" ? "CURSEFORGE_API_KEY is not set" : "CURSEFORGE_API_KEY looks incomplete",
        {
            hint: "put the key from https://console.curseforge.com/ in .env, writing every $ as \\$",
            docs: "docs/troubleshooting.md#curseforge-key",
        },
    );
}

/** Mods whose author forbids redistribution and that no other platform provides: Pakku skips them. */
export function findBlocked(lock: PakkuLock, config: PakkuConfig): string[] {
    return lock.projects
        .filter((p) => {
            const cfg = projectConfig(p, config);
            if (cfg?.export === false) return false;
            if (p.files.some((f) => f.type === "modrinth" || f.type === "github")) return false;
            return (cfg?.redistributable ?? p.redistributable ?? true) === false;
        })
        .map((p) => p.slug["curseforge"] ?? Object.values(p.slug)[0] ?? p.pakku_id);
}

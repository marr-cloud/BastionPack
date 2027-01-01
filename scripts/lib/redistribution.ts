import { posix } from "node:path";
import { BastionError } from "./errors.ts";
import { projectConfig, type LockProject, type PakkuConfig, type PakkuLock } from "./lock.ts";
import { listOverrides, readMrpackIndex } from "./mrpack.ts";

/** `linked`: files the launcher downloads. `overrides`: files packed inside the .mrpack. */
export type PackContents = { linked: string[]; overrides: string[] };

export async function readPackContents(mrpack: string): Promise<PackContents> {
    const index = await readMrpackIndex(mrpack);
    return { linked: index.files.map((f) => f.path), overrides: await listOverrides(mrpack) };
}

const label = (p: LockProject) => Object.values(p.slug)[0] ?? p.pakku_id;
const fileNames = (paths: string[]) => new Set(paths.map((p) => posix.basename(p)));

/** Mods in the lock that are not in the pack. Pakku only prints a line about them and exits 0. */
export function findLeftOut(lock: PakkuLock, config: PakkuConfig, pack: PackContents): string[] {
    const present = fileNames([...pack.linked, ...pack.overrides]);
    return lock.projects
        .filter((p) => projectConfig(p, config)?.export !== false)
        .filter((p) => !p.files.some((f) => present.has(f.file_name)))
        .map(label);
}

/** CurseForge mods whose jar is inside the pack, so sharing the pack redistributes them. */
export function findBundled(lock: PakkuLock, pack: PackContents): string[] {
    const packed = fileNames(pack.overrides);
    return lock.projects
        .filter((p) => p.files.some((f) => f.type === "curseforge" && packed.has(f.file_name)))
        .map(label);
}

export function assertShareable(bundled: string[], o: { isPublic: boolean; allow: boolean }): void {
    if (bundled.length === 0 || !o.isPublic || o.allow) return;
    throw new BastionError(
        `The pack contains CurseForge jars and would be published: ${bundled.join(", ")}`,
        {
            hint: "make the repository private, or check every license and set ALLOW_BUNDLED_CF_JARS=true",
            docs: "docs/troubleshooting.md#bundled-curseforge-jars",
        },
    );
}

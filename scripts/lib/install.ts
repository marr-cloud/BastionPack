import { BastionError } from "./errors.ts";
import { run, type RunOptions, type RunResult } from "./exec.ts";

export type InstallRunner = (cmd: string, args: string[], opts?: RunOptions) => Promise<RunResult>;

/** Installs the scripts' own npm dependencies (fflate, linters) from the lockfile. */
export async function installDependencies(
    root: string,
    runner: InstallRunner = run,
): Promise<void> {
    const r = await runner("bun", ["install", "--frozen-lockfile"], { cwd: root, inherit: true });
    if (r.code !== 0) {
        throw new BastionError(`bun install failed (exit ${r.code})`, {
            hint: "see the bun output above; check your network, then re-run `mise run setup`",
            docs: "docs/troubleshooting.md#bun-install",
        });
    }
}

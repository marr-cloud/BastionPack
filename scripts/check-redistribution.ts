import { appendFileSync } from "node:fs";
import { main } from "./lib/errors.ts";
import { readLock } from "./lib/lock.ts";
import { repoRoot } from "./lib/paths.ts";
import { assertShareable, findBundled, readPackContents } from "./lib/redistribution.ts";
import { findMrpack } from "./publish-modrinth.ts";

/**
 * Workflow gate. Reads REPO_PRIVATE (anything but "true" counts as public) and ALLOW_BUNDLED_CF_JARS.
 * Default: fail if the pack must not be published. `--report`: only write `shareable=` as step output.
 */
if (import.meta.main) {
    main(async () => {
        const root = repoRoot();
        const bundled = findBundled(readLock(root), await readPackContents(findMrpack(root)));
        const options = {
            isPublic: process.env["REPO_PRIVATE"] !== "true",
            allow: process.env["ALLOW_BUNDLED_CF_JARS"] === "true",
        };
        if (!process.argv.includes("--report")) {
            assertShareable(bundled, options);
            console.log(`Redistribution check ok (${bundled.length} bundled CurseForge jars)`);
            return;
        }
        let shareable = true;
        try {
            assertShareable(bundled, options);
        } catch (e) {
            shareable = false;
            console.log(`::notice::${(e as Error).message}. The .mrpack is not uploaded.`);
        }
        const output = process.env["GITHUB_OUTPUT"];
        if (output) appendFileSync(output, `shareable=${shareable}\n`);
        else console.log(`shareable=${shareable}`);
    });
}

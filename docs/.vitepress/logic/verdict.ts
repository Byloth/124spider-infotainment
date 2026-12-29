/**
 * What a computed hash means for the person holding the file.
 *
 * "Not in the list" covers two opposite cases: a file this site has never seen, about which it can say nothing, and a
 * file with the exact name of one it knows and different contents, which must not be flashed. Telling them apart is the
 * whole job.
 *
 * The strict verdict is kept for firmware. Authors update their tweak packages, and the hash of a GitHub download
 * changes with every commit, so a different hash there means a different version. Calling a good download corrupt sends
 * people back to a worse source.
 */

import { ARTIFACTS } from "../data/files";
import type { Artifact } from "../data/files";
import type { Market } from "../data/types";

export type Verdict =
    { kind: "match", artifact: Artifact } |
    { kind: "wrong-market", artifact: Artifact, yours: Market } |
    { kind: "corrupt", artifact: Artifact } |
    { kind: "other-version", artifact: Artifact } |
    { kind: "unknown" };

/** `file (1).up` is what a browser calls the second download of `file.up`. */
export const originalName = (name: string): string => name.replace(/ ?\(\d+\)(?=\.[^.]+$)/, "").toLowerCase();

export const verdictFor = (file: { name: string, sha256: string }, yours: Market | null): Verdict =>
{
    const same = ARTIFACTS.find((a) => a.sha256 === file.sha256.toLowerCase());
    if (same !== undefined)
    {
        const wrong = same.kind === "firmware" && yours !== null && same.market !== undefined && same.market !== yours;

        return wrong ? { kind: "wrong-market", artifact: same, yours: yours } : { kind: "match", artifact: same };
    }

    const named = ARTIFACTS.find((a) => a.filename.toLowerCase() === originalName(file.name));
    if (named === undefined) { return { kind: "unknown" }; }

    return { kind: named.kind === "firmware" ? "corrupt" : "other-version", artifact: named };
};

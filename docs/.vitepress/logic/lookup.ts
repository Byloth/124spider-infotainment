/**
 * Which row of the matrix speaks for a given build.
 *
 * The rows are written for people: "56.00.521 / 56.00.530", "59.00.441 – 59.00.449". Searching those labels for the
 * string a car shows does not work, because a car shows `59.00.502A` and a label says `59.00.502`. So each row states
 * the builds it covers as numbers, and everything on the site that needs a row asks here.
 */

import { FIRMWARE } from "../data/firmware";
import type { FirmwareVersion } from "../data/firmware";

import { versionOrdinal } from "./version";

/** The row covering this build, whatever its revision letter. `undefined` when no source mentions the build. */
export const firmwareFor = (version: string): FirmwareVersion | undefined =>
{
    const n = versionOrdinal(version);

    return FIRMWARE.find((f) => f.covers.some(([from, to]) =>
        n >= versionOrdinal(from) && n <= versionOrdinal(to ?? from)));
};

/** The documented rows just below and just above a build that has none, so the reader can see where it falls. */
export const neighbours = (version: string): { below?: FirmwareVersion, above?: FirmwareVersion } =>
{
    const n = versionOrdinal(version);
    if (Number.isNaN(n)) { return {}; }

    const bounds = FIRMWARE.flatMap((f) => f.covers.map(([from, to]) => ({
        row: f,
        from: versionOrdinal(from),
        to: versionOrdinal(to ?? from)
    }))).sort((a, b) => a.from - b.from);

    return {
        below: bounds.filter((b) => b.to < n).at(-1)?.row,
        above: bounds.find((b) => b.from > n)?.row
    };
};

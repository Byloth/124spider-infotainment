/**
 * Parsing the version string a car shows on its About screen.
 *
 * `HOME → SETTINGS → SYSTEM → ABOUT → VERSION INFORMATION` produces something like `70.00.100A EU N`,
 * and that string decides which route through the upgrade applies. See `research/FIRMWARE-MATRIX.md` §0.
 *
 * The parser is deliberately strict about the market. Guessing wrong there would point a reader at
 * firmware for another region, and region-mismatched firmware is treated as brick risk everywhere in the
 * sources — so an unrecognised market yields `undefined` rather than a best guess.
 */

import type { Market } from "../data/types";

export interface ParsedVersion
{
    /** The three-part number, without the revision letter: `70.00.100`. */
    version: string;
    /** `A`, `B`, `C` — sequential revisions of the same version. Absent on some builds. */
    revision?: string;
    market?: Market;
    /** `N` = NNG / iGO (everywhere except Japan), `M` = Matsukone (Japan only). */
    navProtocol?: "N" | "M";
    /** Which half of a release it is, when what was pasted is a firmware filename. */
    file?: "failsafe" | "reinstall" | "update";
    /** Exactly what the reader typed, kept for display. */
    raw: string;
}

/** What the car displays, mapped to what every document and file name calls it. */
const MARKETS: Record<string, Market> = {
    "NA": "NA",
    "EU": "EU",
    "4A": "ADR",
    "ADR": "ADR",
    "JP": "JP"
};

/** The inverse: ADR is written `4A` on screen. */
const MARKET_LABELS: Record<Market, string> = {
    NA: "NA",
    EU: "EU",
    ADR: "4A",
    JP: "JP"
};

const PATTERN = /^(\d{2}\.\d{2}\.\d{3})([A-Z])?(?: ([A-Z0-9]{2,3}))?(?: ([NM]))?$/;

/** `cmu150_EU_70.00.100A_reinstall.up`, with whatever a browser added after a second download. */
const FILENAME =
    /^CMU\d+ ([A-Z0-9]{2,3}) (\d{2}\.\d{2}\.\d{3})([A-Z])? (FAILSAFE|REINSTALL|UPDATE)(?: ?\(\d+\))?(?:\.UP)?$/;

export const parseVersion = (input: string): ParsedVersion | undefined =>
{
    const raw = input.trim();
    // Owners write the string they see with whatever they have at hand: `56.00.521-EU`, `59.00.502A, NA N`.
    const normalised = raw.replace(/[\s,_-]+/g, " ").toUpperCase();

    const file = FILENAME.exec(normalised);
    if (file)
    {
        const [, region, version, revision, half] = file;
        if (!(region in MARKETS)) { return undefined; }

        return {
            version: version,
            revision: revision,
            market: MARKETS[region],
            file: half.toLowerCase() as ParsedVersion["file"],
            raw: raw
        };
    }

    const match = PATTERN.exec(normalised);
    if (!match) { return undefined; }

    const [, version, revision, market, navProtocol] = match;

    // An unrecognised market is a refusal, not a guess: the market decides which firmware is safe.
    if (market !== undefined && !(market in MARKETS)) { return undefined; }

    return {
        version: version,
        revision: revision,
        market: market === undefined ? undefined : MARKETS[market],
        navProtocol: navProtocol as "N" | "M" | undefined,
        raw: raw
    };
};

/** Render a parsed version the way the car itself would — ADR as `4A`. */
export const formatVersion = (parsed: ParsedVersion): string =>
{
    const parts = [`${parsed.version}${parsed.revision ?? ""}`];

    if (parsed.market !== undefined) { parts.push(MARKET_LABELS[parsed.market]); }
    if (parsed.navProtocol !== undefined) { parts.push(parsed.navProtocol); }

    return parts.join(" ");
};

/**
 * Sort key for a version string, so ranges can be compared numerically.
 *
 * Some entries in the data carry a wildcard — `55.00.7xx` covers a family rather than one build. Those
 * resolve to the bottom of their range, which is the conservative reading: it places them below the next
 * threshold rather than above it.
 *
 * `NaN` for anything unrecognised, on purpose: every comparison against `NaN` is false, so a version we
 * cannot place never satisfies a threshold test by accident.
 */
export const versionOrdinal = (version: string): number =>
{
    const match = (/^(\d{2})\.(\d{2})\.([\dx]{3})/i).exec(version);
    if (!match) { return Number.NaN; }

    const patch = Number(match[3].replace(/x/gi, "0"));

    return (Number(match[1]) * 1_000_000) + (Number(match[2]) * 10_000) + patch;
};

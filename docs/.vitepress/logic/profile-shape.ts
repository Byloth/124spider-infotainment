/**
 * What a reader can tell the site about their car, and how it is read back from storage.
 *
 * Kept apart from `profile.ts` so that the decisions built on it can be tested without Vue or a browser.
 */

import type { Market } from "../data/types";

import type { Id7State } from "./route";

export interface Profile
{
    market: Market | null;
    /** The 3-inch display cannot be upgraded at all, so this is a hard gate on eligibility. */
    display: "7-inch" | "3-inch" | null;
    /** Exactly as the reader typed it; parsed on demand rather than stored parsed. */
    version: string | null;
    id7: Id7State;
    hubFitted: boolean | null;
}

export const emptyProfile = (): Profile => ({
    market: null,
    display: null,
    version: null,
    id7: "unknown",
    hubFitted: null
});

const oneOf = <T extends string>(allowed: readonly T[], value: unknown): T | null =>
    (allowed as readonly unknown[]).includes(value) ? value as T : null;

/**
 * Whatever is in storage, as a profile. A field of the wrong type, or with a value this version of the site does not
 * know, is dropped, never guessed: a profile that half-works would send someone down a route they did not choose.
 */
export const readProfile = (raw: string): Profile =>
{
    let data: unknown;
    try { data = JSON.parse(raw); }
    catch { return emptyProfile(); }

    if (typeof data !== "object" || data === null || Array.isArray(data)) { return emptyProfile(); }

    const { market, display, version, id7, hubFitted } = data as Record<string, unknown>;

    return {
        market: oneOf(["NA", "EU", "ADR", "JP"], market),
        display: oneOf(["7-inch", "3-inch"], display),
        version: typeof version === "string" ? version : null,
        id7: oneOf(["yes", "no", "unknown"], id7) ?? "unknown",
        hubFitted: typeof hubFitted === "boolean" ? hubFitted : null
    };
};

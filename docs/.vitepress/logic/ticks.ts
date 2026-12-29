/**
 * What a checklist remembers: which items are ticked, and when that last changed.
 */

export interface Ticks
{
    done: string[];
    at: number | null;
}

/** Storage as a set of ticks. The first version of the site stored a bare list of items, with no date. */
export const readTicks = (raw: string): Ticks =>
{
    let data: unknown;
    try { data = JSON.parse(raw); }
    catch { return { done: [], at: null }; }

    const { done, at } = (Array.isArray(data) ? { done: data } : data ?? {}) as { done?: unknown, at?: unknown };

    return {
        done: Array.isArray(done) ? done.filter((i) => typeof i === "string") : [],
        at: typeof at === "number" ? at : null
    };
};

const HALF_A_DAY = 12 * 60 * 60_000;

/** In words, how old ticks are that were left from an earlier attempt. `undefined` while they are recent. */
export const staleSince = ({ at }: Ticks, now: number): string | undefined =>
{
    if (at === null) { return "an earlier visit"; }
    if (now - at < HALF_A_DAY) { return undefined; }

    return new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
};

/**
 * The pedal timer, as a question about the clock rather than a count of ticks.
 *
 * In accessory mode the car switches itself off 25 minutes after the last pedal press, and a unit that loses
 * power during a flash can be dead. The site's advice is a press every 20 minutes.
 *
 * Counting `setInterval` callbacks gets this wrong in exactly the situation it is for: a phone that locks
 * suspends the page, the count stops, and the reader comes back to "19:59" with the car about to switch off. So
 * the only thing remembered is the moment the next press is due. Everything shown is worked out from that and the
 * current time, and is right however long the page was asleep.
 */

/** When to press. The sources say 15 to 25 minutes; the site uses 20. */
export const PRESS_EVERY_MS = 20 * 60_000;

/** When the car cuts the power, counted from the last press. */
export const CAR_CUTS_AT_MS = 25 * 60_000;

/** A due time this long past belongs to a flash that is over: not something to raise an alarm about. */
const FORGET_AFTER_MS = 60 * 60_000;

export type PedalStatus =
    | { phase: "idle" } |
    { phase: "counting", remaining: number } |
    { phase: "overdue", late: number } |
    { phase: "power-may-be-cut", late: number };

export const nextPress = (now: number): number => now + PRESS_EVERY_MS;

export const pedalStatus = (due: number | null, now: number): PedalStatus =>
{
    if (due === null || !Number.isFinite(due)) { return { phase: "idle" }; }

    // A due time further ahead than one interval cannot come from a press: the clock was changed, or the stored
    // value is damaged. Showing it would promise time that is not there.
    if (due - now > PRESS_EVERY_MS) { return { phase: "idle" }; }
    if (now - due > FORGET_AFTER_MS) { return { phase: "idle" }; }
    if (now < due) { return { phase: "counting", remaining: due - now }; }

    const late = now - due;

    return { phase: late >= CAR_CUTS_AT_MS - PRESS_EVERY_MS ? "power-may-be-cut" : "overdue", late: late };
};

/** `m:ss`. Rounded up while counting down, so that 0:00 is never shown before the press is due. */
export const formatSpan = (ms: number, round: "up" | "down" = "down"): string =>
{
    const seconds = round === "up" ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);

    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

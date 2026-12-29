/**
 * The pedal timer after the page has been asleep, which is when it matters.
 */

import { describe, expect, it } from "vitest";

import { formatSpan, nextPress, pedalStatus } from "../docs/.vitepress/logic/pedal-timer";

const MINUTE = 60_000;
const PRESSED = 1_700_000_000_000;
const due = nextPress(PRESSED);
const after = (minutes: number) => pedalStatus(due, PRESSED + (minutes * MINUTE));

describe("pedalStatus", () =>
{
    it("counts down from twenty minutes", () =>
    {
        expect(after(0)).toEqual({ phase: "counting", remaining: 20 * MINUTE });
        expect(after(5)).toEqual({ phase: "counting", remaining: 15 * MINUTE });
    });

    it("is right after a sleep, however long", () =>
    {
        // The old timer counted ticks: after 18 minutes with the phone locked it still showed 19:59.
        expect(after(18)).toEqual({ phase: "counting", remaining: 2 * MINUTE });
        expect(after(21)).toEqual({ phase: "overdue", late: MINUTE });
        expect(after(26)).toEqual({ phase: "power-may-be-cut", late: 6 * MINUTE });
    });

    it("changes exactly when the press is due, and when the car switches off", () =>
    {
        expect(after(20)).toEqual({ phase: "overdue", late: 0 });
        expect(after(25).phase).toBe("power-may-be-cut");
    });

    it("starts a full interval from a late press, not from the time it was due", () =>
    {
        const late = PRESSED + (23 * MINUTE);

        expect(pedalStatus(nextPress(late), late)).toEqual({ phase: "counting", remaining: 20 * MINUTE });
    });

    it("forgets a flash that ended long ago, and refuses a time that cannot be right", () =>
    {
        expect(after(20 + 61).phase).toBe("idle");
        expect(pedalStatus(null, PRESSED).phase).toBe("idle");
        expect(pedalStatus(Number.NaN, PRESSED).phase).toBe("idle");
        expect(pedalStatus(PRESSED + (40 * MINUTE), PRESSED).phase).toBe("idle");
    });
});

describe("formatSpan", () =>
{
    it("never shows 0:00 before the press is due", () =>
    {
        expect(formatSpan(20 * MINUTE, "up")).toBe("20:00");
        expect(formatSpan(400, "up")).toBe("0:01");
        expect(formatSpan(61_000)).toBe("1:01");
    });
});

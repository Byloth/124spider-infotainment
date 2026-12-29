/**
 * What a checklist remembers from one visit to the next.
 */

import { describe, expect, it } from "vitest";

import { readTicks, staleSince } from "../docs/.vitepress/logic/ticks";

const HOUR = 60 * 60_000;
const NOW = Date.UTC(2026, 5, 15, 12);

describe("readTicks", () =>
{
    it("reads both the dated form and the bare list the site used to store", () =>
    {
        expect(readTicks("{\"done\":[\"a\"],\"at\":5}")).toEqual({ done: ["a"], at: 5 });
        expect(readTicks("[\"a\",\"b\"]")).toEqual({ done: ["a", "b"], at: null });
    });

    it("survives anything else", () =>
    {
        for (const raw of ["", "{", "null", "3", "{\"done\":7}"])
        {
            expect(readTicks(raw), raw).toEqual({ done: [], at: null });
        }
        expect(readTicks("[1,\"a\",null]").done).toEqual(["a"]);
    });
});

describe("staleSince", () =>
{
    it("leaves ticks from the same session alone, and names the day of older ones", () =>
    {
        expect(staleSince({ done: ["a"], at: NOW - HOUR }, NOW)).toBeUndefined();
        expect(staleSince({ done: ["a"], at: NOW - (48 * HOUR) }, NOW)).toContain("2026");
        expect(staleSince({ done: ["a"], at: null }, NOW)).toBeDefined();
    });
});

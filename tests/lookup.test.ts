/**
 * Finding the matrix row for a build, the way a car or a page writes it.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { FIRMWARE } from "../docs/.vitepress/data/firmware";
import { firmwareFor, neighbours } from "../docs/.vitepress/logic/lookup";
import { versionOrdinal } from "../docs/.vitepress/logic/version";

describe("firmwareFor", () =>
{
    it("finds every build a label names, with and without its revision letter", () =>
    {
        // "70.00.130 / 137 / 150A" shortens the later ones, so each part borrows what it leaves out from the first.
        const named = FIRMWARE.flatMap((f) =>
        {
            const prefix = f.label.slice(0, 6);

            return f.label.split(/[/–]/).map((p) => p.trim())
                .map((p) => ({ row: f.id, build: (/^\d{3}/).test(p) ? prefix + p : p }));
        }).filter(({ build }) => !build.includes("x"));

        expect(named.length).toBeGreaterThan(FIRMWARE.length);
        for (const { row, build } of named)
        {
            const bare = build.slice(0, 9);

            expect(firmwareFor(bare)?.id, bare).toBe(row);
            expect(firmwareFor(`${bare}A`)?.id, `${bare}A`).toBe(row);
        }
    });

    it("finds builds inside a range that no label spells out", () =>
    {
        expect(firmwareFor("59.00.443")?.id).toBe(firmwareFor("59.00.441")?.id);
        expect(firmwareFor("55.00.760")?.label).toBe("55.00.7xx");
    });

    it("gives each build one row", () =>
    {
        const claimed = FIRMWARE.flatMap((f) => f.covers.map(([from, to]) =>
            [versionOrdinal(from), versionOrdinal(to ?? from)] as const));
        const overlaps = claimed.filter(([from, to], i) =>
            claimed.some(([otherFrom, otherTo], j) => i < j && otherFrom <= to && otherTo >= from));

        expect(claimed.flat().some(Number.isNaN)).toBe(false);
        expect(overlaps).toEqual([]);
    });

    it("does not guess about a build nobody documents, but says where it falls", () =>
    {
        expect(firmwareFor("99.00.999")).toBeUndefined();
        expect(firmwareFor("70.00.341")).toBeUndefined();
        expect(neighbours("70.00.341").below?.label).toBe("70.00.335C");
        expect(neighbours("70.00.341").above?.label).toBe("70.00.352B");
        expect(neighbours("99.00.999").above).toBeUndefined();
    });
});

describe("the versions the pages mention", () =>
{
    // Not builds of the matrix: a threshold, and a number quoted from Mazda's own document.
    const NOT_ROWS = ["74.00.200", "31.00.100"];

    it("all resolve, or the wizard would have nothing to say to a reader who types one", () =>
    {
        const docs = join(dirname(fileURLToPath(import.meta.url)), "../docs");
        const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
            .filter((e) => !e.name.startsWith("."))
            .flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])
            .filter((f) => f.endsWith(".md"));
        const text = walk(docs).map((f) => readFileSync(f, "utf8"))
            .join(" ");
        const mentioned = new Set(text.match(/\b\d\d\.\d\d\.\d{3}(?!\d)/g));

        expect(mentioned.size).toBeGreaterThan(10);
        expect([...mentioned].filter((v) => firmwareFor(v) === undefined).sort()).toEqual([...NOT_ROWS].sort());
    });
});

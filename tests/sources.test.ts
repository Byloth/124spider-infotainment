/**
 * `sourceById()` — the id resolver.
 *
 * Worth testing because it is the one piece of real logic in the data layer. The registry keeps ONE primary entry
 * per URL. When several research themes found the same page independently they each gave it their own id, and those
 * live in an `alias` field. Citations in the older documents use whichever id their author had.
 */

import { describe, expect, it } from "vitest";

import { aliasesOf, SOURCES, sourceById } from "../docs/.vitepress/data/sources";

describe("sourceById", () =>
{
    it("resolves a canonical id", () =>
    {
        expect(sourceById("A-01")?.id).toBe("A-01");
    });

    it("does not take `A-3` for `A-03`", () =>
    {
        // In the research documents `[A-3]` meant section 3 of a report. Padded, it became a citation of a real and
        // unrelated thread, and nothing could notice.
        expect(sourceById("A-03")).toBeDefined();
        expect(sourceById("A-3")).toBeUndefined();
    });

    it("resolves an alias to its canonical entry", () =>
    {
        const withAlias = SOURCES.find((s) => s.alias !== undefined && (/\b[A-F][0-9]?-[0-9]+[a-z]?\b/).test(s.alias));
        expect(withAlias).toBeDefined();

        const alias = withAlias!.alias!.match(/\b[A-F][0-9]?-[0-9]+[a-z]?\b/)![0];

        expect(sourceById(alias)?.id).toBe(withAlias!.id);
    });

    it("returns undefined for an id nobody registered", () =>
    {
        expect(sourceById("Z-99")).toBeUndefined();
    });

    it("does not confuse ids that differ only in their number", () =>
    {
        expect(sourceById("A-01")?.id).not.toBe(sourceById("A-02")?.id);
    });

    it("every registered id resolves to itself", () =>
    {
        const broken = SOURCES.filter((s) => sourceById(s.id)?.id !== s.id).map((s) => s.id);

        expect(broken).toEqual([]);
    });

    it("keeps a split suffix apart from its siblings", () =>
    {
        expect(sourceById("F-54a")?.url).toMatch(/issues\/47$/);
        expect(sourceById("F-54b")?.url).toMatch(/issues\/135$/);
    });

    it("no longer resolves the bare id of a split source", () =>
    {
        // A leftover alias naming the old id would silently send `[F-54]` to whichever entry carries it.
        const bases = [...new Set(SOURCES.map((s) => s.id).filter((id) => (/[a-z]$/).test(id))
            .map((id) => id.slice(0, -1)))];

        expect(bases.length).toBeGreaterThan(0);
        expect(bases.filter((id) => sourceById(id) !== undefined)).toEqual([]);
    });

    it("gives every id one row to land on", () =>
    {
        const anchors = SOURCES.flatMap((s) => [s.id, ...aliasesOf(s)]);
        const twice = anchors.filter((id, i) => anchors.indexOf(id) !== i);

        expect(twice).toEqual([]);
    });
});

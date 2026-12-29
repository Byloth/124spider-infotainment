import { describe, expect, it } from "vitest";

import { searchText } from "../docs/.vitepress/build/search-text";
import { FAILURES } from "../docs/.vitepress/data/failures";
import { ARTIFACTS } from "../docs/.vitepress/data/files";
import { PARTS } from "../docs/.vitepress/data/parts";

describe("searchText", () =>
{
    it("holds every symptom, on its own anchor", () =>
    {
        const text = searchText("recovery/index.md");

        for (const f of FAILURES) { expect(text).toContain(`### ${f.symptom} {#${f.id}}`); }
    });

    it("holds every part number, also as shops write it", () =>
    {
        const text = searchText("hardware/part-numbers.md");

        for (const p of PARTS) { expect(text).toContain(p.partNumber); }
        expect(text).toContain("TK78669U0C");
        expect(text).toContain("00008FZ34");
    });

    it("holds every file", () =>
    {
        const text = searchText("reference/inventory.md");

        for (const a of ARTIFACTS) { expect(text).toContain(a.filename); }
    });

    it("adds nothing to a page without data", () =>
    {
        expect(searchText("guide/index.md")).toBe("");
    });
});

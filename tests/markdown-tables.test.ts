/**
 * Markdown tables on a phone: every cell must carry the name of its column, or the cards say nothing.
 */

import { createMarkdownRenderer } from "vitepress";
import { describe, expect, it } from "vitest";

import { stackTables } from "../docs/.vitepress/build/markdown-tables";

const render = async (source: string): Promise<string> =>
{
    const md = await createMarkdownRenderer(".", { config: stackTables });

    return md.render(source);
};

describe("stackTables", () =>
{
    it("labels every cell but the first with its header, without the markup", async () =>
    {
        const html = await render("| A | **B** | `C` |\n| - | - | - |\n| 1 | 2 | 3 |\n| 4 | 5 | 6 |");

        expect(html).toContain("class=\"stack\"");
        expect(html.match(/data-label="B"/g)).toHaveLength(2);
        expect(html.match(/data-label="C"/g)).toHaveLength(2);
        expect(html).not.toContain("data-label=\"A\"");
        expect(html.match(/role="row"/g)).toHaveLength(3);
    });

    it("leaves tables of two columns alone", async () =>
    {
        expect(await render("| A | B |\n| - | - |\n| 1 | 2 |")).not.toContain("stack");
    });
});

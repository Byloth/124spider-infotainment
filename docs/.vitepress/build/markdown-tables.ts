/**
 * A markdown-it rule that lets a table become a list of cards on a phone.
 *
 * CSS can show the name of a column in front of a cell only if the cell carries it, and Markdown gives no way to write
 * that. This copies each header into the cells below it. It also adds the ARIA roles, because a table whose rows are
 * laid out as blocks stops being a table to a screen reader.
 *
 * Tables of two columns are left alone: they fit.
 */

import type { MarkdownRenderer } from "vitepress";

interface Token
{
    type: string;
    content: string;
    children: { type: string, content: string }[] | null;
    attrSet(name: string, value: string): void;
}

const textOf = (inline: Token | undefined): string => (inline?.children ?? [])
    .filter((c) => c.type === "text" || c.type === "code_inline")
    .map((c) => c.content)
    .join("")
    .trim();

const ROLES = new Map([
    ["table_open", "table"],
    ["tr_open", "row"],
    ["th_open", "columnheader"],
    ["td_open", "cell"]
]);

const labelTables = (tokens: Token[]): void =>
{
    tokens.forEach((open, start) =>
    {
        if (open.type !== "table_open") { return; }

        const table = tokens.slice(start, tokens.findIndex((t, i) => i > start && t.type === "table_close"));
        const headers = table.flatMap((t, i) => (t.type === "th_open" ? [textOf(table[i + 1])] : []));
        if (headers.length < 3) { return; }

        open.attrSet("class", "stack");

        let column = 0;
        for (const token of table)
        {
            const role = ROLES.get(token.type);
            if (role !== undefined) { token.attrSet("role", role); }
            if (token.type === "tr_open") { column = 0; }
            if (token.type !== "td_open") { continue; }

            // The first cell is the title of the card and needs no label.
            if (column > 0 && headers[column] !== "") { token.attrSet("data-label", headers[column]); }
            column += 1;
        }
    });
};

export const stackTables = (md: MarkdownRenderer): void =>
{
    md.core.ruler.push("stack-tables", (state) => labelTables(state.tokens));

    // VitePress prints a fixed opening tag, which drops the class and the role set above. Its `tabindex` is worth
    // keeping: it lets the keyboard scroll a table that is wider than the page.
    md.renderer.rules["table_open"] = (tokens, index, _options, _env, self) =>
        `<table tabindex="0"${self.renderAttrs(tokens[index])}>\n`;
};

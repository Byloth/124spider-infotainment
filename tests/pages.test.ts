/**
 * The pages themselves: what their markdown promises, checked against the other pages.
 *
 * VitePress already fails the build on a link to a page that does not exist. What it cannot know is that a page
 * exists but has nothing on it yet, which is worse when a warning box sends someone there.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { sourceById } from "../docs/.vitepress/data/sources";

const DOCS = join(dirname(fileURLToPath(import.meta.url)), "../docs");

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
{
    if (e.isDirectory()) { return e.name.startsWith(".") || e.name === "dev" ? [] : walk(join(dir, e.name)); }

    return e.name.endsWith(".md") ? [join(dir, e.name)] : [];
});

/** Every page as `{ route, text, status }`, with the route written the way a link writes it. */
const PAGES = walk(DOCS).map((file) =>
{
    const text = readFileSync(file, "utf8");

    return {
        route: `/${relative(DOCS, file).replace(/index\.md$/, "")
            .replace(/\.md$/, "")}`,
        status: (/^status: (\w+)$/m).exec(text.split("\n---")[0])?.[1],
        text: text
    };
});

const linksIn = (text: string): string[] => [...text.matchAll(/\]\((\/[^)#]*)(?:#[^)]*)?\)/g)].map((m) => m[1]);

describe("unfinished pages", () =>
{
    const unfinished = PAGES.filter((p) => p.status !== undefined);

    it("are never where a danger box sends the reader", () =>
    {
        const stubs = new Set(PAGES.filter((p) => p.status === "stub").map((p) => p.route));
        const traps = PAGES.flatMap((p) => [...p.text.matchAll(/^::: danger[\s\S]*?^:::$/gm)]
            .flatMap(([box]) => linksIn(box))
            .filter((link) => stubs.has(link))
            .map((link) => `${p.route} → ${link}`));

        expect(traps).toEqual([]);
    });

    it("are all named on the home page, and nothing finished is", () =>
    {
        const home = PAGES.find((p) => p.route === "/")!.text;
        const list = (/## What is still being written([\s\S]*?)(?=\n## |$)/).exec(home)?.[1] ?? "";

        expect(linksIn(list).sort()).toEqual(unfinished.map((p) => p.route).sort());
    });
});

describe("citations on the pages", () =>
{
    it("all name a registered source", () =>
    {
        const cited = PAGES.flatMap((p) => [...p.text.matchAll(/<SourceCite ids="([^"]*)"/g)]
            .flatMap(([, ids]) => ids.split(",").map((id) => ({ page: p.route, id: id.trim() }))));

        expect(cited.length).toBeGreaterThan(100);
        expect(cited.filter(({ id }) => sourceById(id) === undefined)).toEqual([]);
    });
});

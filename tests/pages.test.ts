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

    it("do not exist", () =>
    {
        // Every page is written. One that goes back to being unfinished says so in its frontmatter, and this is where
        // to decide whether the site may be published like that.
        expect(unfinished.map((p) => p.route)).toEqual([]);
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

describe("the licence", () =>
{
    it("is the same in the footer, in the package and in the repository", () =>
    {
        // For months the footer said MIT and every other file said Apache.
        const root = join(import.meta.dirname, "..");
        const footer = readFileSync(join(root, "docs/.vitepress/config.mts"), "utf8");
        const { license } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { license: string };

        expect(license).toBe("(Apache-2.0 AND CC-BY-SA-4.0)");
        expect(footer).toContain("Content under CC BY-SA 4.0 · code under Apache 2.0");
        expect(readFileSync(join(root, "LICENSE"), "utf8")).toContain("Apache License");
        expect(readFileSync(join(root, "LICENSE-CONTENT"), "utf8")).toContain("Attribution-ShareAlike 4.0");
    });
});

describe("descriptions", () =>
{
    // A forum shows this sentence under a pasted link, and a search engine under the title.
    const described = PAGES.filter((p) => p.route !== "/").map((p) => ({
        page: p.route,
        description: (/^description: "?(.+?)"?$/m).exec(p.text)?.[1] ?? ""
    }));

    it("say what each page holds, in one sentence of a length that is shown whole", () =>
    {
        expect(described.filter((d) => d.description.length < 60 || d.description.length > 160)).toEqual([]);
    });

    it("are all different", () =>
    {
        expect(new Set(described.map((d) => d.description)).size).toBe(described.length);
    });
});

describe("the card for the car", () =>
{
    const page = (route: string): string => PAGES.find((p) => p.route === route)!.text;

    it("covers every step of the flash page", () =>
    {
        const [sheet] = page("/procedure/card").split("## Single-file flash");
        const ranges = [...sheet.matchAll(/^\| (\d+)(?:–(\d+))? \|/gm)]
            .map(([, from, to]) => [Number(from), Number(to ?? from)]);
        const steps = [...page("/procedure/flash").matchAll(/^(\d+)\. /gm)].map(([, n]) => Number(n));

        // Consecutive, with no step left out, up to the last one on the page.
        expect(ranges.map(([from]) => from)).toEqual([1, ...ranges.slice(0, -1).map(([, to]) => to + 1)]);
        expect(ranges.at(-1)![1]).toBe(Math.max(...steps));
    });

    it("gives the console command exactly as the full page does", () =>
    {
        const command = (/^\s*cp -r .+$/m).exec(page("/procedure/serial"))![0].trim();

        expect(page("/procedure/card")).toContain(command);
    });
});

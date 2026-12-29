#!/usr/bin/env node
/**
 * Every internal link of the built site must land: on a page that exists and, if it names one, on an anchor that
 * exists.
 *
 * VitePress fails the build on a link to a missing page, but says nothing about a missing `#anchor`, and neither check
 * covers the links written by components or the results of the search. Here an anchor can be the way from "the update
 * has stopped" to what to do about it, so a link that opens the right page at the top is not good enough.
 *
 * Runs on `docs/.vitepress/dist`, after the build.
 */

/* eslint-disable no-console -- this is a CLI reporter; printing is its entire job. */

import { globSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = join(import.meta.dirname, "../docs/.vitepress/dist");
const BASE = "/124spider-infotainment/";

const decode = (text) => text
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const routeOf = (path) => path.replace(/\.html$/, "").replace(/(^|\/)index$/, "")
    .replace(/\/$/, "");

const pages = new Map(globSync("**/*.html", { cwd: DIST }).map((file) =>
{
    const html = readFileSync(join(DIST, file), "utf8");
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => decode(id)));

    return [routeOf(relative(DIST, join(DIST, file))), { html, ids }];
}));

const problems = new Set();
let checked = 0;

for (const [route, { html }] of pages)
{
    for (const [, raw] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g))
    {
        const href = decode(raw);
        if (!href.startsWith("#") && !href.startsWith(BASE)) { continue; }

        const [path, anchor] = href.startsWith("#") ? [route, href.slice(1)] : href.slice(BASE.length).split("#");
        const target = pages.get(routeOf(path));
        checked += 1;

        if (target === undefined) { problems.add(`/${route}: ${href} leads to no page`); }
        else if (anchor && !target.ids.has(decodeURIComponent(anchor)))
        {
            problems.add(`/${route}: ${href} leads to no anchor`);
        }
    }
}

// A search result opens on an entry too, and its address comes from the data, not from the page.
for (const file of globSync("assets/chunks/@localSearchIndexroot.*.js", { cwd: DIST }))
{
    for (const [, href] of readFileSync(join(DIST, file), "utf8").matchAll(/"(\/124spider-infotainment\/[^"\\]*)"/g))
    {
        const [path, anchor] = href.slice(BASE.length).split("#");
        checked += 1;

        if (!anchor || pages.get(routeOf(path))?.ids.has(decodeURIComponent(anchor)) !== true)
        {
            problems.add(`search: ${href} leads nowhere`);
        }
    }
}

if (pages.size === 0)
{
    console.error("Nothing to check: build the site first.");
    process.exit(1);
}

for (const problem of problems) { console.error(`  ✗ ${problem}`); }
console.log(`${pages.size} pages, ${checked} internal links, ${problems.size} broken`);
process.exit(problems.size > 0 ? 1 : 0);

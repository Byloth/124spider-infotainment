#!/usr/bin/env node
/**
 * The public record of the private archive.
 *
 * `research/archive/` holds other people's pages, manuals and guides, so it lives in a private repository of
 * its own, cloned into that folder and ignored by this one. What stays public is this manifest: which files
 * exist, their SHA-256, where each came from and which sources cite it. A citation can then be checked by
 * anyone who finds the same page, and a lost or altered copy is noticed.
 *
 *   node tools/archive-manifest.mjs           write research/ARCHIVE-MANIFEST.tsv from the local archive
 *   node tools/archive-manifest.mjs --check   compare the local archive with it (passes if there is none)
 */

/* eslint-disable no-console -- a command-line reporter: printing is its job. */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "research/archive");
const MANIFEST = join(ROOT, "research/ARCHIVE-MANIFEST.tsv");

// The archive repository's own files, which are not copies of anything.
const OWN_FILES = ["README.md", ".gitattributes", "disarm.py"];
const COLUMNS = ["path", "bytes", "sha256", "sources", "url", "captured"];

const walk = (dir) => readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.name !== ".git")
    .flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

// The registry document shortens its addresses; the data module holds them in full.
const urls = new Map([...readFileSync(join(ROOT, "docs/.vitepress/data/sources.ts"), "utf8")
    .matchAll(/id: "([^"]+)",\s+title: "(?:[^"\\]|\\.)*",\s+url: "([^"]+)"/g)]
    .map(([, id, url]) => [id, url]));

/** Every archive pattern the registry gives, as `{ id, url, test }`. */
const registry = () => readFileSync(join(ROOT, "research/SOURCES.md"), "utf8")
    .split("\n")
    .map((line) => ({ line: line, id: (/^\| ([A-F]\d?-\d+[a-z]?) \|/).exec(line)?.[1] }))
    .filter((row) => row.id !== undefined)
    .flatMap(({ line, id }) =>
    {
        const url = urls.get(id) ?? "";

        return [...line.matchAll(/`([^`]+)`/g)]
            .map(([, pattern]) => pattern)
            .filter((pattern) => (/[./…]/).test(pattern) && !pattern.startsWith("http"))
            .map((pattern) => ({ id: id, url: url, test: toRegExp(pattern) }));
    });

// The registry abbreviates: `x-p1..9,11,18.*`, `x-p1/p2.html`, `x.pdf/.txt`, `ameridan/some-title-…`, `folder/`.
const toRegExp = (pattern) => new RegExp(`^${pattern
    .replace(/^research\/archive\//, "")
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/p\d+\\\.\\\.[\d,]+/g, "p\\d+")
    .replace(/p\d+(?:\/p\d+)+/g, "p\\d+")
    .replace(/(\w+)\/\\\.(\w+)$/, "(?:$1|$2)")
    .replace(/[*…]/g, "[^/]*")
    .replace(/\/$/, "/.*")}$`);

// Forum threads end in ".<id>", so every page of one thread shares a key whatever its slug says.
const threadKey = (url) =>
{
    const m = (/^https?:\/\/(?:www\.)?([^/]+)\/.*?\.(\d{4,})(?:\/|$)/).exec(url);

    return m ? `${m[1]} ${m[2]}` : url.replace(/^https?:\/\/(?:www\.)?/, "").replace(/\/$/, "");
};

const describePage = (file) =>
{
    // A `.md` next to a page is the text extracted from it, so it comes from the same address.
    const html = file.replace(/\.(?:md|txt)$/, ".html");
    if (!(/\.html?$/).test(html) || !existsSync(html)) { return { url: "", captured: "" }; }

    const text = readFileSync(html, "utf8");
    const url = (/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)/).exec(text)?.[1] ??
        (/property=["']og:url["'][^>]*content=["']([^"']+)/).exec(text)?.[1] ?? "";
    const stamp = (/web\.archive\.org\/web\/(\d{8})/).exec(text)?.[1];

    return {
        url: url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+[a-z_]*\//, "").replace(/&amp;/g, "&"),
        captured: stamp ? `wayback ${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6)}` : ""
    };
};

const describe = () =>
{
    const rows = registry();

    return walk(ARCHIVE).filter((file) => !OWN_FILES.includes(relative(ARCHIVE, file)))
        .sort()
        .map((file) =>
        {
            const path = relative(ARCHIVE, file);
            const bytes = readFileSync(file);
            const page = describePage(file);
            const cited = rows.filter((r) => r.test.test(path) ||
                (page.url !== "" && r.url !== "" && threadKey(r.url) === threadKey(page.url)));

            return {
                path: path,
                bytes: bytes.length,
                sha256: createHash("sha256").update(bytes)
                    .digest("hex"),
                sources: [...new Set(cited.map((r) => r.id))].join(","),
                url: page.url || (cited.find((r) => r.url !== "")?.url ?? ""),
                captured: page.captured
            };
        });
};

const parse = () => readFileSync(MANIFEST, "utf8").trim()
    .split("\n")
    .filter((l) => !l.startsWith("#"))
    .slice(1)
    .map((l) => Object.fromEntries(l.split("\t").map((v, i) => [COLUMNS[i], v])));

if (!existsSync(ARCHIVE))
{
    console.log("no local archive: nothing to compare (see research/SOURCES.md)");
    process.exit(0);
}

const found = describe();

if (process.argv.includes("--check"))
{
    const listed = new Map(parse().map((r) => [r.path, r.sha256]));
    const present = new Map(found.map((r) => [r.path, r.sha256]));
    const problems = [
        ...[...listed.keys()].filter((p) => !present.has(p)).map((p) => `missing: ${p}`),
        ...[...present.keys()].filter((p) => !listed.has(p)).map((p) => `not in the manifest: ${p}`),
        ...[...present].filter(([p, h]) => listed.has(p) && listed.get(p) !== h).map(([p]) => `changed: ${p}`)
    ];

    problems.forEach((p) => console.error(`  ✗ ${p}`));
    console.log(problems.length === 0 ? `${present.size} files match the manifest` : `${problems.length} problems`);

    process.exit(problems.length === 0 ? 0 : 1);
}

writeFileSync(MANIFEST, [
    "# Files in the private archive (research/archive/). Written by tools/archive-manifest.mjs; do not edit.",
    COLUMNS.join("\t"),
    ...found.map((r) => COLUMNS.map((c) => r[c]).join("\t"))

].join("\n") + "\n");
console.log(`${found.length} files, ${found.filter((r) => r.sources === "").length} without a source id, ` +
    `${found.filter((r) => r.url === "").length} without an address`);

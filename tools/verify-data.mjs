#!/usr/bin/env node
/**
 * Integrity checks for the data modules under `docs/.vitepress/data/`.
 *
 *   bun run verify:data
 *
 * These are the checks that make the data trustworthy rather than merely present:
 *
 *   1. Every SHA256 in `files.ts` matches `downloads/CHECKSUMS.sha256`, in both directions.
 *      A mistyped hash would tell a reader their download is sound when it is not.
 *   2. Every source id cited across `research/*.md` resolves to an entry in `sources.ts`.
 *   3. Every MD5 on the site is one that somebody published, and the copies held here match it.
 *   4. The firmware table has the rows of the research document.
 *   5. With `--files`, the files in `downloads/` still have the recorded hashes.
 *
 * It reads the TypeScript as text on purpose — no build step, no imports, so it runs anywhere and
 * cannot be fooled by a module that fails to load.
 */

/* eslint-disable no-console -- this is a CLI reporter; printing is its entire job. */

import { createHash } from "node:crypto";
import { createReadStream, existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "docs/.vitepress/data");

let failures = 0;
const fail = (msg) =>
{
    console.error(`  ✗ ${msg}`);
    failures += 1;
};
const pass = (msg) => console.log(`  ✓ ${msg}`);

// -- 1. hashes -----------------------------------------------------------------------------------

console.log("\nfiles.ts against downloads/CHECKSUMS.sha256");

const filesTs = readFileSync(join(DATA, "files.ts"), "utf8");
const declared = new Map();
for (const m of filesTs.matchAll(/path: "([^"]+)",[\s\S]*?sha256: "([0-9a-f]{64})"/g))
{
    declared.set(m[1], m[2]);
}

const checksumsPath = join(ROOT, "downloads/CHECKSUMS.sha256");
if (!existsSync(checksumsPath))
{
    fail("downloads/CHECKSUMS.sha256 not found — cannot verify hashes");
}
else
{
    const recorded = new Map();
    for (const line of readFileSync(checksumsPath, "utf8").split("\n"))
    {
        const [sha, path] = line.split("  ");
        if (sha && path) { recorded.set(path.trim(), sha.trim()); }
    }

    for (const [path, sha] of declared)
    {
        if (!recorded.has(path)) { fail(`declared in files.ts but absent from CHECKSUMS: ${path}`); }
        else if (recorded.get(path) !== sha) { fail(`SHA256 mismatch for ${path}`); }
    }
    for (const path of recorded.keys())
    {
        if (!declared.has(path)) { fail(`present in CHECKSUMS but missing from files.ts: ${path}`); }
    }

    if (!failures) { pass(`${declared.size} artifacts, every hash matching in both directions`); }
}

// -- 2. citation coverage ------------------------------------------------------------------------

console.log("\nsource ids cited in research/ against sources.ts");

const sourcesFile = join(DATA, "sources.ts");
if (!existsSync(sourcesFile))
{
    console.log("  – sources.ts not written yet, skipping");
}
else
{
    const sourcesTs = readFileSync(sourcesFile, "utf8");

    // The registry keeps one entry per page, with the other reports' ids for it in `alias`. Both must resolve. Ids are
    // compared as written: `[A-3]` is a section of a report, not source `A-03`.
    const known = new Set();
    for (const m of sourcesTs.matchAll(/id: "([A-F][0-9]?-[0-9]+[a-z]?)"/g)) { known.add(m[1]); }
    for (const m of sourcesTs.matchAll(/alias: "([^"]*)"/g))
    {
        for (const a of m[1].matchAll(/\b([A-F][0-9]?-[0-9]+[a-z]?)\b/g)) { known.add(a[1]); }
    }

    const cited = new Set();
    const walk = (dir) =>
    {
        for (const entry of readdirSync(dir, { withFileTypes: true }))
        {
            const full = join(dir, entry.name);
            if (entry.isDirectory())
            {
                // `archive/` is third-party copy; `raw/` reports keep their own local id space.
                if (entry.name !== "archive" && entry.name !== "raw") { walk(full); }
            }
            else if (entry.name.endsWith(".md"))
            {
                // Every id in the bracket, not only the first: `[F-19 row 1, F-22]`.
                for (const [bracket] of readFileSync(full, "utf8").matchAll(/\[[A-F]\d?-\d[^\]\n]*\]/g))
                {
                    for (const [id] of bracket.matchAll(/\b[A-F]\d?-\d+[a-z]?\b/g)) { cited.add(id); }
                }
            }
        }
    };
    walk(join(ROOT, "research"));

    const orphans = [...cited].filter((id) => !known.has(id)).sort();
    if (orphans.length)
    {
        const shown = orphans.slice(0, 12).join(", ");
        const more = orphans.length > 12 ? " …" : "";

        fail(`${orphans.length} cited ids missing from sources.ts: ${shown}${more}`);
    }
    else
    {
        const entries = [...sourcesTs.matchAll(/^ {8}id: "/gm)].length;
        pass(`${cited.size} distinct cited ids, all resolving ` +
            `(${entries} sources, ${known.size - entries} more ids for them)`);
    }
}

// -- 3. published MD5s ---------------------------------------------------------------------------

console.log("\nfiles.ts and the pages against downloads/MD5SUMS.community");

const community = new Map(readFileSync(join(ROOT, "downloads/MD5SUMS.community"), "utf8").split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map((line) => line.split("  "))
    .map(([md5, name]) => [name, md5]));

const heldMd5 = new Map([...filesTs.matchAll(/filename: "([^"]+)",[\s\S]*?md5: "([0-9a-f]{32})"/g)]
    .map((m) => [m[1], m[2]]));
const pageMd5 = ["firmware/obtaining.md", "procedure/prepare.md"]
    .flatMap((page) => readFileSync(join(ROOT, "docs", page), "utf8").match(/`[0-9A-Fa-f]{32}`/g) ?? [])
    .map((md5) => md5.slice(1, -1).toLowerCase());

const differing = [...community].filter(([name, md5]) => heldMd5.has(name) && heldMd5.get(name) !== md5);
const unknown = pageMd5.filter((md5) => ![...community.values()].includes(md5));

for (const [name] of differing) { fail(`${name}: the copy held does not have the published MD5`); }
for (const md5 of unknown) { fail(`a page shows an MD5 nobody published: ${md5}`); }
if (differing.length === 0 && unknown.length === 0)
{
    pass(`${community.size} published MD5s: every copy held matches, and so does every value on the pages`);
}

// -- 4. row counts -------------------------------------------------------------------------------

console.log("\nrow counts against the research documents");

const rowsOf = (file, start, end) =>
{
    const text = readFileSync(join(ROOT, file), "utf8");
    const from = text.indexOf(start);

    return text.slice(from, text.indexOf(end, from)).split("\n")
        .filter((line) => (/^\| /).test(line) && !(/^\| (?:Version|#) \|/).test(line)).length;
};
const entriesOf = (file) => [...readFileSync(join(DATA, file), "utf8").matchAll(/^ {8}id: "/gm)].length;

const firmwareRows = rowsOf("research/FIRMWARE-MATRIX.md", "| Version | Region(s)", "\n\n");
if (entriesOf("firmware.ts") !== firmwareRows)
{
    fail(`firmware.ts has ${entriesOf("firmware.ts")} versions, FIRMWARE-MATRIX.md has ${firmwareRows} rows`);
}
else { pass(`firmware.ts: ${firmwareRows} rows, as in FIRMWARE-MATRIX.md`); }

// Not an error: a page does not break because a link was last visited in August. But somebody should know.
const checks = [...readFileSync(join(DATA, "links.ts"), "utf8").matchAll(/"(20\d\d-\d\d-\d\d)"/g)]
    .map((m) => m[1])
    .sort();
const days = Math.floor((Date.now() - Date.parse(checks[0])) / 86_400_000);
console.log(`\nexternal links: the oldest check is from ${checks[0]}, ${days} days ago (bun run check:links)`);

// -- 5. the files themselves, only on request: reading 11 GB is not something to do on every commit ----

if (process.argv.includes("--files"))
{
    console.log("\nthe files in downloads/, hashed again");

    for (const [path, expected] of declared)
    {
        const file = join(ROOT, "downloads", path);
        if (!existsSync(file))
        {
            console.log(`  – ${path} is not on this machine`);
            continue;
        }

        const hash = createHash("sha256");
        for await (const chunk of createReadStream(file)) { hash.update(chunk); }

        if (hash.digest("hex") === expected) { pass(path); }
        else { fail(`${path} no longer has the recorded SHA-256`); }
    }
}

console.log(failures ? `\n${failures} problem(s)\n` : "\nall checks passed\n");
process.exit(failures ? 1 : 0);

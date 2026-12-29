#!/usr/bin/env bun
/**
 * Visits the external addresses the site relies on, and prints what is different from last time.
 *
 *   bun run check:links             # compare with the snapshot
 *   bun run check:links --update    # and record the new state
 *
 * It covers the link register, Mazda's own firmware files and every source called alive. For each it compares
 * the status **and the title of the page**: a domain that somebody else has taken over still answers 200, and
 * that is exactly how the serial guide's address went unnoticed for years. Reading the difference is a person's
 * job, and so is changing `links.ts` or `sources.ts` afterwards.
 *
 * One request at a time to each host, with a pause. Nothing that a page contains is run or kept, except its title.
 */

/* eslint-disable no-console -- this is a CLI reporter; printing is its entire job. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { ARTIFACTS } from "../docs/.vitepress/data/files";
import { LINKS } from "../docs/.vitepress/data/links";
import { SOURCES } from "../docs/.vitepress/data/sources";

const SNAPSHOT = join(import.meta.dirname, "../research/LINK-SNAPSHOT.tsv");
const MAZDA = "https://s3.amazonaws.com/tsd.mazdausa.com/MAZDA_CONNECT";
const PAUSE = 400;
const TIMEOUT = 15_000;

const urls = new Set([
    ...LINKS.map((l) => l.url),
    ...ARTIFACTS.filter((a) => (/^cmu150_NA_/).test(a.filename)).map((a) => `${MAZDA}/${a.filename}`),
    ...SOURCES.filter((s) => s.status === "alive" && s.url !== undefined).map((s) => s.url)
]);

const tidy = (text) => text.replace(/\s+/g, " ").trim()
    .slice(0, 120);

/** Only the beginning: the title is there, and one of these files is 950 MB. */
const beginningOf = async (response) =>
{
    const decoder = new TextDecoder();
    let text = "";
    for await (const chunk of response.body ?? [])
    {
        text += decoder.decode(chunk, { stream: true });
        if (text.length > 200_000 || (/<\/title>/i).test(text)) { break; }
    }

    return text;
};

const visit = async (url) =>
{
    const isPage = !(/\.(?:up|pdf|zip|exe|jpe?g|png)$/i).test(new URL(url).pathname);
    try
    {
        const response = await fetch(url, {
            method: isPage ? "GET" : "HEAD",
            signal: AbortSignal.timeout(TIMEOUT),
            headers: { "user-agent": "Mozilla/5.0 (compatible; link check)" }
        });
        const title = isPage ? (/<title[^>]*>([^<]*)/i).exec(await beginningOf(response))?.[1] ?? "" : "";

        return { title: tidy(title), state: String(response.status) };
    }
    catch (error)
    {
        return { state: error.name === "TimeoutError" ? "timeout" : "no answer", title: "" };
    }
};

const before = new Map(existsSync(SNAPSHOT) ?
    readFileSync(SNAPSHOT, "utf8").split("\n")
        .filter((line) => line.startsWith("http"))
        .map((line) => line.split("\t"))
        .map(([url, state, title = ""]) => [url, { state, title }]) :
    []);

const now = new Map();
const byHost = Object.values(Object.groupBy(urls, (url) => new URL(url).host));

await Promise.all(byHost.map(async (list) =>
{
    for (const url of list)
    {
        now.set(url, await visit(url));
        await new Promise((resolve) => { setTimeout(resolve, PAUSE); });
    }
}));

let changed = 0;
for (const url of urls)
{
    const old = before.get(url);
    const { state, title } = now.get(url);
    if (old?.state === state && old.title === title) { continue; }

    changed += 1;
    console.log(url);
    console.log(`    was  ${old === undefined ? "(never checked)" : `${old.state}  ${old.title}`}`);
    console.log(`    now  ${state}  ${title}`);
}

console.log(`\n${urls.size} addresses, ${changed} different from the last time`);

if (process.argv.includes("--update"))
{
    const today = new Date().toISOString()
        .slice(0, 10);
    const rows = [...urls].sort().map((url) => [url, now.get(url).state, now.get(url).title].join("\t"));

    writeFileSync(SNAPSHOT, [`# Checked ${today} with \`bun run check:links --update\``, ...rows, ""].join("\n"));
    console.log("Recorded in research/LINK-SNAPSHOT.tsv");
}

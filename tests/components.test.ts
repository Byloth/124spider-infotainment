/**
 * The components whose server-rendered output is a page's no-JS baseline.
 *
 * Both are pure functions of the data with no state and no lifecycle, so they are testable the same way
 * the diagrams are: render to a string through `@vue/server-renderer` and assert on the relationship
 * between the data and the markup. Nothing here restates a datum.
 *
 * `LinkTable` gets the harder test, because it carries a safety guarantee: a hijacked destination must
 * never reach the reader as a clickable link. That guarantee lives in `LinkStatus`, and the point of the
 * test is that composing it into a table cannot quietly lose it.
 */

import { renderToString } from "@vue/server-renderer";
import { createSSRApp, h } from "vue";
import type { Component } from "vue";
import { describe, expect, it } from "vitest";

import DowngradeMatrix from "../docs/.vitepress/theme/components/DowngradeMatrix.vue";
import FirmwareMatrix from "../docs/.vitepress/theme/components/FirmwareMatrix.vue";
import FlashTimer from "../docs/.vitepress/theme/components/FlashTimer.vue";
import HashTable from "../docs/.vitepress/theme/components/HashTable.vue";
import HashVerifier from "../docs/.vitepress/theme/components/HashVerifier.vue";
import LinkTable from "../docs/.vitepress/theme/components/LinkTable.vue";
import PartFinder from "../docs/.vitepress/theme/components/PartFinder.vue";
import RouteBranch from "../docs/.vitepress/theme/components/RouteBranch.vue";
import RouteWizard from "../docs/.vitepress/theme/components/RouteWizard.vue";
import SourceCite from "../docs/.vitepress/theme/components/SourceCite.vue";
import SourceTable from "../docs/.vitepress/theme/components/SourceTable.vue";
import SymptomTree from "../docs/.vitepress/theme/components/SymptomTree.vue";
import VersionDecoder from "../docs/.vitepress/theme/components/VersionDecoder.vue";

import { FAILURES } from "../docs/.vitepress/data/failures";
import { ARTIFACTS, statusOf } from "../docs/.vitepress/data/files";
import { DOWNGRADE_PATHS, FIRMWARE } from "../docs/.vitepress/data/firmware";

import { isHostile, LINKS } from "../docs/.vitepress/data/links";
import { PARTS } from "../docs/.vitepress/data/parts";
import { SOURCES } from "../docs/.vitepress/data/sources";

const escape = (text: string): string => text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const render = (component: Component, props?: Record<string, unknown>): Promise<string> =>
    renderToString(createSSRApp({ render: () => h(component, props) }));

describe("SourceCite", () =>
{
    it("renders one link per id", async () =>
    {
        const html = await render(SourceCite, { ids: "A-01,B-01" });

        expect(html.match(/<a /g) ?? []).toHaveLength(2);
        expect(html).toContain("A-01");
        expect(html).toContain("B-01");
    });

    it("resolves a canonical id to its registered title", async () =>
    {
        const source = SOURCES[0];
        const html = await render(SourceCite, { ids: source.id });

        expect(html).toContain(source.title.slice(0, 20));
        expect(html).not.toContain("Unregistered");
    });

    it("resolves an unpadded id, as the older research documents write them", async () =>
    {
        // `sourceById` pads `A-3` to `A-03`. Citations copied out of `research/raw/` rely on this.
        const padded = SOURCES.find((s) => (/^[A-Z]+-0\d$/).exec(s.id));
        expect(padded, "no single-digit source id to test with").toBeDefined();

        const html = await render(SourceCite, { ids: padded!.id.replace("-0", "-") });

        expect(html).not.toContain("Unregistered");
    });

    it("resolves an alias", async () =>
    {
        // Several research themes found the same page independently and each gave it an id; both must
        // resolve or the older documents' citations break.
        const aliased = SOURCES.find((s) => s.alias !== undefined);
        expect(aliased, "no aliased source to test with").toBeDefined();

        const alias = (/([A-Z]\d?-\d+)/).exec(aliased!.alias!)?.[1];
        expect(alias, "alias column held no parseable id").toBeDefined();

        const html = await render(SourceCite, { ids: alias! });

        expect(html).not.toContain("Unregistered");
    });

    it("marks an id that resolves to nothing instead of dropping it", async () =>
    {
        // A silently missing citation is indistinguishable from a claim nobody sourced.
        const html = await render(SourceCite, { ids: "ZZ-99" });

        expect(html).toContain("ZZ-99");
        expect(html).toContain("Unregistered");
        expect(html).toContain("unknown");
    });

    it("ignores stray whitespace and empty entries", async () =>
    {
        const html = await render(SourceCite, { ids: " A-01 , , B-01 " });

        expect(html.match(/<a /g) ?? []).toHaveLength(2);
    });
});

describe("LinkTable", () =>
{
    it("renders one row per registered link", async () =>
    {
        const html = await render(LinkTable);

        expect(html.match(/<tr[ >]/g) ?? []).toHaveLength(LINKS.length + 1); // + the header row
    });

    it("never emits an href for anything on a hostile host", async () =>
    {
        const html = await render(LinkTable);
        const hostile = LINKS.filter((l) => l.status === "hijacked" || isHostile(l.url));

        expect(hostile.length, "no hostile link to test with").toBeGreaterThan(0);

        for (const link of hostile)
        {
            // The URL must still be *shown* — a reader needs to recognise it in an old guide — but it
            // must not be reachable in one click from this site. That includes the merely-404 pages on
            // the same domain: whoever controls it decides what they return tomorrow.
            expect(html, link.url).toContain(link.label);
            expect(html, link.url).not.toContain(`href="${link.url}"`);
        }
    });

    it("catches a dead page on a hijacked domain, not just the hijacked page itself", async () =>
    {
        // The bug this exists to prevent: `mazdatweaks.com/id7/` is a 404, so its own status is `dead`
        // and an earlier version of `LinkStatus` happily linked it.
        const collateral = LINKS.filter((l) => l.status !== "hijacked" && isHostile(l.url));

        expect(collateral.length, "no same-host non-hijacked link to test with").toBeGreaterThan(0);

        const html = await render(LinkTable);
        for (const link of collateral) { expect(html, link.url).not.toContain(`href="${link.url}"`); }
    });

    it("keeps every other link clickable", async () =>
    {
        const html = await render(LinkTable);

        for (const link of LINKS.filter((l) => !isHostile(l.url) && l.status !== "hijacked"))
        {
            expect(html, link.url).toContain(`href="${link.url}"`);
        }
    });

    it("never offers a replacement that is itself on a hostile host", async () =>
    {
        // A replacement is where we send the reader instead. Sending them somewhere worse would be a
        // data error nothing else would catch.
        for (const link of LINKS)
        {
            if (link.replacement !== undefined)
            {
                expect(isHostile(link.replacement), link.url).toBe(false);
            }
        }
    });

    it("orders the table worst-first", async () =>
    {
        const html = await render(LinkTable);
        const positions = LINKS.filter((l) => l.status === "hijacked")
            .map((l) => html.indexOf(l.label));
        const alive = LINKS.filter((l) => l.status === "alive").map((l) => html.indexOf(l.label));

        // What can actually hurt someone is never below what cannot.
        expect(Math.max(...positions)).toBeLessThan(Math.min(...alive));
    });

    it("shows only the problems when asked", async () =>
    {
        const html = await render(LinkTable, { filter: "problems" });
        const problems = LINKS.filter((l) => l.status !== "alive");

        expect(html.match(/<tr[ >]/g) ?? []).toHaveLength(problems.length + 1);
    });

    it("carries the last-checked date for every row", async () =>
    {
        const html = await render(LinkTable);

        for (const link of LINKS) { expect(html, link.url).toContain(link.lastChecked); }
    });
});

describe("SourceTable", () =>
{
    it("never emits an href for a source on a hostile host", async () =>
    {
        // The registry holds several `mazdatweaks.com` pages. `LinkTable` refused them from the start;
        // this table did not, and linked them for as long as it existed.
        const hostile = SOURCES.filter((s) => s.url !== undefined && isHostile(s.url));

        expect(hostile.length, "no hostile source to test with").toBeGreaterThan(0);

        const html = await render(SourceTable);
        for (const source of hostile)
        {
            expect(html, source.id).toContain(source.title.replaceAll("\"", "&quot;"));
            expect(html, source.id).not.toContain(`href="${source.url}"`);
        }
    });

    it("keeps every other source clickable", async () =>
    {
        const html = await render(SourceTable);

        for (const source of SOURCES.filter((s) => s.url !== undefined && !isHostile(s.url)))
        {
            expect(html, source.id).toContain(`href="${source.url!.replaceAll("&", "&amp;")}"`);
        }
    });

    it("links a document's mirrors too", async () =>
    {
        const html = await render(SourceTable);
        const mirrors = SOURCES.flatMap((s) => s.mirrors ?? []);

        expect(mirrors.length).toBeGreaterThan(0);
        for (const url of mirrors) { expect(html, url).toContain(`href="${url}"`); }
    });
});

describe("PartFinder", () =>
{
    // Server-rendered with no profile, this table is the no-JS baseline for /hardware/part-numbers, so
    // everything the data holds has to reach the markup: a kit's contents carry part numbers that appear
    // nowhere else, and a price without its note can read as a genuine-part price when it is not.
    it("renders every market's parts, with each kit's contents and each price's note", async () =>
    {
        const html = await render(PartFinder);

        const missing = PARTS.flatMap((p) => [
            p.partNumber,
            ...(p.contents ?? []),
            ...(p.prices ?? []).flatMap((price) => [price.amount, price.asOf, price.note ?? ""])
        ]).filter((text) => text !== "" && !html.includes(escape(text)));

        expect(missing).toEqual([]);
    });
});

describe("SymptomTree", () =>
{
    // Server-rendered with no filter, this is the whole catalogue on /recovery/ for a reader without
    // JavaScript — and that reader may be sitting in a car with a dead screen. Every entry, every
    // citation and every anchor the page links to has to be in the markup.
    it("renders every failure, with its causes, fixes and caveat", async () =>
    {
        const html = await render(SymptomTree);

        const missing = FAILURES.flatMap((f) => [f.symptom, ...f.causes, ...f.fixes, f.caveat ?? ""])
            .filter((text) => text !== "" && !html.includes(escape(text)));

        expect(missing).toEqual([]);
    });

    it("cites every source of every failure", async () =>
    {
        const html = await render(SymptomTree);

        for (const id of new Set(FAILURES.flatMap((f) => f.sourceIds))) { expect(html, id).toContain(`>${id}</a>`); }
        expect(html).not.toContain("Unregistered");
    });

    it("anchors every failure and every phase group", async () =>
    {
        const html = await render(SymptomTree);
        const phases = new Set(FAILURES.map((f) => f.phase));

        for (const f of FAILURES) { expect(html, f.id).toContain(`id="${f.id}"`); }
        for (const phase of phases) { expect(html, phase).toContain(`id="phase-${phase}"`); }
    });
});

describe("DowngradeMatrix", () =>
{
    // The complete table on /recovery/downgrade, with or without JavaScript. Every row says what a reader
    // can or cannot do to their unit, so every row has to show where that comes from.
    it("renders every path with its caveat and a citation", async () =>
    {
        const html = await render(DowngradeMatrix);

        const missing = DOWNGRADE_PATHS.flatMap((d) => [d.from, d.to, d.method, d.caveat ?? ""])
            .filter((text) => text !== "" && !html.includes(escape(text)));

        expect(missing).toEqual([]);
        expect(html.match(/class="cite"/g) ?? []).toHaveLength(DOWNGRADE_PATHS.length);
        expect(html).not.toContain("Unregistered");
    });
});

describe("without JavaScript", () =>
{
    // `renderToString` is exactly that reader's page: nothing has mounted, nothing is stored, nothing can be clicked.
    // The rule is that they still see everything, and are not offered controls that cannot work.

    it("the matrix shows every version, with every way in and every note", async () =>
    {
        const html = await render(FirmwareMatrix);

        for (const f of FIRMWARE)
        {
            expect(html, f.id).toContain(escape(f.label));
            for (const { note } of [f.carplay, f.usbTweaksOutOfTheBox, f.id7v1Survives, ...f.otherRoutes])
            {
                if (note !== undefined) { expect(html, f.id).toContain(escape(note)); }
            }
        }
    });

    it("the hash list shows every hash and says what each status means", async () =>
    {
        const html = await render(HashTable);

        for (const a of ARTIFACTS)
        {
            expect(html, a.filename).toContain(a.sha256);
            expect(html, a.filename).toContain(escape(statusOf(a).meaning));
        }
    });

    it("a route block is whole and unmarked", async () =>
    {
        const html = await renderToString(createSSRApp({
            render: () => h(RouteBranch, { routes: ["mp3-only"] }, { default: () => "THE STEPS" })
        }));

        expect(html).toContain("THE STEPS");
        expect(html).not.toMatch(/your route|class="route-branch other/);
    });

    it("the wizard, the timer and the hash check say what to do instead", async () =>
    {
        expect(await render(RouteWizard)).toContain("read the full route table");
        expect(await render(FlashTimer)).toContain("Set a 20-minute alarm");
        expect(await render(HashVerifier)).toContain("certutil");
    });

    it("no control is offered that cannot work", async () =>
    {
        const components = { FirmwareMatrix,
            FlashTimer,
            HashTable,
            HashVerifier,
            PartFinder,
            RouteWizard,
            SourceTable,
            SymptomTree,
            VersionDecoder };

        for (const [name, component] of Object.entries(components))
        {
            const html = await render(component as Component);
            const live = html.match(/<(?:button|select|input)\b(?![^>]*\bdisabled)[^>]*>/g);

            expect(live ?? [], name).toEqual([]);
        }
    });
});

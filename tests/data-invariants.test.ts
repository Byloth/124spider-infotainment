/**
 * Invariants over the data modules.
 *
 * These deliberately assert *properties*, never values. A test saying
 * `FIRMWARE.find(f => f.id === "70.00.100A").communityTarget === true` would verify nothing — it just
 * restates the datum somewhere else, so every corrected fact would then need correcting twice. This
 * project exists because the facts change; duplicating them into tests makes the expensive thing more
 * expensive.
 *
 * What these catch instead is structural damage: a duplicated id, a source reference that stopped
 * resolving, a malformed hash — and, most importantly, a link that went dead without anyone writing the
 * warning that goes with it.
 *
 * Note the division of labour with `tools/verify-data.mjs`: that script checks the modules against files
 * *outside* the module system (`downloads/CHECKSUMS.sha256`, the research documents). These tests check
 * the modules against *each other*. Neither replaces the other.
 */

import { describe, expect, it } from "vitest";

import { FAILURES } from "../docs/.vitepress/data/failures";
import { ARTIFACTS, statusOf } from "../docs/.vitepress/data/files";
import { DOWNGRADE_PATHS, FIRMWARE, POINTS_OF_NO_RETURN } from "../docs/.vitepress/data/firmware";
import { GLOSSARY } from "../docs/.vitepress/data/glossary";
import { isHostile, LINKS } from "../docs/.vitepress/data/links";
import { PARTS } from "../docs/.vitepress/data/parts";
import { SOURCES, sourceById } from "../docs/.vitepress/data/sources";

const duplicates = (values: string[]): string[] =>
{
    const seen = new Set<string>();
    const dupes = new Set<string>();
    for (const v of values)
    {
        if (seen.has(v)) { dupes.add(v); }
        seen.add(v);
    }

    return [...dupes];
};

describe("identifiers", () =>
{
    it.each([
        ["firmware", FIRMWARE.map((f) => f.id)],
        ["sources", SOURCES.map((s) => s.id)],
        ["failures", FAILURES.map((f) => f.id)],
        ["parts", PARTS.map((p) => p.id)],
        ["artifacts", ARTIFACTS.map((a) => a.path)],
        ["links", LINKS.map((l) => l.url)],
        ["glossary", GLOSSARY.map((g) => g.term)]
    ])("%s have no duplicates", (_label, ids) =>
    {
        expect(duplicates(ids as string[])).toEqual([]);
    });
});

describe("sources", () =>
{
    it("every url is one absolute http(s) URL", () =>
    {
        // The registry was parsed from tables that abbreviated URLs ("…slug.38004/", "/2019/02/18/…",
        // "(various)"). Rendered as an href, those resolve against this site and 404. An entry with no
        // single page to point at carries no `url` at all.
        const malformed = SOURCES
            .filter((s) => s.url !== undefined)
            .filter((s) =>
            {
                const url = s.url!;
                if (/[\s…]/.test(url)) { return true; }
                try { return !["http:", "https:"].includes(new URL(url).protocol); }
                catch { return true; }
            })
            .map((s) => `${s.id}: ${s.url}`);

        expect(malformed).toEqual([]);
    });
});

describe("failure instructions", () =>
{
    it("never offers the ROOM fuse next to \"do not switch off\" without saying how it starts", () =>
    {
        // Mazda's recovery begins by switching the ignition off, which is what blacks the unit out when the
        // failsafe is in and the reinstall has not started. An entry that says both contradicts itself in the
        // one minute that matters.
        const contradictory = FAILURES
            .filter((f) =>
            {
                const text = f.fixes.join(" ");

                return (/do not switch/i).test(text) && (/ROOM/).test(text) &&
                    !(/first step is the ignition off/i).test(text);
            })
            .map((f) => f.id);

        expect(contradictory).toEqual([]);
    });

    it("marks every failure that owners could not solve from the seat", () =>
    {
        // By id, not by searching the text: some of these mention neither a programmer nor another unit. A new
        // entry has to be put on one side or the other on purpose.
        const bench = FAILURES.filter((f) => f.bench === true).map((f) => f.id);

        expect(bench.sort()).toEqual([
            "74-downgrade-wall",
            "black-screen-after-failsafe",
            "boot-loop-after-tweaks",
            "cmu-dying-hardware",
            "reboot-loop-after-nor-patch",
            "serial-adapter-burned",
            "system-failure-loop",
            "technician-interrupted-update"
        ]);
        expect(FAILURES.filter((f) => f.severity === "brick" && f.bench !== true)).toEqual([]);
    });
});

describe("file status", () =>
{
    it("follows from the evidence recorded for each file", () =>
    {
        for (const a of ARTIFACTS)
        {
            const firstHand = a.provenance !== "community-bundle";
            const backed = firstHand || (a.publishedHashes ?? 0) >= 2;

            // "Verified" is the one word a reader will act on, so it takes both: a known origin and a clean scan.
            expect(statusOf(a).id === "verified", a.filename).toBe(backed && a.scan === "clean");
        }
    });

    it("never says a second-hand file is as good as one from its author", () =>
    {
        const secondHand = ARTIFACTS.filter((a) => a.provenance === "community-bundle" && (a.publishedHashes ?? 0) < 2);

        expect(secondHand.length).toBeGreaterThan(0);
        expect(secondHand.map((a) => statusOf(a).id).filter((s) => s === "verified" || s === "genuine")).toEqual([]);
    });
});

describe("firmware evidence", () =>
{
    it("does not claim to be sure of something nobody has reported", () =>
    {
        const claims = FIRMWARE.flatMap((f) => [f.carplay, f.usbTweaksOutOfTheBox, f.id7v1Survives, ...f.otherRoutes]
            .map((s) => ({ id: f.id, ...s })));

        expect(claims.filter((c) => (c.available === "unknown") !== (c.confidence === "unknown"))).toEqual([]);
    });

    it("cites a source on every row", () =>
    {
        expect(FIRMWARE.filter((f) => f.sourceIds.length === 0).map((f) => f.id)).toEqual([]);
    });
});

describe("firmware filenames", () =>
{
    it("write the ADR region as ADR, not as the 4A of the car's screen", () =>
    {
        const adr = ARTIFACTS.filter((a) => a.kind === "firmware" && a.market === "ADR" && a.filename.endsWith(".up"));

        expect(adr.length).toBeGreaterThan(0);
        expect(adr.filter((a) => !a.filename.includes("_ADR_"))).toEqual([]);
    });
});

describe("sources and links agree", () =>
{
    it("no source is called alive on a host the link register knows to be gone", () =>
    {
        // `/reference/sources` turns a living source into a link. The two lists were checked at different times, and
        // one of them had a share marked alive inside a share the other had marked dead.
        const gone = new Set(LINKS.filter((l) => l.status === "hijacked").map((l) => new URL(l.url).hostname));
        const dead = LINKS.filter((l) => l.status === "dead").map((l) => l.url.replace(/\/$/, ""));
        const wrong = SOURCES
            .filter((s) => s.url !== undefined && s.status === "alive")
            .filter((s) => gone.has(new URL(s.url!).hostname) || dead.some((d) => s.url!.startsWith(d)))
            .map((s) => s.id);

        expect(wrong).toEqual([]);
    });

    it("a hostile domain takes its subdomains with it", () =>
    {
        expect(isHostile("https://mazdatweaks.com/anything")).toBe(true);
        expect(isHostile("https://www.mazdatweaks.com/")).toBe(true);
        expect(isHostile("http://id7.mazdatweaks.win")).toBe(true);
        expect(isHostile("http://aio.trevelopment.win/mazdatweaks")).toBe(true);
        expect(isHostile("https://notmazdatweaks.com/")).toBe(false);
        expect(isHostile("https://github.com/Trevelopment/mazdatweaks")).toBe(false);
    });
});

describe("source references resolve", () =>
{
    const referenced = [
        ...FIRMWARE.flatMap((f) => f.sourceIds),
        ...ARTIFACTS.flatMap((a) => a.sourceIds),
        ...PARTS.flatMap((p) => p.sourceIds),
        ...FAILURES.flatMap((f) => f.sourceIds),
        ...DOWNGRADE_PATHS.flatMap((d) => d.sourceIds)
    ];

    it("every referenced id exists in the registry", () =>
    {
        const unresolved = [...new Set(referenced)].filter((id) => sourceById(id) === undefined);

        expect(unresolved).toEqual([]);
    });

    it("something is actually being referenced", () =>
    {
        // Guards against the check above passing trivially if the fields were ever emptied.
        expect(referenced.length).toBeGreaterThan(50);
    });
});

describe("links", () =>
{
    it("every link that is not alive carries a warning", () =>
    {
        // The safety invariant: a dead or hijacked link rendered without a warning is exactly the
        // failure this project exists to prevent.
        const silent = LINKS
            .filter((l) => l.status !== "alive")
            .filter((l) => l.warning === undefined || l.warning.trim() === "")
            .map((l) => l.url);

        expect(silent).toEqual([]);
    });

    it("every link records when it was last checked", () =>
    {
        const undated = LINKS.filter((l) => !(/^\d{4}-\d{2}-\d{2}$/).test(l.lastChecked));

        expect(undated.map((l) => l.url)).toEqual([]);
    });

    it("hijacked links offer somewhere else to go", () =>
    {
        const stranded = LINKS
            .filter((l) => l.status === "hijacked" && l.replacement === undefined)
            .map((l) => l.url);

        expect(stranded).toEqual([]);
    });
});

describe("artifacts", () =>
{
    it("hashes are well formed", () =>
    {
        const malformed = ARTIFACTS
            .filter((a) => !(/^[0-9a-f]{64}$/).test(a.sha256) || !(/^[0-9a-f]{32}$/).test(a.md5))
            .map((a) => a.path);

        expect(malformed).toEqual([]);
    });

    it("sizes are positive", () =>
    {
        expect(ARTIFACTS.filter((a) => a.bytes <= 0).map((a) => a.path)).toEqual([]);
    });

    it("anything too large to scan says so rather than claiming to be clean", () =>
    {
        // Files above VirusTotal's analysis cap can never be scanned; claiming otherwise would be a lie
        // to the reader. Roughly 650 MB, so use a conservative threshold.
        const CAP = 650 * 1024 * 1024;
        const lying = ARTIFACTS
            .filter((a) => a.bytes > CAP && a.scan !== "too-large")
            .map((a) => a.path);

        expect(lying).toEqual([]);
    });
});

describe("firmware", () =>
{
    it("every alternative route states its confidence", () =>
    {
        const bare = FIRMWARE
            .filter((f) => f.otherRoutes.some((route) => route.confidence === undefined))
            .map((f) => f.id);

        expect(bare).toEqual([]);
    });

    it("the points of no return are ordered and complete", () =>
    {
        const ordinals = POINTS_OF_NO_RETURN.map((f) => f.pointOfNoReturn);

        expect(ordinals).toEqual([1, 2, 3, 4]);
    });

    it("exactly one version is marked as the community target", () =>
    {
        expect(FIRMWARE.filter((f) => f.communityTarget === true)).toHaveLength(1);
    });

    it("every version explains itself", () =>
    {
        expect(FIRMWARE.filter((f) => f.notes.trim() === "").map((f) => f.id)).toEqual([]);
    });
});

describe("failures", () =>
{
    it("every failure has at least one cause and one fix", () =>
    {
        const incomplete = FAILURES
            .filter((f) => f.causes.length === 0 || f.fixes.length === 0)
            .map((f) => f.id);

        expect(incomplete).toEqual([]);
    });

    it("no symptom is left blank", () =>
    {
        expect(FAILURES.filter((f) => f.symptom.trim() === "").map((f) => f.id)).toEqual([]);
    });
});

describe("parts", () =>
{
    it("every price carries the date it was observed", () =>
    {
        // These are historic figures gathered between 2018 and 2026, not quotes. Rendering one without
        // its date would mislead.
        const undated = PARTS
            .filter((part) => (part.prices ?? []).some((price) => !(/^\d{4}(-\d{2})?$/).test(price.asOf)))
            .map((part) => part.id);

        expect(undated).toEqual([]);
    });
});

describe("glossary", () =>
{
    it("no alias collides with another term", () =>
    {
        const terms = new Set(GLOSSARY.map((g) => g.term.toLowerCase()));
        const clashing = GLOSSARY
            .flatMap((g) => (g.aliases ?? []).map((a) => ({ term: g.term, alias: a })))
            .filter(({ alias }) => terms.has(alias.toLowerCase()))
            .map(({ term, alias }) => `${term} → ${alias}`);

        expect(clashing).toEqual([]);
    });

    it("every term is defined", () =>
    {
        expect(GLOSSARY.filter((g) => g.definition.trim().length < 20).map((g) => g.term)).toEqual([]);
    });
});

describe("rendered text", () =>
{
    // Components interpolate these fields with `{{ }}`, which renders text, not markdown: a `**bold**` or
    // a backticked `code` in the data shows up on the page as literal asterisks and backticks.
    const MARKUP = /\*\*|(^|[\s(])\*[^\s*][^*]*\*|`/;

    const fields: [string, string][] = [
        ...PARTS.flatMap((p) => [
            p.label,
            p.notes ?? "",
            ...(p.contents ?? []),
            ...(p.prices ?? []).flatMap((price) => [price.amount, price.note ?? ""])

        ].map((text) => [`part ${p.id}`, text] as [string, string])),
        ...LINKS.flatMap((l) => [l.label, l.warning ?? ""].map((text) => [`link ${l.url}`, text] as [string, string])),
        ...GLOSSARY.map((g) => [`glossary ${g.term}`, g.definition] as [string, string]),
        ...FAILURES.flatMap((f) => [f.symptom, ...f.causes, ...f.fixes, f.caveat ?? ""]
            .map((text) => [`failure ${f.id}`, text] as [string, string])),
        ...FIRMWARE.flatMap((f) => [f.notes, ...f.otherRoutes.map((r) => r.note ?? "")]
            .map((text) => [`firmware ${f.id}`, text] as [string, string])),
        ...SOURCES.flatMap((s) => [[`source ${s.id}`, s.title], [`source ${s.id}`, s.summary]] as [string, string][]),
        ...ARTIFACTS.map((a) => [`artifact ${a.filename}`, a.notes] as [string, string]),
        ...DOWNGRADE_PATHS.flatMap((d) => [d.from, d.to, d.method, d.caveat ?? ""]
            .map((text) => [`downgrade ${d.from} → ${d.to}`, text] as [string, string]))
    ];

    it("carries no markdown, because it is not rendered as markdown", () =>
    {
        expect(fields.filter(([, text]) => MARKUP.test(text)).map(([where]) => where)).toEqual([]);
    });
});

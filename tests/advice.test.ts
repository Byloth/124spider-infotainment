/**
 * The wizard's answer, over every car it can be asked about.
 *
 * It once listed the 70.00.100A pair to everyone: cars that cannot take it, cars it does nothing for, and cars
 * already on it. A needless flash is the step that kills units, so the rules are checked here for every row ×
 * ID7 state × market.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { COMMUNITY_TARGET, FIRMWARE } from "../docs/.vitepress/data/firmware";
import { adviceFor, routeOf } from "../docs/.vitepress/logic/advice";
import type { Advice } from "../docs/.vitepress/logic/advice";
import { emptyProfile, readProfile } from "../docs/.vitepress/logic/profile-shape";
import type { Profile } from "../docs/.vitepress/logic/profile-shape";
import { ROUTE_LABELS } from "../docs/.vitepress/logic/route";
import type { Id7State } from "../docs/.vitepress/logic/route";
import { versionOrdinal } from "../docs/.vitepress/logic/version";

type RouteAdvice = Extract<Advice, { kind: "route" }>;

const car = (over: Partial<Profile>): Profile =>
    ({ ...emptyProfile(), display: "7-inch", market: "EU", hubFitted: false, version: "56.00.521", ...over });

const CARS = FIRMWARE.flatMap((f) => (["yes", "no", "unknown"] as Id7State[]).flatMap((id7) =>
    (["NA", "EU", "ADR"] as const).map((market) =>
        ({ build: f.covers[0][0], profile: car({ version: f.covers[0][0], id7: id7, market: market }) }))));

const n = versionOrdinal;
const isTarget = (name: string): boolean => name.includes(COMMUNITY_TARGET!.id);

describe("adviceFor, for every car", () =>
{
    const answers = CARS.map(({ build, profile }) =>
        ({ build: build, profile: profile, advice: adviceFor(profile) as RouteAdvice }));

    it("always has an answer with files in it", () =>
    {
        expect(answers.filter(({ advice }) => advice.kind !== "route" || advice.ways.length === 0 ||
            advice.ways.some((w) => w.files.length === 0)).map((a) => a.build)).toEqual([]);
    });

    it("offers the target release above 70.00.335 only as a downgrade, and never from 74.x", () =>
    {
        const late = answers.filter(({ build }) => n(build) >= n("70.00.335"));
        const wrong = late.flatMap(({ build, advice }) => advice.ways
            .filter((w) => w.files.some((f) => isTarget(f.filename)))
            .filter((w) => !(/^Downgrade/).test(w.title) || n(build) >= n("74.00.000"))
            .map((w) => `${build}: ${w.title}`));

        expect(wrong).toEqual([]);
    });

    it("tells a car already on the target to flash nothing", () =>
    {
        for (const { advice } of answers.filter((a) => a.build === "70.00.100"))
        {
            expect(advice.ways.map((w) => w.flash)).toEqual(["none"]);
            expect(advice.ways.flatMap((w) => w.files).some((f) => f.filename.endsWith(".up"))).toBe(false);
            expect(advice.next.link).toBe("/procedure/rebrand");
        }
    });

    it("lists only the reader's own market", () =>
    {
        const foreign = answers.flatMap(({ profile, advice }) => advice.ways.flatMap((w) => w.files)
            .filter((f) => f.filename.startsWith("cmu150_") && !f.filename.startsWith(`cmu150_${profile.market}_`))
            .map((f) => `${profile.market}: ${f.filename}`));

        expect(foreign).toEqual([]);
    });

    it("lists the rebranding tool on every way, and ID7 only where USB can still install it", () =>
    {
        for (const { build, profile, advice } of answers)
        {
            for (const way of advice.ways)
            {
                expect(way.files.map((f) => f.filename), build).toContain("MazdaToFiatV70AIO.zip");
            }

            const installsId7 = advice.ways.some((w) => w.files.some((f) => f.filename === "autorun_copy_to_usb.zip"));
            expect(installsId7, `${build}, ID7 ${profile.id7}`)
                .toBe(n(build) < n("59.00.502") && profile.id7 !== "yes");
        }
    });

    it("says so when it holds no copy of a file", () =>
    {
        const silent = answers.flatMap(({ advice }) => advice.ways.flatMap((w) => w.files))
            .filter((f) => f.sha256 === undefined && !(/no copy/).test(f.note ?? ""));

        expect(silent).toEqual([]);
    });

    it("mentions on 70.00.367 every way in that the matrix lists for it", () =>
    {
        const { ways, warnings } = adviceFor(car({ version: "70.00.367A EU N" })) as RouteAdvice;
        const said = [...ways.map((w) => w.title), ...warnings].join(" ");

        expect(said).toMatch(/mp3 method/);
        expect(said).toMatch(/downgrade to 70\.00\.352 or 335/i);
        expect(said).not.toMatch(/only way in/);
    });
});

describe("adviceFor, when there is no route to give", () =>
{
    it("stops a 3-inch car before anything else", () =>
    {
        expect(adviceFor(car({ display: "3-inch" }))).toEqual({ kind: "ineligible" });
        expect(routeOf(car({ display: "3-inch" }))).toBeUndefined();
    });

    it("stops a Japanese car, whichever way it was told", () =>
    {
        expect(adviceFor(car({ market: "JP" })).kind).toBe("japan");
        expect(adviceFor(car({ market: null, version: "70.00.110 JP M" })).kind).toBe("japan");
    });

    it("refuses to choose between a market and a version that disagree", () =>
    {
        const profile = car({ market: "EU", version: "70.00.100A NA N" });

        expect(adviceFor(profile)).toEqual({ kind: "market-conflict", stated: "EU", inVersion: "NA" });
        expect(routeOf(profile)).toBeUndefined();
    });

    it("says it knows nothing about an undocumented build, with the nearest ones", () =>
    {
        expect(adviceFor(car({ version: "70.00.341 EU N" })))
            .toMatchObject({ kind: "unknown-version", version: "70.00.341", below: { id: "70.00.335C" } });
    });

    it("names what is still missing", () =>
    {
        expect(adviceFor(emptyProfile())).toMatchObject({ kind: "incomplete" });
        expect((adviceFor(car({ hubFitted: null })) as { missing: string[] }).missing).toHaveLength(1);
    });

    it("takes the market from the version when it was not chosen", () =>
    {
        expect(adviceFor(car({ market: null, version: "56.00.521 NA N" })).kind).toBe("route");
    });
});

describe("the summaries to take to the car", () =>
{
    const page = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../docs/guide/route.md"), "utf8");

    it("name every file the wizard lists for the same route", () =>
    {
        for (const [route, version] of Object.entries({
            "id7-from-usb": "56.00.521",
            "serial-or-mp3": "59.00.524",
            "id7v2-serial": "70.00.335",
            "mp3-only": "74.00.324"
        }))
        {
            const label = ROUTE_LABELS[route as keyof typeof ROUTE_LABELS];
            const block = page.split("```").find((b) => b.trim().startsWith(`Route: ${label}`));
            const advice = adviceFor(car({ version: version, market: "NA" })) as RouteAdvice;
            // The block describes the documented way; where that is not the only one, it is the single-file flash.
            const way = advice.ways.find((w) => w.flash === "single-file") ?? advice.ways.at(-1)!;

            expect(block, label).toBeDefined();
            for (const { filename } of way.files)
            {
                // The page writes the market as a placeholder, joins the two halves, and leaves off a branch suffix.
                const generic = filename.replace("cmu150_NA_", "").replace(/_(reinstall|failsafe)\.up$/, "")
                    .replace(/-main\.zip$/, "");

                expect(block, `${label}: ${filename}`).toContain(generic);
            }
        }
    });
});

describe("readProfile", () =>
{
    it("reads back what was saved", () =>
    {
        const saved = car({ market: "ADR", id7: "yes" });

        expect(readProfile(JSON.stringify(saved))).toEqual(saved);
    });

    it("survives anything else, keeping only the fields that make sense", () =>
    {
        for (const raw of ["", "{", "null", "[]", "42", "\"EU\""])
        {
            expect(readProfile(raw), raw).toEqual(emptyProfile());
        }

        const damaged = { version: 123, market: "XX", display: "7-inch", id7: true, hubFitted: "yes" };

        expect(readProfile(JSON.stringify(damaged)))
            .toEqual({ ...emptyProfile(), display: "7-inch" });
    });
});

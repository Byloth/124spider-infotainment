/**
 * What to tell one reader, worked out from what they said about their car.
 *
 * `route.ts` says which of the four procedures applies. This says everything the wizard shows with it: what to flash,
 * which files, which other ways exist and how good the evidence for each is. It is one function so that it can be
 * tested over every firmware row, ID7 state and market: the wizard used to list the same two files to everyone, cars
 * that cannot take them included.
 *
 * `docs/procedure/flash.md`, "What your route changes", is the specification. When the two disagree, one is wrong.
 */

import { ARTIFACTS } from "../data/files";
import { COMMUNITY_TARGET } from "../data/firmware";
import type { FirmwareVersion } from "../data/firmware";
import type { Market, Route } from "../data/types";

import { firmwareFor, neighbours } from "./lookup";
import type { Profile } from "./profile-shape";
import { ROUTE_LABELS, routeFor } from "./route";
import { parseVersion, versionOrdinal } from "./version";

export interface NeededFile
{
    filename: string;
    /** Absent when the project holds no copy of the file, which `note` then says. */
    sha256?: string;
    note?: string;
}

export interface WayForward
{
    title: string;
    /** How well supported it is, in words. */
    evidence?: string;
    flash: "two-file" | "single-file" | "none";
    files: NeededFile[];
}

export type Advice =
    { kind: "incomplete", missing: string[] } |
    { kind: "ineligible" } |
    { kind: "japan" } |
    { kind: "market-conflict", stated: Market, inVersion: Market } |
    { kind: "unknown-version", version: string, below?: FirmwareVersion, above?: FirmwareVersion } |
    {
        kind: "route";
        route: Route;
        title: string;
        /** One entry for most cars. Several where the sources describe several and do not settle on one. */
        ways: WayForward[];
        warnings: string[];
        next: { text: string, link: string };
    };

const V59_502 = versionOrdinal("59.00.502");
const V70_367 = versionOrdinal("70.00.367");
const V74_310 = versionOrdinal("74.00.310");
const TARGET = COMMUNITY_TARGET!;
const V_TARGET = versionOrdinal(TARGET.id);

const NOT_HELD = "This project holds no copy and no SHA-256 of this file.";

/** A tweak package, always one the project holds. */
const tool = (filename: string, note?: string): NeededFile =>
{
    const held = ARTIFACTS.find((a) => a.filename === filename);
    if (held === undefined) { throw new Error(`advice.ts names a package files.ts does not have: ${filename}`); }

    return { filename: filename, sha256: held.sha256, note: note };
};

const REBRAND = (): NeededFile => tool("MazdaToFiatV70AIO.zip", "Step 3: branding, animations and navigation.");
const PAYLOAD = (): NeededFile =>
    tool("mzd-connect-1-root-main.zip", "Step 3: opens the terminal. Needs a USB keyboard.");
const ID7 = (): NeededFile => tool("autorun_copy_to_usb.zip", "Step 1: ID7. Install it before the flash.");
const ID7_V2 = (): NeededFile => tool("ID7_Recovery_XX.zip", "Step 2: ID7 v2. Its XX folder goes on the stick.");

const targetPair = (market: Market): NeededFile[] => (["failsafe", "reinstall"] as const).map((half) =>
{
    const filename = `cmu150_${market}_${TARGET.id}_${half}.up`;
    const held = ARTIFACTS.find((a) => a.filename === filename);

    if (held === undefined) { return { filename: filename, note: NOT_HELD }; }

    return {
        filename: filename,
        sha256: held.sha256,
        note: half === "failsafe" ? "Installed first." : "Installed second."
    };
});

const serialUpdate = (market: Market): NeededFile => ({
    filename: `cmu150_${market}_70.00.352B_update.up`,
    note: `Or cmu150_${market}_70.00.335C_update.up. ${NOT_HELD}`
});

const SERIAL_FLASH = (market: Market): WayForward => ({
    title: "Flash 70.00.352 or 335 with a serial console attached, and paste ID7 v2 before the first restart",
    evidence: "The documented way. It takes the dashboard apart.",
    flash: "single-file",
    files: [serialUpdate(market), ID7_V2(), REBRAND()]
});

const DOWN_THEN_MP3 = (market: Market): WayForward => ({
    title: `Downgrade to ${TARGET.id} by USB, then use the mp3 method there`,
    evidence: "Each half has been done. Nobody reports doing both on one car.",
    flash: "two-file",
    files: [...targetPair(market), PAYLOAD(), REBRAND()]
});

const ID7_AT_TARGET = (market: Market): WayForward => ({
    title: `Downgrade to ${TARGET.id} with a serial console attached, and paste ID7 before the first restart`,
    evidence: "One experienced owner of another Mazda says that it works. One 124 owner planned it, and later " +
        "reported success without describing the steps. It takes the dashboard apart.",
    flash: "two-file",
    files: [...targetPair(market), REBRAND()]
});

const mp3Here = (row: FirmwareVersion): WayForward =>
{
    const entry = row.otherRoutes.find((r) => r.method === "mp3");
    const words = {
        "confirmed": "Confirmed by several owners.",
        "single-report": "One report only.",
        "contradictory": "The sources disagree.",
        // The note already says that there is no report, and which.
        "unknown": entry?.note === undefined ? "No report on this build." : ""

    }[entry?.confidence ?? "unknown"];

    return {
        title: "The mp3 method on the firmware you have. Nothing to flash",
        evidence: [words, entry?.note].filter(Boolean).join(" "),
        flash: "none",
        files: [PAYLOAD(), REBRAND()]
    };
};

const waysFor = (route: Route, row: FirmwareVersion, n: number, market: Market, id7: boolean): WayForward[] =>
{
    if (n === V_TARGET)
    {
        return [{
            title: `Your car is already on ${TARGET.id}. Nothing to flash: go to step 3`,
            flash: "none",
            files: id7 ? [REBRAND()] : [PAYLOAD(), REBRAND()]
        }];
    }

    if (route === "id7-from-usb")
    {
        return [{
            title: `Flash ${TARGET.id}`,
            flash: "two-file",
            files: [...(id7 ? [] : [ID7()]), ...targetPair(market), REBRAND()]
        }];
    }

    if (route === "serial-or-mp3")
    {
        return [{
            title: `Flash ${TARGET.id}`,
            flash: "two-file",
            files: [...targetPair(market), PAYLOAD(), REBRAND()]
        }];
    }

    // From here on the least invasive way comes first. No order of merit: `evidence` says how each one stands.
    if (route === "id7v2-serial" || n === V70_367)
    {
        return [mp3Here(row), DOWN_THEN_MP3(market), SERIAL_FLASH(market), ID7_AT_TARGET(market)];
    }

    return [mp3Here(row)];
};

const warningsFor = (profile: Profile, route: Route, row: FirmwareVersion, n: number): string[] =>
{
    const out: string[] = [];

    if (profile.hubFitted === true)
    {
        out.push("The new hub is already fitted, and the firmware cannot be updated through it. The original hub has " +
            "to go back in before you flash.");
    }
    if (route === "id7v2-serial")
    {
        out.push("Your firmware has already deleted ID7 and the serial passwords. Whatever was installed before is " +
            "not there any more.");
    }
    if (n === V70_367)
    {
        out.push("Serial login is gone on this build. Two things still work: the mp3 method, on a single report, and " +
            "a downgrade to 70.00.352 or 335, or to 70.00.100, during which a serial console can put ID7 back.");
    }
    if (n >= V74_310)
    {
        out.push("There is no USB road back to v70 from this build. The mp3 method is the only way in.");
    }
    if (profile.id7 === "unknown" && route === "serial-or-mp3")
    {
        out.push("You are treated as not having ID7. Assuming it is there when it is not shows up only after the " +
            "flash, with the branding and the navigation already gone.");
    }
    if (n < V_TARGET && row.covers.some(([from]) => from === "59.00.562" || from === "59.00.563"))
    {
        out.push("⚠️ The first flash from Fiat 59.00.562 or 563 rests on very few reports. Read the eligibility page " +
            "before you start.");
    }
    if (n >= V59_502 && row.id7v1Survives.confidence === "unknown" && route !== "id7v2-serial" && route !== "mp3-only")
    {
        out.push("⚠️ No source says how tweaks behave on this build. The route is the one for its neighbours.");
    }

    return out;
};

const titleFor = (route: Route, n: number, id7: boolean): string =>
{
    if (n === V_TARGET) { return id7 ? "ID7 is there: rebrand from USB" : "Rebrand with the mp3 method (or serial)"; }
    if (route === "id7-from-usb" && id7) { return "ID7 is already there: flash, then rebrand from USB"; }

    return ROUTE_LABELS[route];
};

export const adviceFor = (profile: Profile): Advice =>
{
    if (profile.display === "3-inch") { return { kind: "ineligible" }; }

    const parsed = profile.version === null ? undefined : parseVersion(profile.version);
    if (parsed?.market !== undefined && profile.market !== null && parsed.market !== profile.market)
    {
        return { kind: "market-conflict", stated: profile.market, inVersion: parsed.market };
    }

    const market = profile.market ?? parsed?.market;
    if (market === "JP") { return { kind: "japan" }; }
    if (parsed !== undefined && firmwareFor(parsed.version) === undefined)
    {
        return { kind: "unknown-version", version: parsed.version, ...neighbours(parsed.version) };
    }

    const missing = [
        ...(profile.display === null ? ["which display it has"] : []),
        ...(parsed === undefined ? ["the version on the screen"] : []),
        ...(market === undefined ? ["the market"] : []),
        ...(profile.hubFitted === null ? ["whether the new hub is fitted"] : [])
    ];
    if (parsed === undefined || market === undefined || missing.length > 0)
    {
        return { kind: "incomplete", missing: missing };
    }

    const row = firmwareFor(parsed.version)!;
    const n = versionOrdinal(parsed.version);
    const route = routeFor(parsed.version, profile.id7)!;
    const id7 = profile.id7 === "yes" && route === "id7-from-usb";

    return {
        kind: "route",
        route: route,
        title: titleFor(route, n, id7),
        ways: waysFor(route, row, n, market, id7),
        warnings: warningsFor(profile, route, row, n),
        next: n === V_TARGET ?
            { text: "Go to step 3 · Restore branding and navigation", link: "/procedure/rebrand" } :
            { text: "Start with step 1 · Prepare", link: "/procedure/prepare" }
    };
};

/**
 * The route to mark on other pages, which need less than the wizard does: a version is enough. Nothing is marked for a
 * car the guide does not cover, or while the answers contradict each other.
 */
export const routeOf = (profile: Profile): Route | undefined =>
{
    const { kind } = adviceFor(profile);
    if (kind !== "route" && kind !== "incomplete") { return undefined; }

    const parsed = profile.version === null ? undefined : parseVersion(profile.version);

    return parsed === undefined ? undefined : routeFor(parsed.version, profile.id7);
};

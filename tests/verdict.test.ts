/**
 * What the hash check says about a file. The two dangerous answers are the ones it used to get wrong: a damaged image
 * with a known name was "not necessarily bad", and another market's image was simply "recognised".
 */

import { describe, expect, it } from "vitest";

import { ARTIFACTS } from "../docs/.vitepress/data/files";
import { originalName, verdictFor } from "../docs/.vitepress/logic/verdict";

const image = ARTIFACTS.find((a) => a.kind === "firmware" && a.market === "EU")!;
const tool = ARTIFACTS.find((a) => a.kind === "tweak")!;
const OTHER = "0".repeat(64);

describe("verdictFor", () =>
{
    it("recognises a file by its contents, whatever it is called", () =>
    {
        expect(verdictFor({ name: "download.bin", sha256: image.sha256.toUpperCase() }, null))
            .toEqual({ kind: "match", artifact: image });
    });

    it("warns when the image is good but for another market", () =>
    {
        expect(verdictFor({ name: image.filename, sha256: image.sha256 }, "NA"))
            .toEqual({ kind: "wrong-market", artifact: image, yours: "NA" });
        expect(verdictFor({ name: image.filename, sha256: image.sha256 }, "EU").kind).toBe("match");
        expect(verdictFor({ name: tool.filename, sha256: tool.sha256 }, "NA").kind).toBe("match");
    });

    it("calls firmware with a known name and other contents corrupt", () =>
    {
        const renamed = image.filename.replace(".up", " (1).up");

        expect(verdictFor({ name: image.filename, sha256: OTHER }, null)).toEqual({ kind: "corrupt", artifact: image });
        expect(verdictFor({ name: renamed, sha256: OTHER }, null).kind).toBe("corrupt");
    });

    it("does not call a tweak package corrupt: its author may have updated it", () =>
    {
        expect(verdictFor({ name: tool.filename, sha256: OTHER }, null).kind).toBe("other-version");
    });

    it("says nothing about a file it has never seen", () =>
    {
        const verdict = verdictFor({ name: "cmu150_EU_70.00.352B_update.up", sha256: OTHER }, "EU");

        expect(verdict).toEqual({ kind: "unknown" });
    });

    it("knows how browsers number a second download", () =>
    {
        expect(originalName("Tool (12).ZIP")).toBe("tool.zip");
        expect(originalName("a (b).zip")).toBe("a (b).zip");
    });
});

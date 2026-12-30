/**
 * The reader of the car's recordings (`tools/car/recorder/read.mjs`).
 *
 * A recording is made once, on the road, and cannot be made again: the reader must give back every byte that
 * reached the stick, and lose only the block that the ignition cut short.
 */

import { constants, createCipheriv, generateKeyPairSync, publicEncrypt } from "node:crypto";
import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

// @ts-expect-error -- a plain script for one car, without types.
import { decode, layout, pieces, signals, values } from "../tools/car/recorder/read.mjs";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KEY = "00112233445566778899aabbccddeeff";

const head = (start: number): Buffer =>
{
    const padding = constants.RSA_PKCS1_OAEP_PADDING;
    const body = publicEncrypt({ key: publicKey, padding: padding, oaepHash: "sha1" }, Buffer.from(KEY));

    return Buffer.concat([Buffer.from(`CARREC1 ${start} ${body.length}\n`), body]);
};

const block = (sequence: number, text: string | Buffer): Buffer =>
{
    const iv = Buffer.from(sequence.toString(16).padStart(32, "0"), "hex");
    const cipher = createCipheriv("aes-128-cbc", Buffer.from(KEY, "hex"), iv);
    const body = Buffer.concat([cipher.update(gzipSync(text)), cipher.final()]);

    return Buffer.concat([Buffer.from(`B ${sequence} 1.00 ${body.length}\n`), body]);
};

describe("the car recorder's reader", () =>
{
    it("gives back what was recorded, across blocks", () =>
    {
        const file = Buffer.concat([head(7), block(1, "\n@@ log 9.10\nfirst li"), block(2, "\n@@ log 10.20\nne\n")]);
        const [start] = decode(file, privateKey);

        expect(start.start).toBe(7);
        expect(pieces(start.blocks).map((p: { body: Buffer }) => p.body.toString())
            .join("")).toBe("first line\n");
    });

    it("loses only the block that the ignition cut short", () =>
    {
        const file = Buffer.concat([head(1), block(1, "\n@@ log 9.10\nkept"), block(2, "\n@@ log 19.10\nlost")]);
        const [start] = decode(file.subarray(0, file.length - 5), privateKey);

        expect(start.blocks).toHaveLength(1);
        expect(start.damaged).toBe(0);
    });

    it("reads two starts from one file", () =>
    {
        const file = Buffer.concat([head(1), block(1, "a"), head(2), block(1, "b")]);

        expect(decode(file, privateKey).map((s: { start: number }) => s.start)).toEqual([1, 2]);
    });

    it("does not split a piece on bytes that only look like a heading", () =>
    {
        const found = pieces([Buffer.from("\n@@ db:vdm 1.00\nab\n@@ \u0001cd\n@@ sys 2.00\nx")]);

        expect(found.map((p: { name: string }) => p.name)).toEqual(["db:vdm", "sys"]);
        expect(found[0].body.toString()).toBe("ab\n@@ \u0001cd");
    });

    it("reads the signals of the car, also when a reading ends inside one", () =>
    {
        const first = "signal sender=:1.5 -> dest=(null destination) serial=9 path=/com/jci/vbs/vwm; " +
            "interface=com.jci.vbs.vwm; member=BoostPressure\n   uint";
        const rows = signals([
            { name: "signals", at: 1, body: Buffer.from(`${first}16 87\n`) },
            { name: "log", at: 1, body: Buffer.from("   uint16 5\n") }
        ]);

        expect(rows).toEqual([
            ["seconds", "interface", "name", "values"],
            [1, "com.jci.vbs.vwm", "BoostPressure", "87"]
        ]);
    });

    it("reads the values of a shared-memory database", () =>
    {
        // Two entries, as the unit's own library lays them out: header, index, names, values.
        const names = Buffer.from("Speed\0Gear\0\0");
        const db = Buffer.alloc(16 + 32 + names.length + 8);
        const at = 48 + names.length;
        [db.length, 2, 8, 0, 48, 4, 1, at, 54, 4, 1, at + 4].forEach((n, i) => db.writeUInt32LE(n, i * 4));
        names.copy(db, 48);
        db.writeInt32LE(-12, at);
        db.writeInt32LE(3, at + 4);

        const fields = layout(db);

        expect(fields.map((f: { name: string }) => f.name)).toEqual(["Speed", "Gear"]);
        expect(values(fields, db)).toEqual([-12, 3]);
    });
});

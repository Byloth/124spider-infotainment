#!/usr/bin/env node
/**
 * Reads what recorder.sh wrote on the stick.
 *
 *   node tools/car/recorder/read.mjs --new-key <folder>                    make the pair of keys, once
 *   node tools/car/recorder/read.mjs <file.rec | folder> [--key <private.pem>] [--out <folder>]
 *
 * One folder for each start, with the pieces as they were recorded and the tables made from them:
 * `system.csv`, `processes.csv`, `vehicle.csv`, `signals.csv`, `position.csv`, `log.txt`. The recordings hold calls,
 * contacts and places: they stay in `downloads/`, which git ignores.
 */

/* eslint-disable no-console -- a command-line tool: printing is its job. */

import { constants, createDecipheriv, generateKeyPairSync, privateDecrypt } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const CAR = join(dirname(fileURLToPath(import.meta.url)), "../../../downloads/maintainer-car");
const PIECE = /^@@ ([\w:-]+) (\d+\.\d+)$/;

/** The blocks of a recording, decrypted. A last block cut short by the ignition is left out. */
export const decode = (file, privateKey) =>
{
    const starts = [];
    let at = 0;

    const line = () =>
    {
        const end = file.indexOf(10, at);
        if (end < 0) { return null; }

        const text = file.toString("latin1", at, end);
        at = end + 1;

        return text;
    };

    while (at < file.length)
    {
        const [kind, first, second, third] = (line() ?? "").split(" ");
        const size = Number(kind === "CARREC1" ? second : third);
        if (!["CARREC1", "B"].includes(kind) || !Number.isInteger(size)) { break; }
        if (at + size > file.length) { break; }

        const body = file.subarray(at, at + size);
        at += size;

        if (kind === "CARREC1")
        {
            const padding = constants.RSA_PKCS1_OAEP_PADDING;
            const key = privateDecrypt({ key: privateKey, padding: padding, oaepHash: "sha1" }, body)
                .toString("latin1");
            starts.push({ start: Number(first), key: Buffer.from(key, "hex"), blocks: [], damaged: 0 });
            continue;
        }

        const current = starts.at(-1);
        try
        {
            const iv = Buffer.from(Number(first).toString(16)
                .padStart(32, "0"), "hex");
            const cipher = createDecipheriv("aes-128-cbc", current.key, iv);
            current.blocks.push(gunzipSync(Buffer.concat([cipher.update(body), cipher.final()])));
        }
        catch { current.damaged += 1; }
    }

    return starts;
};

/** Splits the text of a start into its pieces: name, seconds since power-on, bytes. */
export const pieces = (blocks) =>
{
    const all = Buffer.concat(blocks);
    const found = [];
    let from = all.indexOf("\n@@ ");

    while (from >= 0)
    {
        const end = all.indexOf(10, from + 1);
        const head = PIECE.exec(all.toString("latin1", from + 1, end < 0 ? all.length : end));
        const next = all.indexOf("\n@@ ", from + 1);
        if (head && end >= 0)
        {
            const body = all.subarray(end + 1, next < 0 ? all.length : next);
            found.push({ name: head[1], at: Number(head[2]), body: body });
        }
        else if (found.length > 0)
        {
            // Not a heading, only bytes that look like one: give them back to the piece they belong to.
            const last = found.at(-1);
            last.body = Buffer.concat([last.body, all.subarray(from, next < 0 ? all.length : next)]);
        }
        from = next;
    }

    return found;
};

/** The layout of a shared-memory database: `[size, entries, size of the values, ...]`, then the entries. */
export const layout = (db) =>
{
    const entries = db.readUInt32LE(4);

    return Array.from({ length: entries }, (_, i) =>
    {
        const [name, size, type, value] = [0, 4, 8, 12].map((o) => db.readUInt32LE(16 + (i * 16) + o));

        return {
            name: db.toString("latin1", name, db.indexOf(0, name)),
            size: size,
            type: type,
            offset: value
        };
    });
};

/** The values of a database. Type 1 is a number, type 2 a text; the others stay as they are. */
export const values = (fields, data) => fields.map(({ type, size, offset }) =>
{
    const raw = data.subarray(offset, offset + size);
    if (raw.length < size) { return ""; }
    if (type === 1 && size === 4) { return raw.readInt32LE(0); }
    if (type === 2) { return JSON.stringify(raw.toString("utf8").replace(/\0.*$/s, "")); }

    return raw.toString("hex").replace(/(?:00)+$/, "");
});

const table = (rows) => `${rows.map((r) => r.join(",")).join("\n")}\n`;

/** One row each time a value of the car changes. */
const vehicle = (all) =>
{
    const seen = new Map();
    const rows = [["seconds", "database", "name", "value"]];

    for (const { name, at, body } of all.filter((p) => p.name.startsWith("db:")))
    {
        if (body.length < 16 || body.readUInt32LE(0) !== body.length) { continue; }

        const db = name.slice(3);
        const fields = layout(body);
        for (const [i, value] of values(fields, body).entries())
        {
            const id = `${db}.${fields[i].name}`;
            if (seen.get(id) === value) { continue; }
            seen.set(id, value);
            rows.push([at, db, fields[i].name, value]);
        }
    }

    return rows;
};

/** One row for each signal of the car: the unit's buses carry values that its databases do not have. */
export const signals = (all) =>
{
    const rows = [["seconds", "interface", "name", "values"]];
    let row = null;

    for (const { at, body } of all.filter((p) => p.name === "signals"))
    {
        for (const text of body.toString("utf8").split("\n"))
        {
            const [, from, name] = /^signal .*; interface=(\S+); member=(\S+)/.exec(text) ?? [];
            const value = /^\s+(?:u?int\d+|byte|boolean|double|string) (.*)$/.exec(text)?.[1];

            if (name)
            {
                row = [at, from, name, []];
                rows.push(row);
            }
            else if (value !== undefined && row) { row[3].push(value.replaceAll(",", ";")); }
        }
    }

    return rows.map((r, i) => (i === 0 ? r : [...r.slice(0, 3), r[3].join(" ")]));
};

const system = (all) =>
{
    const rows = [["seconds", "load", "MHz", "temp", "cpu0", "cpu1", "freeMB"]];
    let before = null;

    for (const { at, body } of all.filter((p) => p.name === "sys"))
    {
        const text = body.toString("latin1");
        const get = (re) => Number(re.exec(text)?.[1] ?? NaN);
        const cores = [...text.matchAll(/^cpu\d (.*)$/gm)].map((m) => m[1].split(" ").map(Number));
        const busy = cores.map((c, i) =>
        {
            const old = before?.[i];
            if (!old) { return ""; }
            const total = c.reduce((a, b) => a + b, 0) - old.reduce((a, b) => a + b, 0);

            return total > 0 ? Math.round(100 * (1 - ((c[3] + c[4] - old[3] - old[4]) / total))) : "";
        });
        before = cores;
        const free = Math.round(get(/^MemFree:\s+(\d+)/m) / 1024);
        rows.push([at, get(/^load (\S+)/m), get(/^freq (\d+)/m) / 1000, get(/^temp (\d+)/m), busy[0], busy[1], free]);
    }

    return rows;
};

/** CPU seconds used by each process between two readings, in percent of one core. */
const processes = (all) =>
{
    const rows = [["seconds", "pid", "name", "core", "percent"]];
    let before = new Map();
    let last = 0;

    for (const { at, body } of all.filter((p) => p.name === "proc"))
    {
        const now = new Map();
        for (const m of body.toString("latin1").matchAll(/^(\d+) \((.*)\) (.*)$/gm))
        {
            const f = m[3].split(" ");
            const used = Number(f[11]) + Number(f[12]);
            now.set(m[1], used);
            const percent = before.has(m[1]) ? Math.round((used - before.get(m[1])) / (at - last)) : 0;
            if (percent > 0) { rows.push([at, m[1], JSON.stringify(m[2]), f[36], percent]); }
        }
        before = now;
        last = at;
    }

    return rows;
};

const POSITION = [
    "accuracy", "utc", "latitude", "longitude", "altitude", "heading", "velocity", "horizontal", "vertical"
];

const position = (all) =>
{
    const rows = all.filter((p) => p.name === "position:GetPosition").map(({ at, body }) =>
    {
        const numbers = body.toString("latin1").matchAll(/^\s+(?:u?int\d+|double) (\S+)$/gm);

        return [at, ...[...numbers].map((m) => m[1])];
    });

    return [["seconds", ...POSITION], ...rows.filter((r) => r.length === POSITION.length + 1)];
};

/** What the recorder itself cost, in percent of one core: its own time and that of the programs it started. */
const cost = (all) =>
{
    const last = all.filter((p) => p.name === "proc").at(-1);
    const found = /\((?:sh|recorder\.sh)\) (.* 19 \d+ 0 .*)$/m;
    const f = [...(last?.body.toString("latin1") ?? "").matchAll(new RegExp(found, "gm"))].map((m) => m[1].split(" "));
    const used = Math.max(0, ...f.map((x) => x.slice(11, 15).reduce((a, b) => a + Number(b), 0)));

    return last ? (used / (last.at - all[0].at)).toFixed(1) : "?";
};

const write = ({ start, blocks, damaged }, out) =>
{
    const all = pieces(blocks);
    const folder = join(out, `S${String(start).padStart(5, "0")}`);
    mkdirSync(folder, { recursive: true });

    writeFileSync(join(folder, "log.txt"), Buffer.concat(all.filter((p) => p.name === "log").map((p) => p.body)));
    writeFileSync(join(folder, "system.csv"), table(system(all)));
    writeFileSync(join(folder, "processes.csv"), table(processes(all)));
    writeFileSync(join(folder, "vehicle.csv"), table(vehicle(all)));
    writeFileSync(join(folder, "signals.csv"), table(signals(all)));
    writeFileSync(join(folder, "position.csv"), table(position(all)));

    const other = all.filter((p) => !/^(?:log|sys|proc|signals|(?:db|position):.*)$/.test(p.name))
        .flatMap((p) => [Buffer.from(`\n@@ ${p.name} ${p.at}\n`), p.body]);
    writeFileSync(join(folder, "other.txt"), Buffer.concat(other));

    const span = `${all[0]?.at ?? 0}-${all.at(-1)?.at ?? 0} s`;
    const state = `${blocks.length} blocks, ${damaged} damaged, cost ${cost(all)}% of a core`;
    console.log(`start ${start}: ${span}, ${state} -> ${folder}`);
};

const main = (args) =>
{
    const option = (name, fallback) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : fallback);

    const folder = option("--new-key", null);
    if (folder)
    {
        const file = join(folder, "private.pem");
        if (existsSync(file)) { throw new Error(`${file} exists: the recordings made so far need it.`); }

        const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
        mkdirSync(folder, { recursive: true });
        writeFileSync(file, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
        writeFileSync(join(folder, "public.pem"), publicKey.export({ type: "spki", format: "pem" }));
        console.log(`keys written in ${folder}`);

        return;
    }

    const key = readFileSync(option("--key", join(CAR, "recorder-key/private.pem")));
    const out = option("--out", join(CAR, "recordings"));
    const [from] = args;
    if (!from) { throw new Error("Which recording? Give a .rec file or the folder that holds them."); }

    const files = !statSync(from).isDirectory() ?
        [from] :
        readdirSync(from).filter((f) => f.endsWith(".rec"))
            .sort()
            .map((f) => join(from, f));
    for (const file of files) { decode(readFileSync(file), key).forEach((start) => write(start, out)); }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) { main(process.argv.slice(2)); }

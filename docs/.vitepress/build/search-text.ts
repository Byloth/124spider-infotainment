import { FAILURES } from "../data/failures";
import { ARTIFACTS } from "../data/files";
import { FIRMWARE } from "../data/firmware";
import { GLOSSARY, glossaryId } from "../data/glossary";
import { PARTS } from "../data/parts";

// The search index is made from the Markdown of each page, where a component is only its tag. So everything a component
// shows, the symptoms, part numbers, files, versions and definitions, could be on the screen and still not be found.
// This writes the same content out as Markdown, for the index only. Every heading carries the id its component gives
// the entry, so a result opens on it.

/** Shops write part numbers without the dashes: `TK78669U0C`, `00008FZ34`. */
const withoutDashes = (partNumber: string): string => partNumber.replace(/-/g, "");

const section = (title: string, id: string, ...text: (string | undefined)[]): string =>
    `### ${title} {#${id}}\n\n${text.filter(Boolean).join("\n\n")}\n`;

const CONTENT: Record<string, () => string[]> = {
    "recovery/index.md": () => FAILURES.map((f) =>
        section(f.symptom, f.id, ...f.causes, ...f.fixes, f.caveat)),

    "hardware/part-numbers.md": () => PARTS.map((p) =>
        section(`${p.partNumber} · ${p.label}`, `part-${p.id}`,
            withoutDashes(p.partNumber), p.supersededBy, ...(p.contents ?? []), p.notes)),

    "reference/inventory.md": () => ARTIFACTS.map((a) =>
        section(a.filename, `file-${a.filename}`, a.notes)),

    "firmware/index.md": () => FIRMWARE.map((f) =>
        section(f.label, `fw-${f.id}`, f.notes)),

    "reference/glossary.md": () => GLOSSARY.map((g) =>
        section(g.term, glossaryId(g), ...(g.aliases ?? []), g.definition))
};

/** What the components of a page show, as Markdown. Empty for a page that has none of these. */
export const searchText = (relativePath: string): string => (CONTENT[relativePath]?.() ?? []).join("\n");

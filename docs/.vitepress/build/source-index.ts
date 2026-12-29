/**
 * What a citation needs to know about its source: which row to point at and what to call it.
 *
 * Every page cites sources, and importing the whole registry for that made up a quarter of each page's
 * JavaScript. This plugin offers the same data cut down to ids and titles, as a module that exists only while
 * building. The full registry is loaded by the sources page alone.
 */

import { aliasesOf, SOURCES } from "../data/sources";

export type SourceIndex = Record<string, [canonical: string, title: string]>;

const MODULE = "virtual:source-index";

const buildIndex = (): SourceIndex => Object.fromEntries(SOURCES.flatMap((source) =>
{
    const title = `${source.title}${source.author === undefined ? "" : ` — ${source.author}`}`;

    return [source.id, ...aliasesOf(source)].map((id) => [id, [source.id, title]]);
}));

interface VirtualModule
{
    name: string;
    resolveId(id: string): string | undefined;
    load(id: string): string | undefined;
}

export const sourceIndex = (): VirtualModule => ({
    name: "source-index",
    resolveId: (id) => (id === MODULE ? `\0${MODULE}` : undefined),
    load: (id) => (id === `\0${MODULE}` ? `export default ${JSON.stringify(buildIndex())}` : undefined)
});

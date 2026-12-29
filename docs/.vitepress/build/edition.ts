import { execFileSync } from "node:child_process";

/** Which text this is, for whoever quotes the site or holds it on paper. Shown by `PageDate.vue`. */
export interface Edition
{
    commit: string;
    /** ISO 8601. */
    date: string;
}

export const edition = (): Edition =>
{
    const [commit, date] = execFileSync("git", ["log", "-1", "--format=%h %cI"], { encoding: "utf8" }).trim()
        .split(" ");

    return { commit, date };
};

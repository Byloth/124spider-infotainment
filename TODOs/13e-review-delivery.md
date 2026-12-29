# 13e — Review: checks, publishing, search and performance

Everything between a correct file in the repository and a reader who can find it. The toolchain is small, strict
and fast; the gaps are in what it does not check. Milestones are in [13-review.md](13-review.md).

---

- [x] **#1** Take the component gallery off the public site (R1 · S)
  - `/dev/components` is live, is the first address in the sitemap, and is the **first search result for "checklist"**. Its demo list has 5 preparation items; the real one has 14. It also shows a deliberately broken citation.
  - [x] `srcExclude: process.env.NODE_ENV === "production" ? ["dev/**"] : []` in `config.mts`. `vitepress build` sets that variable, so the gallery stays available in `docs:dev`.
  - [x] Close "The development gallery" in `99`.
  - **Done when:** `dist/dev` does not exist and the sitemap does not mention it.

- [ ] **#2** Put the project's promises behind the gate (R2 · M)
  - `verify:data` runs in neither the hook nor CI. Changing one digit of a SHA-256 in `files.ts` passes every automatic check and would be published. No test reads the citations on the pages. The `<script>` blocks and component props of 23 Markdown pages are not type-checked: `:routes="['mp3only']"` passes.
  - Do the first two items before anything else in R2: they are a few lines, and they protect every later change.
  - [~] Run `bun run verify:data` in `.husky/pre-commit` and in the workflow. It takes under a second. *Missing: the workflow.*
  - [ ] Test: every id in every `<SourceCite ids>` under `docs/`, except `dev/`, resolves. All 525 do today.
  - [ ] Test: every internal link with a `#fragment` lands on an id in the built page. VitePress does not check this, and `13c` and `13d #9` move headings.
  - [ ] Type-check pages: `"vueCompilerOptions": { "vitePressExtensions": [".md"] }` in `tsconfig/app.json`, and include `../docs/**/*.md`. A trial run over the 30 pages gave no errors.
  - [ ] `verify-data.mjs`: read every id in a bracket, not only the first; count the rows of the documents instead of comparing with literals; report registry size and aliases separately (it prints 260, the registry has 225); correct the script name in the header of `files.ts`.
  - [ ] MD5 is the only link between a held file and what the community published, and no tool checks it. Record the published values with their source in one tracked file, `downloads/MD5SUMS.community`, with an exception in `.gitignore`
    (needs the corrected sources from `13c #1`). Check `files.ts` and the tables in `obtaining.md` against it.
  - [ ] An optional `--files` mode that hashes `downloads/` again when it is present.
  - [ ] Run the checks on pull requests, without the deploy, and move `concurrency` to the deploy job.
  - **Done when:** a wrong hash, a wrong MD5, a mistyped citation and a mistyped prop each stop a commit.

- [ ] **#3** Declare in CI what the project requires (R2 · S)
  - `package.json` asks for Node 24; the last run used the image's Node 22. Bun is correct: `setup-bun` reads 1.4.0 from `packageManager`. Three actions target a retired Node.
  - [ ] `actions/setup-node` with `node-version-file: package.json`. Pin the runner image. Update `checkout`, `upload-pages-artifact` and `deploy-pages`.
  - [ ] Give `pages: write` and `id-token: write` to the deploy job only: the build job runs every development dependency and does not need them. `configure-pages` runs there
    and reads the Pages settings, but its output is not used because `base` is fixed: remove the step, or give the build job `pages: read`.
  - **Done when:** the log shows Node 24, and the run has no annotations.

- [ ] **#4** Renew the accepted-risk note (R2 · S)
  - `CLAUDE.md` accepts the esbuild advisories "for a locally-served docs site; revisit if the site is ever deployed". It is deployed now. `bun audit` lists 31, all in development dependencies; the published site is static and unaffected. Two matter here:
    - **Vite 5.4.21: remote code execution through a dev server exposed to the network** (GHSA-p4f5-76q4-ffq7, fixed in 6.4.6). `docs:dev --host` is the natural way to look at the site on a phone, which `13b #1` and `13d` invite.
    - `@vue/server-renderer` below 3.5.42. Not exploitable with this content, and a patch update fixes it.
  - [ ] **Until it is fixed, do not run `docs:dev --host`.** Use `docs:build` and `docs:preview --host`.
  - [ ] Update `vue`. Try `"overrides": { "vite": "^6.4.6" }`, run the full gate, and compare the built HTML before and after. *Not tested in the review.*
  - [ ] Rewrite the note with the current list, the reason each entry is acceptable, and a date. Turn on Dependabot alerts.
  - **Done when:** `bun audit` no longer lists either, or the note says why it still does.

- [ ] **#5** Apply the link rules the site states (R2 · S)
  - [ ] `isHostile()` compares exact host names, so `www.mazdatweaks.com` passes. Match the domain and its subdomains, with a test. Nothing in the data does this today.
  - [ ] `E-42` is `alive` in `sources.ts` and sits in a share that `links.ts` calls dead. Correct it before `/reference/sources` turns it into a link.
  - [ ] `C1-12` (`dl.mazdatweaks.win`) is `alive`: two reports recorded a 200, one calls it dead, and `SOURCES.md:424` says the content is stale. Check it by hand and add the host to `links.ts`,
    where it is missing.
  - [ ] `link-safety.md:57` says every external link resolves through one file. Source links do not. Reword it, or let `SourceTable` show the worse of the two statuses.
  - **Done when:** a test fails if a source is `alive` on a host that `links.ts` marks dead or hijacked.

- [ ] **#6** Make each citation land on its source (R3 · M) — with the `/reference/sources` part of `11`
  - The 525 citations on the pages all link to the top of `/reference/sources`, and the plan in `11` does not ask for more. The page is a stub, and its rows have no id.
  - [ ] An `id` on each row, `scroll-margin-top`, a `:target` highlight. `SourceCite` links to the row with the canonical id. The table ignores its filters when the address names a row.
  - [ ] Optional, as a separate diff. `SourceCite` loads the whole registry (26 kB gzipped, a quarter of a page's JavaScript) to show a title. Generate a small id → title map at build time; only `/reference/sources` keeps the full module. This settles the open measurement in `02`: every other data module stays bundled.
  - **Done when:** a test finds a row for every id cited in `docs/`.

- [ ] **#7** Let search find what components show (R4 · M)
  - VitePress indexes Markdown and never expands components. Typing the exact text of a symptom does not bring up the troubleshooting page for 7 of the 21 failures. Six part numbers printed on the hardware page give nothing, nor do the spellings shops use (`00008FZ34`, `TK78669U0C`).
  - [ ] `search.options._render` in `config.mts` adds a heading and text per failure, part (with a copy of the number without dashes) and file, built from the data by a pure function in `logic/`. Give parts an `id`.
  - **Done when:** a test finds every symptom and part number in the generated text. In a prototype, all 21 symptoms returned the right entry first, for 4 kB more.

- [ ] **#8** Give each page its own face when it is shared (R4 · M)
  - All pages carry the same description, with no Open Graph data and no canonical address. This site will spread through links pasted on forums, and every one would look the same.
  - [ ] A one-sentence `description` in the frontmatter of each page.
  - [ ] `transformHead`: canonical address, Open Graph and Twitter tags. A 1200×630 image.
  - **Done when:** a test requires a unique description of 60 to 160 characters on every page.

- [ ] **#9** Small gains on the published pages (R4 · S)
  - [ ] `logo.png` is 377 kB, 70 % of the first load of the home page, and is shown at 320 px. WebP at 640 px is about 92 kB.
  - [ ] "Last updated:" is blank without JavaScript. Print a fixed date.
  - [ ] Add a `Sitemap:` line to a `robots.txt` in the `byloth.github.io` repository: crawlers do not look under a project path. Delete `docs/public/.gitkeep`, which is published.
  - [ ] Add the repository to `socialLinks`. The home page lists five `research/` paths as plain text: link them.
  - [ ] Optional. A content security policy as a `<meta>` tag: `default-src 'self'; img-src 'self' data:`, with inline script and style allowed for VitePress. Without `data:` the theme's icons disappear, search and
    theme switch included. `frame-ancestors` has no effect in a `<meta>` tag, so leave it out. Check both after adding it.

- [ ] **#10** Do not tell an offline reader that the page does not exist (R3 · S)
  - When a page cannot be fetched, VitePress shows its 404: "PAGE NOT FOUND […] you may end up where you are heading". In a garage without signal, that can be the next step of the procedure.
    Going back shows the 404 again if the flash page was opened directly: only its light module was loaded, and Back asks for the full one.
  - [ ] `themeConfig.notFound`: "This page did not load. If you have no signal, the page you came from may not open again either: use your printed copy. If a flash is running, do not switch the car off."
  - [ ] After a page opens, load its full module too, so that Back works without signal. Only then may the text say so.
  - **Done when:** with `/procedure/flash` opened directly and the network off, a link to step 3 shows this text, and Back shows the flash page.

- [ ] **#11** An offline copy (R4 · M) — only if paper turns out not to be enough
  - Print (`13d #8`) and the card (`13d #13`) already cover a garage without signal, and an old safety text shown as current is a new risk. Decide after both exist. If the answer is no, move this to `99`.
  - [ ] A button on `/procedure/`: "Save this guide for offline use". Network first, saved copy as fallback, with a visible "offline copy from <date>". A small service worker written at build time is enough.
    It must hold the full page modules, not only the light ones (see `#10`). Without the gallery and the fonts for other alphabets, and with the smaller logo, the site is about 0.9 MB compressed (1.8 MB today).
  - **Done when:** after saving, all five steps open in flight mode; after a new version is published, the new text appears on the first load online.

- [ ] **#12** Check external links by hand, with a script (R4 · M)
  - All 21 entries in `links.ts` were last checked on 2026-08-24.
  - [ ] `tools/check-links.mjs`: covers `links.ts`, the Mazda CDN files and the sources marked alive. It compares the status **and the page title** with the recorded ones, because a hijacked domain answers 200, and prints only what changed. Run it before each edition.
  - [ ] `verify:data` prints the age of the oldest check.
  - [ ] `tools/vt-check.sh`: keep the key out of the process list, and exit with an error when a file is flagged.

- [ ] **#13** Give the site an edition (R4 · S)
  - A printout or a forum quote cannot say which text it came from.
  - [ ] Show the date and short commit in the footer. Tag the repository when a section is completed. Write the changelog planned in `11`.

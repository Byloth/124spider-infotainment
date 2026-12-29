# Delivery

> **Status:** v0.1, 2026-12-29, written from what exists; to be reviewed by the author.
> **Scope:** from a change in the repository to a page in front of an owner: checks, build, hosting, search, sharing.
> **Depends on:** [vision](vision.md), [data](data.md).

Every statement carries one of three markers: **[Decided]**, agreed with the author and open to be reopened explicitly;
**[Proposal]**, put forward by this document; **[Open]**, a known question without an answer, listed again at the end.

## 1. Tools

VitePress 1.6.4 on Vite 6, Vue 3.5, TypeScript 6, Vitest 4, ESLint 10 with `@byloth/eslint-config-nuxt`, bun as package
manager, Node 24 (declared in `package.json`).

**[Decided]** **Stay on VitePress 1.x until version 2 is released** (DEL-1). It asks for Vite 5, which has a critical hole when the
development server is open to the network, so `package.json` overrides it with Vite 6.

**[Decided]** **Few dependencies** (DEL-2). `@vueuse/core` comes with VitePress and is pinned to the same major. A DOM library for
the tests, an icon set and a CSS framework were considered and left out (`TODOs/00-toolchain.md`).

## 2. The gate

**[Decided]** **One set of checks, on every commit and in CI** (DEL-3): lint, typecheck (pages included), tests, `verify:data`, then
the build. The hook runs the first four at the same time.

**[Decided]** **The build fails on a link that does not land** (DEL-4). VitePress checks the pages; `tools/check-anchors.mjs` checks
anchors, links written by components, and search results.

**[Decided]** **No external link check in CI** (DEL-5). Many hosts refuse data-centre addresses. `check:links` is run by hand.

## 3. Publishing

**[Decided]** **GitHub Pages, from `master`** (DEL-6), at `https://byloth.github.io/124spider-infotainment/`. A push publishes if every
check passes. A pull request runs the same checks and publishes nothing. Only the job that publishes may publish.

**[Decided]** **A finished page is published the same day** (DEL-7). A correction that waits on `master` leaves the wrong
instruction online.

**[Decided]** **Every page names its edition** (DEL-8): when it changed, the date of the site and its commit. An edition worth
going back to gets a tag, `edition-<date>`.

## 4. The published site

**[Decided]** **It loads nothing from anywhere else** (DEL-9). No fonts, analytics or scripts from other hosts. A content security
policy in each page enforces it. `frame-ancestors` does not work in a `<meta>` tag, and GitHub Pages sends no headers of
ours.

**[Decided]** **Search runs in the browser and knows what components show** (DEL-10). `build/search-text.ts` writes the symptoms,
part numbers, files, versions and terms into the index, each on its own anchor.

**[Decided]** **Every page has its own description, address and share picture** (DEL-11). The site spreads through links pasted on
forums. `design/share.html` is the source of the picture and `design/logo.png` that of the logo.

**[Decided]** **Citations carry only ids and titles** (DEL-12), through the virtual module `virtual:source-index`. The registry is
loaded on `/reference/sources` alone.

## 5. Without signal

**[Decided]** **Paper first** (DEL-13): the printed pages and the card. A page that was opened stays open and can be returned to,
because its full script is fetched while there is signal. A page that cannot be fetched says so, and says not to switch
the car off.

## 6. Languages

**[Decided]** **English at the root of `docs/`** (DEL-14). VitePress keeps the root language in place and puts others in a folder of
their own, so adding Italian needs a `locales` key and moves nothing. See VIS-Q2.

## 7. Licences

**[Decided]** **The writing is CC BY-SA 4.0, the code Apache-2.0** (DEL-15).

## 8. Open questions

- **DEL-Q1** Whether a host that resists takedowns is worth having. The site holds no binaries, so the exposure is low.

## 9. Decisions

| Id | Decision | Section |
| --- | --- | --- |
| DEL-1 | VitePress 1.x with Vite 6 until version 2 is out | §1 |
| DEL-2 | Few dependencies | §1 |
| DEL-3 | One gate, on commits and in CI | §2 |
| DEL-4 | Every internal link must land | §2 |
| DEL-5 | No external links in CI | §2 |
| DEL-6 | GitHub Pages from `master` | §3 |
| DEL-7 | Finished pages are published the same day | §3 |
| DEL-8 | Every page names its edition | §3 |
| DEL-9 | Nothing loaded from elsewhere | §4 |
| DEL-10 | Search knows what components show | §4 |
| DEL-11 | A face for every page when shared | §4 |
| DEL-12 | Light citations | §4 |
| DEL-13 | Paper first when there is no signal | §5 |
| DEL-14 | English at the root | §6 |
| DEL-15 | Two licences | §7 |

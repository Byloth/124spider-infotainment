import { defineConfig } from "vitepress";
import type { HeadConfig } from "vitepress";

import { edition } from "./build/edition";
import { stackTables } from "./build/markdown-tables";
import { searchText } from "./build/search-text";
import { sourceIndex } from "./build/source-index";

// Deployed to GitHub Pages as a project site at https://byloth.github.io/124spider-infotainment/,
// published by .github/workflows/publish.yml on every push to master. As a project site it lives under
// a sub-path, so `base` is '/124spider-infotainment/' — VitePress rewrites every markdown link with it;
// component-authored internal links must prefix it themselves via `import.meta.env.BASE_URL`
// (see SourceCite.vue).
//
// i18n: English content lives at the root of docs/ on purpose. VitePress keeps the root
// locale in place and gives additional locales their own subdirectory, so adding Italian
// later means adding a `locales` key here — no existing file has to move.

// VitePress does not prefix `base` onto <head> asset URLs, so favicon links have to carry it
// themselves. Keeping the base in one const avoids it drifting from the `base` option below.
const BASE = "/124spider-infotainment/";
const SITE = `https://byloth.github.io${BASE}`;
const PRODUCTION = process.env.NODE_ENV === "production";

// The site loads nothing from anywhere else, and this keeps it so. VitePress writes its settings into each page as an
// inline script, and the theme's icons are `data:` images. Not in development, where Vite needs a socket.
const POLICY: HeadConfig = ["meta", {
    "http-equiv": "Content-Security-Policy",
    "content": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'"
}];

export default defineConfig({
    lang: "en-US",
    title: "124 Spider Infotainment",
    description: "Upgrading the Fiat and Abarth 124 Spider infotainment unit to Mazda firmware for " +
        "Apple CarPlay and Android Auto — a versioned, sourced, verified knowledge base.",

    base: BASE,

    // The component gallery is for whoever works on the theme: `docs:dev` serves it, the published site does not.
    // (`vitepress build` sets NODE_ENV before it reads this file.)
    srcExclude: PRODUCTION ? ["dev/**"] : [],

    cleanUrls: true,
    lastUpdated: true,
    sitemap: { hostname: SITE },

    head: [
        ...(PRODUCTION ? [POLICY] : []),
        ["link", { rel: "icon", type: "image/x-icon", href: `${BASE}favicon.ico` }],
        ["link", { rel: "icon", type: "image/png", sizes: "32x32", href: `${BASE}favicon-32x32.png` }],
        ["link", { rel: "icon", type: "image/png", sizes: "16x16", href: `${BASE}favicon-16x16.png` }],
        ["link", { rel: "apple-touch-icon", sizes: "180x180", href: `${BASE}apple-touch-icon.png` }],
        ["meta", { name: "theme-color", content: "#8c1007" }],
        ["meta", { name: "author", content: "Matteo Bilotta" }]
    ],

    markdown: {
        config: stackTables,
        // The default pair prints comments, which here say what to change in a script, too pale to read.
        theme: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" }
    },

    // `PageDate.vue` shows the date. Left where it was, the theme would show its own as well.
    transformPageData: ({ frontmatter, lastUpdated }) => ({
        frontmatter: { ...frontmatter, changed: lastUpdated },
        lastUpdated: undefined

    }),

    // What a forum or a chat shows when somebody pastes a link, and the one address each page has.
    transformHead: ({ pageData, title, description }) =>
    {
        if (pageData.isNotFound) { return []; }

        const url = SITE + pageData.relativePath.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "");
        const property = (name: string, content: string): HeadConfig => ["meta", { property: name, content: content }];

        return [
            ["link", { rel: "canonical", href: url }],
            property("og:type", "article"),
            property("og:site_name", "124 Spider Infotainment"),
            property("og:title", title),
            property("og:description", description),
            property("og:url", url),
            property("og:image", `${SITE}share.jpg`),
            property("og:image:width", "1200"),
            property("og:image:height", "630"),
            property("og:image:alt", "124 Spider Infotainment: CarPlay and Android Auto, properly documented"),
            ["meta", { name: "twitter:card", content: "summary_large_image" }]
        ];
    },

    themeConfig: {
        // VitePress shows this page for an address that does not exist, and also when it could not fetch one that does.
        // In a garage without signal the second is far more likely, and "page not found" would be false.
        notFound: {
            code: "",
            title: "THIS PAGE DID NOT LOAD",
            quote: "If you have no signal, go back, and do not reload: the page you came from is still here. If " +
                "you do have signal, the address may be wrong. If a flash is running, do not switch the car off.",
            linkText: "Go to the home page",
            linkLabel: "Go to the home page"
        },

        search: {
            // Local index: no external service, works offline, fits a reference site.
            provider: "local",
            options: {
                _render: (source, env, md) => md.render(`${source}\n\n${searchText(env.relativePath)}`, env)
            }
        },

        // Not one of the theme's own settings: `PageDate.vue` reads it.
        ...{ edition: edition() },
        socialLinks: [{ icon: "github", link: "https://github.com/Byloth/124spider-infotainment" }],

        nav: [
            { text: "Start here", link: "/guide/" },
            { text: "Procedure", link: "/procedure/" },
            { text: "Firmware", link: "/firmware/" },
            { text: "Hardware", link: "/hardware/" },
            { text: "Recovery", link: "/recovery/" },
            { text: "Security", link: "/security/" },
            { text: "Reference", link: "/reference/" }
        ],

        sidebar: {
            "/guide/": [
                {
                    text: "Start here",
                    items: [
                        { text: "Overview", link: "/guide/" },
                        { text: "Is my car eligible?", link: "/guide/eligibility" },
                        { text: "What you gain and lose", link: "/guide/what-changes" },
                        { text: "Risks and one-way doors", link: "/guide/risks" },
                        { text: "Which route is mine?", link: "/guide/route" }
                    ]
                }
            ],

            "/procedure/": [
                {
                    text: "Procedure",
                    items: [
                        { text: "Choose your route", link: "/procedure/" },
                        { text: "1 · Prepare", link: "/procedure/prepare" },
                        { text: "2 · Flash the firmware", link: "/procedure/flash" },
                        { text: "3 · Restore Fiat branding and navigation", link: "/procedure/rebrand" },
                        { text: "4 · Install the hardware", link: "/procedure/hardware" },
                        { text: "5 · Verify", link: "/procedure/verify" },
                        { text: "Card for the car", link: "/procedure/card" },
                        { text: "The serial console", link: "/procedure/serial" }
                    ]
                }
            ],

            "/firmware/": [
                {
                    text: "Firmware",
                    items: [
                        { text: "Version matrix", link: "/firmware/" },
                        { text: "Regions and file naming", link: "/firmware/regions" },
                        { text: "Points of no return", link: "/firmware/points-of-no-return" },
                        { text: "Obtaining and verifying files", link: "/firmware/obtaining" }
                    ]
                }
            ],

            "/hardware/": [
                {
                    text: "Hardware",
                    items: [
                        { text: "The retrofit kit", link: "/hardware/" },
                        { text: "Part numbers by market", link: "/hardware/part-numbers" },
                        { text: "Genuine vs clone", link: "/hardware/oem-vs-clone" }
                    ]
                }
            ],

            "/recovery/": [
                {
                    text: "Recovery",
                    items: [
                        { text: "Troubleshooting", link: "/recovery/" },
                        { text: "Downgrading", link: "/recovery/downgrade" },
                        { text: "Recovering a bricked unit", link: "/recovery/brick" }
                    ]
                }
            ],

            "/security/": [
                {
                    text: "Security",
                    items: [
                        { text: "What the tweaks leave on your car", link: "/security/" },
                        { text: "Old guides and dead links", link: "/security/link-safety" }
                    ]
                }
            ],

            "/reference/": [
                {
                    text: "Reference",
                    items: [
                        { text: "How to read this site", link: "/reference/" },
                        { text: "Sources", link: "/reference/sources" },
                        { text: "File inventory", link: "/reference/inventory" },
                        { text: "Open questions", link: "/reference/open-questions" },
                        { text: "Glossary", link: "/reference/glossary" },
                        { text: "What has changed", link: "/reference/changelog" }
                    ]
                }
            ]
        },

        outline: { level: [2, 3], label: "On this page" },

        editLink: undefined,

        footer: {
            message: "Community research. Unofficial and unaffiliated with Mazda, FCA, Fiat or " +
                "Abarth. Every procedure here can damage your car — read the risks first.",
            copyright: "Content under CC BY-SA 4.0 · code under Apache 2.0"
        },

        docFooter: { prev: "Previous", next: "Next" }
    },

    // Vite 5 still hands SCSS to SASS through the legacy JS API, which emits a deprecation notice per
    // file — around fifty lines per build, enough to bury the output we actually check. Asking for the
    // modern compiler changes nothing about the CSS; `vitest.config.ts` does the same.
    vite: {
        plugins: [sourceIndex()],
        css: { preprocessorOptions: { scss: { api: "modern-compiler" } } }
    }
});

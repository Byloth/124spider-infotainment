// https://vitepress.dev/guide/custom-theme
//
import { h } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";

import PageDate from "./components/PageDate.vue";
import PedalBar from "./components/PedalBar.vue";

import "./style.css";

// `extends` shallow-merges this object over the default theme, except `enhanceApp`,
// which is chained (the default theme's runs first, then ours).
//
// Defining a `Layout` REPLACES the default one, so it only ever wraps it and fills a
// slot. Slot names are in VitePress's documentation.
//
export default {
    extends: DefaultTheme,
    // Pages import the components they use from their own `<script lang="ts" setup>` block, even the ones
    // that are everywhere: it keeps each page's bundle to what it shows.
    Layout: () => h(DefaultTheme.Layout, null, {
        "doc-after": () => h(PageDate),
        "layout-bottom": () => h(PedalBar)
    }),

    enhanceApp: () =>
    {
        if (typeof window === "undefined") { return; }

        // The page a reader opens first comes with a light script that relies on the HTML already being there. Coming
        // back to it needs the full one, and without signal that fails: the procedure they had on the screen a moment
        // ago is gone. So it is fetched while there is signal.
        window.addEventListener("load", () =>
        {
            const light = document.querySelector<HTMLLinkElement>("link[rel=modulepreload][href$=\".lean.js\"]");
            if (light === null) { return; }

            // No signal already: nothing to do about it, and the page on the screen is not affected.
            import(/* @vite-ignore */ light.href.replace(".lean.js", ".js")).catch(() => undefined);
        });

        // A closed entry prints as its title only, which for the failure catalogue means a list of faults without a
        // single fix. The ones opened here are closed again afterwards.
        let opened: HTMLDetailsElement[] = [];
        window.addEventListener("beforeprint", () =>
        {
            opened = [...document.querySelectorAll<HTMLDetailsElement>(".vp-doc details:not([open])")];
            for (const entry of opened) { entry.open = true; }
        });
        window.addEventListener("afterprint", () =>
        {
            for (const entry of opened) { entry.open = false; }
        });
    }

} satisfies Theme;

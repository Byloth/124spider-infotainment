// https://vitepress.dev/guide/custom-theme
//
import { h } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";

import PedalBar from "./components/PedalBar.vue";

import "./style.css";

// `extends` shallow-merges this object over the default theme, except `enhanceApp`,
// which is chained (the default theme's runs first, then ours).
//
// Defining a `Layout` REPLACES the default one, so it only ever wraps it and fills a
// slot. Slot names are listed in CLAUDE.md.
//
export default {
    extends: DefaultTheme,
    // Pages import the components they use from their own `<script lang="ts" setup>` block, even the ones
    // that are everywhere: it keeps each page's bundle to what it shows.
    Layout: () => h(DefaultTheme.Layout, null, { "layout-bottom": () => h(PedalBar) })

} satisfies Theme;

<script lang="ts" setup>
    import { useData } from "vitepress";
    import { computed } from "vue";

    import type { Edition } from "../../build/edition";

    // Takes the place of the theme's own "Last updated", which is empty until a script fills it in and writes the date
    // in the reader's format: 03/04 is two different days. This one is the same for everybody, on paper too, and names
    // the edition, so that a printout or a quotation can be matched with the text it came from.
    const { frontmatter, theme } = useData<{ edition: Edition }>();

    // Undefined for a page that has never been committed.
    const changed = computed(() => (frontmatter.value.changed ? new Date(frontmatter.value.changed) : undefined));
    const inWords = (date: Date): string =>
        date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
</script>

<template>
    <p class="page-date">
        <template v-if="changed">
            Page changed on <time :datetime="changed.toISOString()">{{ inWords(changed) }}</time> ·
        </template>
        edition of {{ inWords(new Date(theme.edition.date)) }}, <code>{{ theme.edition.commit }}</code>
    </p>
</template>

<style lang="scss" scoped>
.page-date
{
    margin: 24px 0 0;
    color: var(--vp-c-text-2);
    font-size: 14px;
    line-height: 24px;

    code { font-family: var(--vp-font-family-mono); font-size: 13px; }
}
</style>

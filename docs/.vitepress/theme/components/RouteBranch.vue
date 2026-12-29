<script lang="ts" setup>
    import { computed } from "vue";

    import type { Route } from "../../data/types";
    import { useProfile } from "../../logic/profile";
    import { ROUTE_LABELS } from "../../logic/route";

    const props = defineProps<{
        /** Which routes this block applies to. */
        routes: Route[];
        title?: string;
    }>();

    // `route` is undefined on the server, without JavaScript and for a car the site knows nothing about.
    // Nothing is marked then, and in no case is a block hidden or faded: a reader must never be shown a
    // procedure they cannot read.
    const { route } = useProfile();

    const heading = computed(() =>
        props.title ?? props.routes.map((r) => ROUTE_LABELS[r]).join(" · "));
</script>

<template>
    <section class="route-branch" :class="{ other: route && !routes.includes(route) }">
        <header>
            <h3>{{ heading }}</h3>
            <span v-if="route && routes.includes(route)" class="tag good">your route</span>
            <span v-else-if="route" class="tag">not your route</span>
        </header>

        <div class="body">
            <slot></slot>
        </div>
    </section>
</template>

<style lang="scss" scoped>
.route-branch
{
    margin: 16px 0;
    padding: 16px;

    border: 1px solid var(--vp-c-divider);
    border-radius: 12px;

    transition: border-color .25s;

    // Said by the badge and the border. Fading the block would fade the warnings inside it too.
    &.other { border-style: dashed; }
}

header
{
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: baseline;
    margin-bottom: 8px;

    h3
    {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        line-height: 24px;
    }
}

.body :deep(> :first-child) { margin-top: 0; }
.body :deep(> :last-child) { margin-bottom: 0; }

// The summaries to copy are wide, and the block has its own padding: keep them inside it.
.body :deep(div[class*="language-"]) { margin-right: 0; margin-left: 0; border-radius: 8px; }
</style>

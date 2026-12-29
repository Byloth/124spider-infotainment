<script lang="ts" setup>
    import { useStorage } from "@vueuse/core";
    import { computed, onMounted, ref, useTemplateRef } from "vue";

    import { readTicks, staleSince } from "../../logic/ticks";
    import type { Ticks } from "../../logic/ticks";

    const props = defineProps<{
        /** Stable id — the ticks are remembered against it across reloads. */
        id: string;
    }>();

    // The steps are the page's own numbered lists, written in Markdown inside the slot. A second list to tick,
    // below them, meant doing each step in one place and recording it in another. So the boxes are added to the
    // steps themselves, once the page is running. Without JavaScript there is nothing to remember a tick, and
    // the steps are simply steps.
    const root = useTemplateRef<HTMLElement>("root");

    const ticks = useStorage<Ticks>(`124spider:steps:${props.id}`, { done: [], at: null }, undefined, {
        serializer: { read: readTicks, write: JSON.stringify }
    });

    const boxes = ref<HTMLInputElement[]>([]);
    const opened = Date.now();
    const stale = computed(() => (boxes.value.length > 0 && ticks.value.done.length > 0 ?
        staleSince(ticks.value, opened) :
        undefined));

    const show = (): void =>
    {
        for (const box of boxes.value) { box.checked = ticks.value.done.includes(box.value); }
    };

    const clear = (): void =>
    {
        ticks.value = { done: [], at: null };
        show();
    };

    onMounted(() =>
    {
        const lists = [...root.value!.querySelectorAll<HTMLOListElement>(":scope > ol")];

        boxes.value = lists.flatMap((list) => [...list.children].map((step, i) =>
        {
            const number = String(list.start + i);
            const box = document.createElement("input");

            box.type = "checkbox";
            box.value = number;
            box.className = "tick";
            box.setAttribute("aria-label", `Step ${number} done`);
            step.classList.add("tickable");
            step.prepend(box);

            return box;
        }));
        show();
    });

    const changed = (event: Event): void =>
    {
        if (!(event.target instanceof HTMLInputElement) || !event.target.classList.contains("tick")) { return; }

        ticks.value = { done: boxes.value.filter((b) => b.checked).map((b) => b.value), at: Date.now() };
    };
</script>

<template>
    <div ref="root"
         class="tick-steps"
         @change="changed">
        <p v-if="stale" class="stale">
            The ticks below are from {{ stale }}. If this is a new attempt,
            <button type="button" @click="clear">
                start again
            </button>.
        </p>

        <slot></slot>
    </div>
</template>

<style lang="scss" scoped>
.stale
{
    padding: 12px 16px;
    border-radius: 8px;
    background-color: var(--vp-c-bg-soft);
    font-size: 14px;

    button { color: var(--vp-c-brand-1); font-weight: 600; text-decoration: underline; cursor: pointer; }
}

// The boxes are added by the script above, so they carry no scope attribute.
.tick-steps :deep(.tickable) { position: relative; }

.tick-steps :deep(.tick)
{
    float: right;
    width: 24px;
    height: 24px;
    margin: 2px 0 8px 12px;
    cursor: pointer;
}

.tick-steps :deep(.tickable:has(> .tick:checked))::marker { color: var(--vp-c-tip-1); }
</style>

<script lang="ts" setup>
    import { useStorage } from "@vueuse/core";
    import { computed, ref } from "vue";

    import { useReady } from "../../logic/profile";
    import { readTicks, staleSince } from "../../logic/ticks";
    import type { Ticks } from "../../logic/ticks";

    const props = defineProps<{
        /** Stable id — the ticks are remembered against it across reloads. */
        id: string;
        items: string[];
    }>();

    // This gets used in the car, mid-procedure, with the phone locking and the page reloading. Losing the
    // ticks at that moment is worse than not offering them.
    const ticks = useStorage<Ticks>(`124spider:checklist:${props.id}`, { done: [], at: null }, undefined, {
        serializer: { read: readTicks, write: JSON.stringify }
    });

    const ready = useReady();

    const isDone = (item: string): boolean => ready.value && ticks.value.done.includes(item);
    const done = computed(() => props.items.filter(isDone).length);

    const toggle = (item: string): void =>
    {
        ticks.value = {
            done: isDone(item) ? ticks.value.done.filter((i) => i !== item) : [...ticks.value.done, item],
            at: Date.now()
        };
    };

    // Ticks from another day belong to another flash: "Pedal pressed" must not greet the next one already done.
    const opened = Date.now();
    const stale = computed(() => (ready.value && done.value > 0 ? staleSince(ticks.value, opened) : undefined));

    const undo = ref<Ticks | null>(null);
    const clear = (): void =>
    {
        undo.value = ticks.value;
        ticks.value = { done: [], at: null };
    };
    const restore = (): void =>
    {
        if (undo.value !== null) { ticks.value = undo.value; }
        undo.value = null;
    };
</script>

<template>
    <div class="checklist">
        <p v-if="stale" class="stale">
            These ticks are from {{ stale }}. If this is a new attempt,
            <button type="button" @click="clear">
                start again
            </button>.
        </p>

        <ul>
            <li v-for="item in items" :key="item">
                <label>
                    <input type="checkbox"
                           :checked="isDone(item)"
                           @change="toggle(item)" />
                    <span :class="{ done: isDone(item) }">{{ item }}</span>
                </label>
            </li>
        </ul>

        <p v-if="ready" class="progress">
            <span role="status">{{ done }} of {{ items.length }} done</span>
            <button v-if="done > 0"
                    type="button"
                    @click="clear">
                Clear
            </button>
            <button v-else-if="undo"
                    type="button"
                    @click="restore">
                Undo clear
            </button>
        </p>
    </div>
</template>

<style lang="scss" scoped>
.checklist
{
    margin: 16px 0;
    padding: 16px;

    border-radius: 12px;
    background-color: var(--vp-c-bg-soft);
}

.stale { margin: 0 0 12px; font-size: 14px; line-height: 22px; }

ul { margin: 0; padding: 0; list-style: none; }
li { margin: 0; }

label
{
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 8px 0;

    cursor: pointer;
    line-height: 24px;
}

input
{
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    margin: 2px 0 0;
}

.done { color: var(--vp-c-text-2); text-decoration: line-through; }

.progress
{
    display: flex;
    gap: 16px;
    align-items: center;
    margin: 8px 0 0;

    color: var(--vp-c-text-2);
    font-size: 14px;
    font-weight: 600;
}

button
{
    color: var(--vp-c-brand-1);
    cursor: pointer;
    font-weight: 600;
    line-height: 32px;
    text-decoration: underline;
}
</style>

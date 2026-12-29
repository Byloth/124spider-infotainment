<script lang="ts" setup>
    // The timer everywhere else: a bar at the bottom of every page while it runs. It owns what must not stop when
    // the reader leaves step 2, that is the alarm, the wake lock and the tab title.

    import { useIntervalFn, useWakeLock } from "@vueuse/core";
    import { computed, onUnmounted, watch } from "vue";

    import { soundAlarm, prepareAlarm } from "../../logic/pedal-alarm";
    import { formatSpan } from "../../logic/pedal-timer";
    import { usePedalTimer } from "../../logic/use-pedal-timer";

    const { status, dueAt, press, stop } = usePedalTimer();
    const { request, release } = useWakeLock();

    const running = computed(() => status.value.phase !== "idle");
    const late = computed(() => status.value.phase === "overdue" || status.value.phase === "power-may-be-cut");

    // The browser drops the lock whenever the page is hidden; `useWakeLock` asks again when it comes back.
    watch(running, async (now) =>
    {
        if (!now) { return release(); }

        // Refused on a low battery, among other reasons. The page already says not to rely on it alone.
        try { await request("screen"); }
        catch { /* nothing to do */ }
    });

    const alarm = useIntervalFn(soundAlarm, 6000, { immediate: false, immediateCallback: true });
    watch(late, (now) => (now ? alarm.resume() : alarm.pause()));

    // The title is what a reader sees of a tab that is not in front.
    let title: string | undefined;
    const restore = (): void =>
    {
        if (title !== undefined) { document.title = title; }
        title = undefined;
    };
    watch(late, (now) =>
    {
        if (!now) { return restore(); }

        title = document.title;
        document.title = "PRESS THE PEDAL NOW";
    });
    onUnmounted(restore);

    const pressed = (): void =>
    {
        prepareAlarm();
        press();
    };
</script>

<template>
    <!-- Nothing at all until the timer runs, which on the server it never does. -->
    <aside v-if="status.phase !== 'idle'"
           class="pedal-bar"
           :class="{ late }"
           aria-label="Pedal timer">
        <p :role="late ? 'alert' : undefined">
            <template v-if="status.phase === 'counting'">
                Next pedal press by <strong>{{ dueAt }}</strong>
                <span class="span">({{ formatSpan(status.remaining, "up") }})</span>
            </template>
            <strong v-else>Press the pedal now</strong>
        </p>
        <button type="button"
                class="primary"
                @click="pressed">
            Pedal pressed
        </button>
        <button type="button" @click="stop">
            Stop
        </button>
    </aside>
</template>

<style lang="scss" scoped>
.pedal-bar
{
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 25;

    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    justify-content: center;
    padding: 10px 16px calc(10px + env(safe-area-inset-bottom, 0px));

    border-top: 1px solid var(--vp-c-divider);
    background-color: var(--vp-c-bg-elv);

    transition: border-color .25s, background-color .25s;

    &.late
    {
        border-color: var(--vp-c-danger-1);
        // The soft red is translucent: over the page it would let the text behind show through.
        background: linear-gradient(var(--vp-c-danger-soft), var(--vp-c-danger-soft)), var(--vp-c-bg-elv);

        strong { color: var(--vp-c-danger-1); }
    }
}

p { margin: 0; font-size: 15px; line-height: 24px; }

.span { color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }

button
{
    padding: 0 16px;

    border: 1px solid var(--vp-c-border);
    border-radius: 20px;

    background: none;
    color: var(--vp-c-text-1);
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    line-height: 38px;

    transition: color .25s, border-color .25s, background-color .25s;

    &.primary
    {
        border-color: transparent;
        background-color: var(--vp-c-brand-3);
        color: var(--vp-c-white);
    }
}

@media print { .pedal-bar { display: none; } }
</style>

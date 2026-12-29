/**
 * The running timer: the stored due time, a clock that ticks, and the two actions.
 *
 * Two components use it at once, the large face on step 2 and the bar at the bottom of every page. They share
 * nothing but the stored due time, which `useStorage` keeps equal within the page and across tabs, so neither can
 * disagree with the other for more than a second.
 */

import { useEventListener, useIntervalFn, useStorage } from "@vueuse/core";
import { computed, onMounted, ref } from "vue";
import type { ComputedRef } from "vue";

import { nextPress, pedalStatus } from "./pedal-timer";
import type { PedalStatus } from "./pedal-timer";

export interface UsePedalTimer
{
    /** `idle` until mounted, so the server renders a timer that is not running. */
    status: ComputedRef<PedalStatus>;
    /** The clock time of the next press, like `14:35`. It stays true even if this page freezes. */
    dueAt: ComputedRef<string>;
    /** The pedal was pressed just now: twenty minutes from this moment. Also starts the timer. */
    press: () => void;
    stop: () => void;
}

export const usePedalTimer = (): UsePedalTimer =>
{
    const due = useStorage<number | null>("124spider:pedal-due", null, undefined, {
        serializer: {
            read: (raw) => Number.parseInt(raw, 10),
            write: (value) => String(value)
        }
    });

    const ready = ref(false);
    const now = ref(0);
    const look = (): void => { now.value = Date.now(); };

    onMounted(() =>
    {
        look();
        ready.value = true;
        // Coming back to a page that was asleep: show the truth at once, not after the next tick.
        useEventListener(document, "visibilitychange", look);
        useEventListener(window, "pageshow", look);
    });
    useIntervalFn(look, 1000);

    return {
        status: computed(() => ready.value ? pedalStatus(due.value, now.value) : { phase: "idle" }),
        dueAt: computed(() => due.value === null ?
            "" :
            new Date(due.value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })),
        press: () =>
        {
            look();
            due.value = nextPress(now.value);
        },
        stop: () => { due.value = null; }
    };
};

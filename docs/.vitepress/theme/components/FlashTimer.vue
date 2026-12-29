<script lang="ts" setup>
    // The large face of the timer, on step 2. The alarm, the wake lock and the tab title belong to `PedalBar`,
    // which is on every page: the countdown has to go on when the reader looks something up elsewhere.

    import { computed, onMounted, ref } from "vue";

    import { formatSpan } from "../../logic/pedal-timer";
    import { prepareAlarm } from "../../logic/pedal-alarm";
    import { usePedalTimer } from "../../logic/use-pedal-timer";

    const { status, dueAt, press, stop } = usePedalTimer();

    const ready = ref(false);
    const staysAwake = ref(true);
    onMounted(() =>
    {
        ready.value = true;
        staysAwake.value = "wakeLock" in navigator;
    });

    const running = computed(() => status.value.phase !== "idle");
    const late = computed(() => status.value.phase === "overdue" || status.value.phase === "power-may-be-cut");

    const pressed = (): void =>
    {
        prepareAlarm();
        press();
    };
</script>

<template>
    <div class="flash-timer">
        <div class="custom-block warning">
            <p class="custom-block-title">
                An aid, not a guarantee
            </p>
            <p>
                <strong>A locked phone or a hidden tab may not alert you at all.</strong> Set an alarm on
                something else as well. A missed pedal press during the reinstall is how units die.
            </p>
        </div>

        <p v-if="!ready" class="no-script">
            This timer needs JavaScript. Set a 20-minute alarm on your phone instead, and set it again after every
            pedal press.
        </p>

        <template v-else>
            <div class="face" :class="{ late }">
                <template v-if="status.phase === 'idle'">
                    <span class="clock">20:00</span>
                    <span class="label">press the pedal, then start</span>
                </template>
                <template v-else-if="status.phase === 'counting'">
                    <span class="clock">{{ formatSpan(status.remaining, "up") }}</span>
                    <span class="label">next press by <strong>{{ dueAt }}</strong></span>
                </template>
                <template v-else>
                    <span class="now">Press the pedal now</span>
                    <span class="label">due at {{ dueAt }}, {{ formatSpan(status.late) }} ago</span>
                    <strong v-if="status.phase === 'power-may-be-cut'" class="label">
                        The car may already have cut the power
                    </strong>
                </template>
            </div>

            <div class="actions">
                <button type="button"
                        class="primary"
                        @click="pressed">
                    {{ running ? "Pedal pressed" : "Start" }}
                </button>
                <button v-if="running"
                        type="button"
                        @click="stop">
                    Stop
                </button>
            </div>

            <p v-if="running && !staysAwake" class="no-script">
                This browser cannot keep the screen on. Set the phone so that it does not lock by itself.
            </p>
        </template>
    </div>
</template>

<style lang="scss" scoped>
.flash-timer { margin: 16px 0; }

.face
{
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 24px;
    margin: 16px 0;

    border: 1px solid var(--vp-c-bg-soft);
    border-radius: 12px;

    background-color: var(--vp-c-bg-soft);

    transition: color .25s, border-color .25s, background-color .25s;

    &.late
    {
        border-color: var(--vp-c-danger-1);
        background-color: var(--vp-c-danger-soft);
    }
}

.clock
{
    font-family: var(--vp-font-family-mono);
    font-size: 40px;
    font-weight: 600;
    line-height: 1.2;
}

.label
{
    color: var(--vp-c-text-2);
    font-size: 13px;
}

.now
{
    color: var(--vp-c-danger-1);
    font-size: 28px;
    font-weight: 700;
    line-height: 1.3;
    text-align: center;
}

.no-script
{
    margin: 12px 0;
    color: var(--vp-c-text-2);
    font-size: 14px;
}

.actions
{
    display: flex;
    gap: 8px;

    button
    {
        padding: 0 20px;

        border: 1px solid var(--vp-c-border);
        border-radius: 20px;

        background: none;
        color: var(--vp-c-text-1);
        cursor: pointer;
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        line-height: 38px;

        transition: color .25s, border-color .25s, background-color .25s;

        &:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }

        &.primary
        {
            border-color: transparent;
            background-color: var(--vp-c-brand-3);
            color: var(--vp-c-white);

            &:hover { background-color: var(--vp-c-brand-2); color: var(--vp-c-white); }
        }
    }
}
</style>

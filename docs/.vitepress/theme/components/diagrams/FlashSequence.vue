<script lang="ts" setup>
    // Why the order matters, and where the unit dies.
    //
    // The failsafe package rewrites the bootloader and the updater; the reinstall package rewrites the
    // operating system. From the end of the first to the end of the second the unit has nothing complete to
    // start. The danger zone therefore contains the whole reinstall: ending it where the reinstall begins says
    // the opposite of what is true.
    //
    // Drawn top to bottom, so that the text can be read at the width of a phone.
</script>

<template>
    <figure class="diagram narrow">
        <svg viewBox="0 0 420 520"
             role="img"
             aria-labelledby="fs-title fs-desc">
            <title id="fs-title">The two-file flash sequence, and the stretch where losing power is fatal</title>
            <desc id="fs-desc">
                The failsafe package is installed first and replaces the bootloader and updater. The reinstall
                package follows and replaces the operating system. From the end of the first to the end of the
                second the unit has no complete system to boot, so losing power anywhere in that stretch kills
                it. The danger ends only when the reinstall has finished.
            </desc>

            <rect x="40"
                  y="10"
                  width="340"
                  height="88"
                  rx="12"
                  class="step" />
            <text x="210"
                  y="38"
                  class="name">1 · failsafe.up</text>
            <text x="210"
                  y="60"
                  class="detail">about 7 MB, about 8 minutes</text>
            <text x="210"
                  y="80"
                  class="detail">replaces the bootloader and updater</text>

            <path d="M 210 100 L 210 118"
                  class="flow"
                  marker-end="url(#fs-arrow)" />

            <rect x="16"
                  y="122"
                  width="388"
                  height="234"
                  rx="12"
                  class="danger-zone" />
            <text x="210"
                  y="150"
                  class="bad strong">Danger: no complete system to boot</text>
            <text x="210"
                  y="174"
                  class="bad">The old system no longer matches </text>
            <text x="210"
                  y="193"
                  class="bad">the new boot files.</text>

            <path d="M 210 204 L 210 222"
                  class="flow"
                  marker-end="url(#fs-arrow)" />

            <rect x="40"
                  y="226"
                  width="340"
                  height="88"
                  rx="12"
                  class="step" />
            <text x="210"
                  y="254"
                  class="name">2 · reinstall.up</text>
            <text x="210"
                  y="276"
                  class="detail">0.9–2.3 GB, 27–40 minutes</text>
            <text x="210"
                  y="296"
                  class="detail">replaces the operating system</text>

            <text x="210"
                  y="340"
                  class="bad strong">Do not switch off until it has finished</text>

            <path d="M 210 358 L 210 376"
                  class="flow"
                  marker-end="url(#fs-arrow)" />

            <rect x="110"
                  y="380"
                  width="200"
                  height="48"
                  rx="12"
                  class="step done" />
            <text x="210"
                  y="410"
                  class="name">done: 70.00.100A</text>

            <text x="210"
                  y="464"
                  class="pedal">Press the clutch or brake before each Install </text>
            <text x="210"
                  y="486"
                  class="pedal">and every 20 minutes. </text>
            <text x="210"
                  y="508"
                  class="pedal">The car cuts the power at 25.</text>

            <defs>
                <marker id="fs-arrow"
                        viewBox="0 0 10 10"
                        refX="9"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" class="marker" />
                </marker>
            </defs>
        </svg>

        <figcaption>
            <p>
                The failsafe package goes first and replaces the bootloader and the updater itself. The
                reinstall package follows with the operating system. From the end of the first until the
                reinstall has finished, the unit is set up to boot something that is not fully written yet. A
                power cut anywhere in that stretch leaves it unable to start either the old system or the new
                one.
            </p>
            <p>
                During a flash, the sign of it is a black screen with the radio still playing, and the knob and
                touchscreen dead. It cannot be recovered from the driver's seat.
            </p>
        </figcaption>
    </figure>
</template>

<style lang="scss" scoped>
.step
{
    fill: var(--vp-c-bg-soft);
    stroke: var(--vp-c-divider);
    stroke-width: 1;

    &.done { stroke: var(--vp-c-tip-1); }
}

.name { fill: var(--vp-c-text-1); font-size: 17px; font-weight: 700; text-anchor: middle; }
.detail { fill: var(--vp-c-text-2); font-size: 15px; text-anchor: middle; }

.danger-zone
{
    fill: var(--vp-c-danger-soft);
    stroke: var(--vp-c-danger-1);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
}

.bad
{
    fill: var(--vp-c-danger-1);
    font-size: 15px;
    text-anchor: middle;

    &.strong { font-weight: 700; }
}

.pedal { fill: var(--vp-c-warning-1); font-size: 15px; font-weight: 700; text-anchor: middle; }

.flow { stroke: var(--vp-c-text-3); stroke-width: 2; }
.marker { fill: var(--vp-c-text-3); }
</style>

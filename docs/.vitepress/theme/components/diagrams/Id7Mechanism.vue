<script lang="ts" setup>
    // Two doors. The first is Mazda's and was closed in 59.00.502; the second is the one ID7 leaves behind it. Drawn
    // together because every guide runs them into one, and then cannot say why ID7 must be installed first.

    // A trailing space on every line but the last: tspans run together, and a screen reader would say "withthe".
    const LANES = [
        {
            y: 44,
            title: "Before 59.00.502: Mazda's own door",
            closed: "closed by 59.00.502",
            boxes: [
                { name: "the stick", lines: ["a signed JCI package, and ", "CMD_LINE=sh …/tweaks.sh"] },
                { name: "the unit", lines: ["checks the signature: good. ", "Reads the command"] },
                { name: "as root", lines: ["tweaks.sh runs. ", "It can install ID7"] }
            ]
        },
        {
            y: 206,
            title: "Afterwards: the door ID7 leaves behind",
            closed: "deleted by 70.00.335",
            boxes: [
                { name: "the stick", lines: ["any stick with the line ", "CMD_LINE=…"] },
                { name: "ID7's scripts", lines: ["notice the stick and read ", "the line. No signature"] },
                { name: "as root", lines: ["the command runs"] }
            ]
        }
    ];
</script>

<template>
    <figure class="diagram">
        <svg viewBox="0 0 900 340"
             role="img"
             aria-labelledby="id7-title id7-desc">
            <title id="id7-title">How a USB stick runs a script, before 59.00.502 and with ID7</title>
            <desc id="id7-desc">
                Before 59.00.502 the unit accepts a signed diagnostic package from the stick and runs the command
                written beside it. That is how ID7 gets installed. Afterwards ID7's own scripts notice any stick, read
                the command directly and run it, with no signature involved.
            </desc>

            <g v-for="lane in LANES" :key="lane.title">
                <text x="24"
                      :y="lane.y - 14"
                      class="lane">{{ lane.title }}</text>
                <text x="876"
                      :y="lane.y - 14"
                      class="closed">{{ lane.closed }}</text>

                <g v-for="(b, i) in lane.boxes" :key="b.name">
                    <rect :x="24 + i * 300"
                          :y="lane.y"
                          width="252"
                          height="96"
                          rx="12"
                          :class="['box', { root: b.name === 'as root' }]" />
                    <text :x="150 + i * 300"
                          :y="lane.y + 30"
                          class="name">{{ b.name }}</text>
                    <text :x="150 + i * 300"
                          :y="lane.y + 56"
                          class="detail">
                        <tspan v-for="(line, j) in b.lines"
                               :key="line"
                               :x="150 + i * 300"
                               :dy="j === 0 ? 0 : 19">{{ line }}</tspan>
                    </text>
                    <path v-if="i < 2"
                          :d="`M ${280 + i * 300} ${lane.y + 48} L ${318 + i * 300} ${lane.y + 48}`"
                          class="flow"
                          marker-end="url(#id7-arrow)" />
                </g>
            </g>

            <defs>
                <marker id="id7-arrow"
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
                <strong>Before 59.00.502</strong> the unit accepts a genuine Johnson Controls diagnostic package from a
                stick, because its signature is good, and runs the command written in the file beside it. That
                command can install ID7.
            </p>
            <p>
                <strong>With ID7 installed</strong> the unit no longer has to accept anything. ID7's scripts notice
                every
                stick, read the command line themselves and run it. That works until 70.00.335 deletes them.
            </p>
        </figcaption>
    </figure>
</template>

<style lang="scss" scoped>
.lane { fill: var(--vp-c-text-1); font-size: 16px; font-weight: 700; }
.closed { fill: var(--vp-c-text-2); font-size: 14px; text-anchor: end; }

.box
{
    fill: var(--vp-c-bg-soft);
    stroke: var(--vp-c-divider);
    stroke-width: 1;

    &.root { stroke: var(--vp-c-danger-1); }
}

.name { fill: var(--vp-c-text-1); font-size: 15px; font-weight: 700; text-anchor: middle; }
.detail { fill: var(--vp-c-text-2); font-size: 14px; text-anchor: middle; }

.flow { stroke: var(--vp-c-text-3); stroke-width: 2; }
.marker { fill: var(--vp-c-text-3); }
</style>

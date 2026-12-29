<script lang="ts" setup>
    // The three ways to regain tweak access, against what each one leaves installed: the project's own finding as a
    // picture. Stacked rather than side by side, so that the text can be read at the width of a phone.

    // Lines are broken by hand because SVG has no text wrapping. Every line but the last keeps a trailing space: tspans
    // run together, so without it a screen reader, and the clipboard, read "Mazda'sown".
    const ROUTES = [
        {
            name: "ID7, from a USB stick",
            when: "Installed before 59.00.502",
            leaves: ["Three root accounts, open SSH settings ", "and an open firewall, until removed"],
            stays: true
        },
        {
            name: "Serial console",
            when: "59.00.502 to 70.00.352, dashboard apart",
            leaves: ["The same: it installs ID7"],
            stays: true
        },
        {
            name: "The mp3 method",
            when: "Confirmed on 70.00.100, 74.00.311 and 324",
            leaves: ["Nothing. One session only"],
            stays: false
        }
    ];
</script>

<template>
    <figure class="diagram narrow">
        <svg viewBox="0 0 420 430"
             role="img"
             aria-labelledby="rc-title rc-desc">
            <title id="rc-title">The three tweak routes, and what each leaves on the car</title>
            <desc id="rc-desc">
                ID7 from USB and the serial console both leave three root accounts, open SSH settings and an open
                firewall. The mp3 method leaves nothing.
            </desc>

            <g v-for="(r, i) in ROUTES" :key="r.name">
                <rect x="10"
                      :y="8 + i * 140"
                      width="400"
                      height="128"
                      rx="12"
                      :class="['card', { stays: r.stays }]" />
                <text x="28"
                      :y="38 + i * 140"
                      class="name">{{ r.name }}</text>
                <text x="28"
                      :y="60 + i * 140"
                      class="when">{{ r.when }}</text>
                <text x="28"
                      :y="90 + i * 140"
                      class="label">Leaves behind</text>
                <text :x="28"
                      :y="110 + i * 140"
                      :class="['leaves', r.stays ? 'bad' : 'good']">
                    <tspan v-for="(line, j) in r.leaves"
                           :key="line"
                           x="28"
                           :dy="j === 0 ? 0 : 17">{{ line }}</tspan>
                </text>
            </g>
        </svg>

        <figcaption>
            <p>
                Two of the three routes leave a permanent way into the car: three accounts with root privileges whose
                passwords are published in every copy of the package, SSH settings that accept them, and a firewall that
                lets them through. They survive firmware updates by design, up to 70.00.335.
            </p>
            <p>
                The mp3 method leaves none of that. Where both work, it is the <em>less</em> invasive option,
                which is the opposite of how the guides put it.
            </p>
        </figcaption>
    </figure>
</template>

<style lang="scss" scoped>
.card
{
    fill: var(--vp-c-bg-soft);
    stroke: var(--vp-c-divider);
    stroke-width: 1;

    &.stays { stroke: var(--vp-c-danger-1); }
}

.name { fill: var(--vp-c-text-1); font-size: 17px; font-weight: 700; }
.when,
.label { fill: var(--vp-c-text-2); font-size: 15px; }

.leaves
{
    font-size: 15px;
    font-weight: 600;

    &.bad { fill: var(--vp-c-danger-1); }
    &.good { fill: var(--vp-c-tip-1); }
}
</style>

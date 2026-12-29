<script lang="ts" setup>
    import { computed, ref } from "vue";

    import { FIRMWARE } from "../../data/firmware";
    import type { FirmwareRoute } from "../../data/firmware";
    import type { Support } from "../../data/types";
    import { firmwareFor } from "../../logic/lookup";
    import { inMarket, useMarketFilter } from "../../logic/market-filter";
    import { useProfile } from "../../logic/profile";
    import { parseVersion } from "../../logic/version";
    import MarketFilter from "./MarketFilter.vue";
    import SourceCite from "./SourceCite.vue";

    const { profile, ready } = useProfile();
    const { market, fromSavedCar } = useMarketFilter();

    const search = ref("");

    // On the server and with no filter, every row. Filtering is an aid; the full matrix is always reachable.
    const rows = computed(() =>
    {
        const needle = search.value.trim().toLowerCase();

        return FIRMWARE.filter((f) => inMarket(f.markets, market.value) &&
            (needle === "" || `${f.label} ${f.notes}`.toLowerCase().includes(needle)));
    });

    const yours = computed(() =>
    {
        const parsed = !ready.value || profile.value.version === null ? undefined : parseVersion(profile.value.version);

        return parsed === undefined ? undefined : firmwareFor(parsed.version)?.id;
    });

    /** Confidence is rendered as words, never as colour alone. */
    const describe = ({ available, confidence }: Support | FirmwareRoute): string =>
    {
        if (available === "unknown") { return "no report"; }

        const base = available ? "yes" : "no";
        switch (confidence)
        {
            case "single-report": return `${base} ⚠️ one report only`;
            case "contradictory": return `${base} ❓ sources disagree`;
            default: return base;
        }
    };

    const METHODS: Record<FirmwareRoute["method"], string> = {
        "serial": "Serial console",
        "id7v2-at-install": "ID7 v2 over serial, during the flash",
        "mp3": "mp3 method",
        "downgrade-first": "Downgrade first"
    };
</script>

<template>
    <div class="firmware-matrix">
        <div class="table-controls">
            <label for="fw-search">Search</label>
            <input id="fw-search"
                   v-model="search"
                   type="search"
                   placeholder="version or keyword"
                   :disabled="!ready" />

            <MarketFilter id="fw-market"
                          v-model="market"
                          :from-saved-car="fromSavedCar" />

            <span class="count" role="status">{{ rows.length }} of {{ FIRMWARE.length }}</span>
        </div>

        <table class="data-table stack" role="table">
            <thead>
                <tr role="row">
                    <th role="columnheader">
                        Version
                    </th>
                    <th role="columnheader">
                        Markets
                    </th>
                    <th role="columnheader">
                        CarPlay / AA
                    </th>
                    <th role="columnheader">
                        USB tweaks
                    </th>
                    <th role="columnheader">
                        ID7 survives
                    </th>
                    <th role="columnheader">
                        Other ways in
                    </th>
                </tr>
            </thead>
            <!-- One body per version: its facts, then a full-width row for the words. -->
            <tbody v-for="f in rows"
                   :id="`fw-${f.id}`"
                   :key="f.id"
                   :class="{ target: f.communityTarget, yours: f.id === yours }">
                <tr role="row">
                    <td role="cell">
                        <strong>{{ f.label }}</strong>
                        <span v-if="f.communityTarget" class="tag good">the target</span>
                        <span v-if="f.pointOfNoReturn" class="tag danger">
                            point of no return {{ f.pointOfNoReturn }}
                        </span>
                        <span v-if="f.id === yours" class="tag">your car</span>
                    </td>
                    <td role="cell" data-label="Markets">
                        {{ f.markets === "all" ? "all" : f.markets.join(", ") }}
                    </td>
                    <td role="cell" data-label="CarPlay / AA">
                        {{ describe(f.carplay) }}
                    </td>
                    <td role="cell" data-label="USB tweaks">
                        {{ describe(f.usbTweaksOutOfTheBox) }}
                    </td>
                    <td role="cell" data-label="ID7 survives">
                        {{ describe(f.id7v1Survives) }}
                    </td>
                    <td role="cell" data-label="Other ways in">
                        <template v-if="f.otherRoutes.length === 0">
                            —
                        </template>
                        <div v-for="r in f.otherRoutes" :key="r.method">
                            {{ METHODS[r.method] }}: {{ describe(r) }}
                        </div>
                    </td>
                </tr>
                <tr role="row">
                    <td role="cell"
                        colspan="6"
                        class="notes">
                        {{ f.notes }}
                        <template v-for="s in [f.carplay, f.usbTweaksOutOfTheBox, f.id7v1Survives, ...f.otherRoutes]">
                            <template v-if="s.note">
                                {{ "method" in s ? ` ${METHODS[s.method]}: ` : " " }}{{ s.note }}
                            </template>
                        </template>
                        <SourceCite :ids="f.sourceIds.join(',')" />
                    </td>
                </tr>
            </tbody>
        </table>

        <p v-if="rows.length === 0" class="table-note">
            No version matches that filter. Clear the search to see all {{ FIRMWARE.length }}.
        </p>
    </div>
</template>

<style lang="scss" scoped>
.firmware-matrix { margin: 16px 0; }

tbody tr:first-child td { border-bottom: 0; }

.notes { padding-top: 0; color: var(--vp-c-text-2); }

.target { background-color: var(--vp-c-tip-soft); }
.yours { outline: 2px solid var(--vp-c-brand-1); outline-offset: -2px; }
</style>

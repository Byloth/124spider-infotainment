<script lang="ts" setup>
    import type { MarketChoice } from "../../logic/market-filter";
    import { useReady } from "../../logic/profile";

    defineProps<{
        /** Distinguishes the labels when a page has more than one table. */
        id: string;
        /** The choice came from the reader's saved car, not from the reader: say so, and offer the way out. */
        fromSavedCar: boolean;
    }>();

    const market = defineModel<MarketChoice>({ required: true });
    const ready = useReady();
</script>

<template>
    <label :for="id">Market</label>
    <select :id="id"
            v-model="market"
            :disabled="!ready">
        <option value="all">
            All
        </option>
        <option value="NA">
            NA
        </option>
        <option value="EU">
            EU
        </option>
        <option value="ADR">
            ADR (4A)
        </option>
        <option value="JP">
            JP
        </option>
    </select>
    <span v-if="fromSavedCar && market !== 'all'" class="from-car">
        {{ market }}, from your saved car ·
        <button type="button" @click="market = 'all'">show all</button>
    </span>
</template>

<style lang="scss" scoped>
.from-car
{
    color: var(--vp-c-text-2);
    font-size: 14px;

    button
    {
        padding: 4px 0;
        color: var(--vp-c-brand-1);
        cursor: pointer;
        font-size: 14px;
        text-decoration: underline;
    }
}
</style>

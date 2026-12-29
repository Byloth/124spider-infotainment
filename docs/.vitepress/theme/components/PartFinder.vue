<script lang="ts" setup>
    import { computed } from "vue";

    import { PARTS } from "../../data/parts";
    import { inMarket, useMarketFilter } from "../../logic/market-filter";
    import MarketFilter from "./MarketFilter.vue";

    // On the server, and until a market is chosen, every market's parts are listed. Buying the wrong cable set is
    // recoverable; not knowing it exists is not.
    const { market, fromSavedCar } = useMarketFilter();
    const rows = computed(() => PARTS.filter((p) => inMarket(p.markets, market.value)));
</script>

<template>
    <div class="part-finder">
        <div class="table-controls">
            <MarketFilter id="part-market"
                          v-model="market"
                          :from-saved-car="fromSavedCar" />
            <span class="count">{{ rows.length }} of {{ PARTS.length }}</span>
        </div>

        <table class="data-table stack" role="table">
            <thead>
                <tr role="row">
                    <th role="columnheader">
                        Part
                    </th>
                    <th role="columnheader">
                        Number
                    </th>
                    <th role="columnheader">
                        Markets
                    </th>
                    <th role="columnheader">
                        Price seen
                    </th>
                </tr>
            </thead>
            <!-- One body per part, so that the description gets a full-width line of its own. -->
            <tbody v-for="p in rows"
                   :id="`part-${p.id}`"
                   :key="p.id">
                <tr role="row">
                    <td role="cell">
                        <strong>{{ p.label }}</strong>
                    </td>
                    <td role="cell" data-label="Number">
                        <code>{{ p.partNumber }}</code>
                        <div v-if="p.supersededBy" class="meta">
                            superseded by {{ p.supersededBy }}
                        </div>
                    </td>
                    <td role="cell" data-label="Markets">
                        {{ p.markets === "all" ? "all" : p.markets.join(", ") }}
                    </td>
                    <td role="cell" data-label="Price seen">
                        <div v-for="price in p.prices ?? []" :key="price.amount + price.asOf">
                            {{ price.amount }}
                            <span class="meta">
                                ({{ price.note ? `${price.note}, ` : "" }}{{ price.market }}, {{ price.asOf }})
                            </span>
                        </div>
                        <template v-if="!p.prices">
                            —
                        </template>
                    </td>
                </tr>
                <tr v-if="p.notes || p.contents" role="row">
                    <td role="cell"
                        colspan="4"
                        class="more">
                        {{ p.notes }}
                        <ul v-if="p.contents">
                            <li v-for="item in p.contents" :key="item">
                                {{ item }}
                            </li>
                        </ul>
                    </td>
                </tr>
            </tbody>
        </table>

        <p class="table-note">
            Prices are observations, not quotes: each carries the date it was recorded, and some go back
            to 2018.
        </p>
    </div>
</template>

<style lang="scss" scoped>
.part-finder { margin: 16px 0; }

tbody tr:not(:last-child) td { border-bottom: 0; }

.more
{
    padding-top: 0;
    color: var(--vp-c-text-2);

    ul { margin: 4px 0 0; padding-left: 18px; list-style: disc; }
}

.meta { color: var(--vp-c-text-2); font-size: 13px; }
</style>

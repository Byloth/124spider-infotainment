/**
 * The market filter of the tables.
 *
 * It starts from the reader's saved car, because that is what they usually want, but it is a visible choice of its own:
 * "all" means every row, whatever the site remembers. The tables used to fall back to the saved market when nothing was
 * chosen, so a menu that said "All" hid rows without a word.
 */

import { onMounted, ref } from "vue";
import type { Ref } from "vue";

import type { Market } from "../data/types";

import { useProfile } from "./profile";

export type MarketChoice = Market | "all";

/** Whether something for `markets` belongs in a table filtered to `choice`. No market means it applies everywhere. */
export const inMarket = (markets: readonly Market[] | "all" | undefined, choice: MarketChoice): boolean =>
    choice === "all" || markets === undefined || markets === "all" || markets.includes(choice);

export const useMarketFilter = (): { market: Ref<MarketChoice>, fromSavedCar: Ref<boolean> } =>
{
    const { profile } = useProfile();

    const market = ref<MarketChoice>("all");
    const fromSavedCar = ref(false);

    // After mount, so that the server renders every row.
    onMounted(() =>
    {
        if (profile.value.market === null) { return; }

        market.value = profile.value.market;
        fromSavedCar.value = true;
    });

    return { market, fromSavedCar };
};

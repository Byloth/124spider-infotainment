/**
 * What the site remembers about the reader's car.
 *
 * One composable, one `localStorage` key, consumed by every component that adapts itself. It is
 * deliberately the *only* shared state about the car: a store would add an SSR hydration problem for no
 * gain, and VitePress already owns routing.
 *
 * ## The rule this file exists to serve
 *
 * With JavaScript disabled — or in the moment before hydration — every page must still show every route
 * and every market. So `ready` starts `false` and only becomes `true` after mount. Components gate their
 * *personalisation* on `ready`, never their content: until then they render the neutral,
 * show-everything state, which is also exactly what ends up in the server-rendered HTML.
 *
 * Getting this wrong produces two failures at once: a hydration mismatch, and a page that hides
 * safety-critical information from a reader whose browser did not run our JavaScript.
 *
 * The decisions themselves are in `advice.ts` and `profile-shape.ts`, which need neither Vue nor a browser.
 */

import { useStorage } from "@vueuse/core";
import { computed, onMounted, ref } from "vue";
import type { ComputedRef, Ref } from "vue";

import type { Route } from "../data/types";
import { adviceFor, routeOf } from "./advice";
import type { Advice } from "./advice";
import { emptyProfile, readProfile } from "./profile-shape";
import type { Profile } from "./profile-shape";

export interface UseProfile
{
    profile: Ref<Profile>;
    /** False until mounted. Gate personalisation on this, never content. */
    ready: Ref<boolean>;
    advice: ComputedRef<Advice>;
    /** The applicable procedure, or undefined while we do not know enough. */
    route: ComputedRef<Route | undefined>;
    reset: () => void;
}

/** False on the server and until the page is mounted: the gate for anything that needs JavaScript to work. */
export const useReady = (): Ref<boolean> =>
{
    const ready = ref(false);
    onMounted(() => { ready.value = true; });

    return ready;
};

export const useProfile = (): UseProfile =>
{
    // VueUse returns the default when `window` is absent, so this is safe to call during SSR. The serializer
    // is also the guard against a damaged or outdated profile, from this tab or another one.
    const profile = useStorage<Profile>("124spider:profile", emptyProfile(), undefined, {
        serializer: { read: readProfile, write: JSON.stringify }
    });

    const ready = useReady();

    return {
        profile: profile,
        ready: ready,
        advice: computed(() => adviceFor(profile.value)),
        route: computed(() => ready.value ? routeOf(profile.value) : undefined),
        reset: () => { profile.value = emptyProfile(); }
    };
};

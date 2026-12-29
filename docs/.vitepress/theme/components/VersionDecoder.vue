<script lang="ts" setup>
    import { computed, onMounted, ref, watch } from "vue";

    import type { Market } from "../../data/types";
    import { firmwareFor, neighbours } from "../../logic/lookup";
    import { useProfile } from "../../logic/profile";
    import { ROUTE_LABELS, routeFor } from "../../logic/route";
    import { formatVersion, parseVersion } from "../../logic/version";

    const props = defineProps<{
        /**
         * Inside the wizard, which gives the route itself: the version is taken as soon as it reads as one, and nothing
         * here repeats or anticipates the answer.
         */
        embedded?: boolean;
    }>();

    const { profile, ready } = useProfile();

    const explanation = `${import.meta.env.BASE_URL}firmware/regions#the-on-screen-string`;

    const input = ref("");
    const parsed = computed(() => (input.value.trim() === "" ? undefined : parseVersion(input.value)));
    const entry = computed(() => (parsed.value === undefined ? undefined : firmwareFor(parsed.value.version)));
    const near = computed(() => (parsed.value === undefined ? {} : neighbours(parsed.value.version)));

    const route = computed(() => (parsed.value === undefined ?
        undefined :
        routeFor(parsed.value.version, ready.value ? profile.value.id7 : "unknown")));

    const assumption = computed(() => (ready.value && profile.value.id7 === "yes" ?
        "with ID7 installed, as you said" :
        "assuming ID7 is not installed"));

    const NAVIGATION = { N: "NNG / iGO", M: "Matsukone (Japan)" };

    // The string names the market, so it answers that question too, unless the reader has already answered it. What was
    // filled in here can be corrected from here; what the reader chose cannot, and a disagreement is shown to them.
    let filledIn: Market | null = null;
    const remember = (): void =>
    {
        profile.value.version = parsed.value?.raw ?? null;

        const market = parsed.value?.market;
        if (market === undefined || (profile.value.market !== null && profile.value.market !== filledIn)) { return; }

        profile.value.market = market;
        filledIn = market;
    };

    onMounted(() =>
    {
        if (props.embedded) { input.value = profile.value.version ?? ""; }
    });
    watch(parsed, () => (props.embedded ? remember() : undefined));
</script>

<template>
    <div class="version-decoder">
        <p v-if="!ready" class="hint">
            Decoding a version needs JavaScript. Without it, compare your string with
            <a :href="explanation">the explanation of its parts</a> on the regions page.
        </p>

        <label for="vd-input">Type what your car shows, or a firmware filename</label>
        <input id="vd-input"
               v-model="input"
               type="text"
               placeholder="70.00.100A EU N"
               autocomplete="off"
               autocapitalize="characters"
               spellcheck="false"
               :disabled="!ready" />
        <p class="hint">
            On the car: Home → Settings → System → About → Version information
        </p>

        <div v-if="input.trim() !== '' && parsed === undefined" class="custom-block warning">
            <p class="custom-block-title">
                Not recognised
            </p>
            <p>
                It should read like <code>70.00.100A EU N</code>: three numbers, sometimes a letter, then the market and
                the navigation engine. If the market is not one this guide knows, the decoder refuses rather than
                guesses, because pointing you at another region's firmware would be worse than saying nothing.
            </p>
        </div>

        <template v-if="parsed">
            <dl class="result">
                <div><dt>Version</dt><dd>{{ parsed.version }}</dd></div>
                <div><dt>Revision</dt><dd>{{ parsed.revision ?? "none" }}</dd></div>
                <div><dt>Market</dt><dd>{{ parsed.market ?? "not stated" }}</dd></div>
                <div v-if="parsed.file">
                    <dt>Package</dt><dd>{{ parsed.file }}</dd>
                </div>
                <div v-else>
                    <dt>Navigation</dt><dd>{{ parsed.navProtocol ? NAVIGATION[parsed.navProtocol] : "not stated" }}</dd>
                </div>
                <div v-if="!parsed.file">
                    <dt>The car writes</dt><dd><code>{{ formatVersion(parsed) }}</code></dd>
                </div>
                <div v-if="route && !embedded">
                    <dt>Route</dt>
                    <dd>
                        {{ ROUTE_LABELS[route] }}
                        <span class="assumed">{{ assumption }}</span>
                    </dd>
                </div>
            </dl>

            <p v-if="entry" class="notes">
                {{ entry.notes }}
                <strong v-if="entry.pointOfNoReturn" class="pnr">
                    This is point of no return {{ entry.pointOfNoReturn }}.
                </strong>
            </p>
            <div v-else class="custom-block warning">
                <p class="custom-block-title">
                    This site has no information about {{ parsed.version }}
                </p>
                <p>
                    No source it has read mentions this build, so it gives no route.
                    <template v-if="near.below">
                        The nearest documented build below it is {{ near.below.label }}<template v-if="near.above">
                            , and above it {{ near.above.label }}
                        </template>.
                    </template>
                    Check the number on the car's screen first.
                </p>
            </div>

            <button v-if="!embedded"
                    type="button"
                    class="remember"
                    @click="remember">
                {{ profile.version === parsed.raw ? "Saved on this device" : "Remember this version on this device" }}
            </button>
        </template>
    </div>
</template>

<style lang="scss" scoped>
.version-decoder { margin: 16px 0; }

label
{
    display: block;
    margin-bottom: 6px;
    font-size: 14px;
    font-weight: 600;
}

input
{
    width: 100%;
    max-width: 420px;
    padding: 8px 12px;

    border: 1px solid var(--vp-c-border);
    border-radius: 8px;

    background-color: var(--vp-c-bg);
    color: var(--vp-c-text-1);
    font-family: var(--vp-font-family-mono);
    font-size: 16px;
}

.hint,
.notes
{
    margin: 6px 0 0;
    color: var(--vp-c-text-2);
    font-size: 14px;
    line-height: 22px;
}

.result
{
    margin: 16px 0 12px;
    padding: 12px 16px;

    border-radius: 12px;
    background-color: var(--vp-c-bg-soft);

    div
    {
        display: flex;
        flex-wrap: wrap;
        gap: 0 12px;
        padding: 4px 0;
    }

    dt
    {
        flex: 0 0 120px;
        color: var(--vp-c-text-2);
        font-size: 14px;
    }

    dd
    {
        flex: 1 1 160px;
        margin: 0;
        font-size: 14px;
        font-weight: 600;
    }
}

.assumed { display: block; color: var(--vp-c-text-2); font-weight: 400; }
.pnr { color: var(--vp-c-danger-1); }

.remember
{
    margin-top: 12px;
    padding: 6px 20px;

    border: 1px solid transparent;
    border-radius: 20px;

    background-color: var(--vp-c-brand-3);
    color: var(--vp-c-white);
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    line-height: 26px;

    transition: background-color .25s;

    &:hover { background-color: var(--vp-c-brand-2); }
}
</style>

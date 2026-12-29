<script lang="ts" setup>
    // Asks the questions and shows the answer. What the answer *is* comes whole from `advice.ts`, which is tested over
    // every car: nothing here decides anything.

    import { computed, ref, watch } from "vue";

    import { useProfile } from "../../logic/profile";
    import VersionDecoder from "./VersionDecoder.vue";

    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    const { profile, ready, advice, reset } = useProfile();

    // "I do not know" is an answer to the question and not a value of the profile: the market stays unset, and the
    // version string, which names it, can still fill it in.
    const marketUnknown = ref(false);
    watch(() => profile.value.market, (market) => { marketUnknown.value &&= market === null; });

    const MARKETS = [
        { value: "NA", label: "North America" },
        { value: "EU", label: "Europe, UK" },
        { value: "ADR", label: "Australia, Middle East, Asia-Pacific, South Africa, South America (4A)" },
        { value: "JP", label: "Japan" }

    ] as const;

    const asked = computed(() => profile.value.display !== "3-inch");

    // A new decoder after "start again", so that its field empties with the rest.
    const round = ref(0);
    const startAgain = (): void =>
    {
        marketUnknown.value = false;
        round.value += 1;
        reset();
    };
</script>

<template>
    <div class="route-wizard">
        <!--
            VitePress's `ClientOnly` renders `null` before mount and supports no fallback slot, so the no-JavaScript
            message is rendered here instead, gated on `ready`. Without it the whole wizard would be absent from the
            server-rendered HTML, which is the failure the progressive-enhancement rule exists to prevent.
        -->
        <p v-if="!ready" class="fallback">
            These questions need JavaScript. Without it, read the full route table further down the
            page — every route is there, and none of them is hidden behind this wizard.
        </p>

        <template v-else>
            <fieldset>
                <legend>1 · Which display does your car have?</legend>
                <label><input id="rw-7"
                              v-model="profile.display"
                              type="radio"
                              value="7-inch" /> 7-inch touchscreen</label>
                <label><input id="rw-3"
                              v-model="profile.display"
                              type="radio"
                              value="3-inch" /> 3-inch strip</label>
            </fieldset>

            <template v-if="asked">
                <fieldset>
                    <legend>2 · What version is on it now?</legend>
                    <VersionDecoder :key="round" embedded />
                </fieldset>

                <fieldset>
                    <legend>3 · Which market is the car from?</legend>
                    <label v-for="m in MARKETS"
                           :key="m.value"
                           class="wide">
                        <input v-model="profile.market"
                               type="radio"
                               :value="m.value" /> {{ m.label }}
                    </label>
                    <label class="wide">
                        <input type="radio"
                               name="rw-market-unknown"
                               :checked="marketUnknown"
                               @change="marketUnknown = true; profile.market = null" /> I do not know
                    </label>
                    <p v-if="marketUnknown" class="help">
                        The car says it: type the whole string above, letters included. The two characters after
                        the number are the market.
                    </p>
                </fieldset>

                <fieldset>
                    <legend>4 · Was ID7 ever installed?</legend>
                    <label><input v-model="profile.id7"
                                  type="radio"
                                  value="yes" /> Yes, I am certain</label>
                    <label><input v-model="profile.id7"
                                  type="radio"
                                  value="no" /> No</label>
                    <label><input v-model="profile.id7"
                                  type="radio"
                                  value="unknown" /> I do not know</label>
                </fieldset>

                <fieldset>
                    <legend>5 · Is the CarPlay hub already fitted?</legend>
                    <label><input v-model="profile.hubFitted"
                                  type="radio"
                                  :value="true" /> Yes</label>
                    <label><input v-model="profile.hubFitted"
                                  type="radio"
                                  :value="false" /> No</label>
                </fieldset>
            </template>

            <!-- The answer in one line for screen readers: the block below is too long to be read out each time. -->
            <p class="visually-hidden" role="status">
                {{ advice.kind === "route" ? `Your route: ${advice.title}` : "No route yet. See the box below." }}
            </p>

            <section class="result">
                <template v-if="advice.kind === 'incomplete'">
                    <h2>Your route will appear here</h2>
                    <p>Still needed: {{ advice.missing.join(", ") }}.</p>
                </template>

                <div v-else-if="advice.kind === 'ineligible'" class="custom-block danger">
                    <p class="custom-block-title">
                        This car cannot be upgraded
                    </p>
                    <p>The 3-inch display is different hardware. Nothing else on this site applies to it.</p>
                </div>

                <div v-else-if="advice.kind === 'japan'" class="custom-block danger">
                    <p class="custom-block-title">
                        This guide does not cover Japanese cars
                    </p>
                    <p>
                        No source this project has found documents this upgrade on one. Do not flash another
                        market's files instead. <a :href="`${base}/firmware/regions#the-region-codes`">Why</a>
                    </p>
                </div>

                <div v-else-if="advice.kind === 'market-conflict'" class="custom-block danger">
                    <p class="custom-block-title">
                        Your answers disagree about the market
                    </p>
                    <p>
                        You chose {{ advice.stated }}, but the version string says {{ advice.inVersion }}. The files
                        must match the car, so none are listed until this is settled. Trust the car's screen,
                        unless someone has already flashed another market's firmware onto it.
                    </p>
                </div>

                <div v-else-if="advice.kind === 'unknown-version'" class="custom-block warning">
                    <p class="custom-block-title">
                        No route for {{ advice.version }}
                    </p>
                    <p>
                        No source this site has read mentions that build, so it does not guess.
                        <a :href="`${base}/firmware/`">The version matrix</a> has every build it knows.
                    </p>
                </div>

                <template v-else>
                    <h2>{{ advice.title }}</h2>

                    <div v-for="w in advice.warnings"
                         :key="w"
                         class="custom-block warning">
                        <p>{{ w }}</p>
                    </div>

                    <p v-if="advice.ways.length > 1">
                        There are {{ advice.ways.length }} ways, the least invasive first. The sources do not
                        settle on one.
                    </p>

                    <section v-for="way in advice.ways"
                             :key="way.title"
                             class="way">
                        <h3>{{ way.title }}</h3>
                        <p v-if="way.evidence" class="evidence">
                            {{ way.evidence }}
                        </p>
                        <ul>
                            <li v-for="f in way.files" :key="f.filename">
                                <code>{{ f.filename }}</code>
                                <span v-if="f.note" class="note">{{ f.note }}</span>
                                <code v-if="f.sha256" class="sha">{{ f.sha256 }}</code>
                            </li>
                        </ul>
                    </section>

                    <p><a :href="`${base}${advice.next.link}`"><strong>{{ advice.next.text }} →</strong></a></p>
                </template>

                <button type="button"
                        class="reset"
                        @click="startAgain">
                    Start again and forget my car
                </button>
            </section>
        </template>
    </div>
</template>

<style lang="scss" scoped>
// The questions replace one line of text when the page wakes up. Reserving most of their height keeps what follows
// from jumping under the reader's thumb.
.route-wizard { min-height: 760px; margin: 16px 0; }

.fallback { color: var(--vp-c-text-2); }

fieldset
{
    margin: 0 0 16px;
    padding: 12px 16px;

    border: 1px solid var(--vp-c-divider);
    border-radius: 12px;

    legend
    {
        padding: 0 8px;
        font-size: 15px;
        font-weight: 600;
    }

    > label
    {
        display: inline-flex;
        gap: 8px;
        align-items: baseline;
        margin-right: 20px;

        cursor: pointer;
        font-size: 15px;
        line-height: 32px;

        &.wide { display: flex; margin-right: 0; line-height: 24px; padding: 4px 0; }
    }

    .version-decoder { margin: 4px 0; }
}

.help { margin: 4px 0 0; color: var(--vp-c-text-2); font-size: 14px; line-height: 22px; }

.result
{
    padding: 16px;
    border-radius: 12px;
    background-color: var(--vp-c-bg-soft);

    > h2 { margin: 0 0 8px; font-size: 18px; line-height: 26px; }
    > p { margin: 8px 0; }
    > .custom-block { margin: 8px 0; }
}

.way
{
    margin: 16px 0;
    padding-top: 12px;
    border-top: 1px solid var(--vp-c-divider);

    h3 { margin: 0; font-size: 15px; line-height: 24px; }
    ul { margin: 8px 0 0; padding-left: 20px; }
    li { font-size: 14px; line-height: 22px; }
}

.evidence { margin: 4px 0 0; color: var(--vp-c-text-2); font-size: 14px; line-height: 22px; }
.note { display: block; color: var(--vp-c-text-2); }
.sha { display: block; font-size: 11px; line-height: 18px; word-break: break-all; }

.reset
{
    margin-top: 8px;
    padding: 0 16px;

    border: 1px solid var(--vp-c-border);
    border-radius: 20px;

    background: none;
    color: var(--vp-c-text-2);
    cursor: pointer;
    font-size: 14px;
    line-height: 36px;

    transition: color .25s, border-color .25s;

    &:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
}
</style>

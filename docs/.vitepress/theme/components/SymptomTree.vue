<script lang="ts" setup>
    import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";

    import SourceCite from "./SourceCite.vue";

    import { FAILURES } from "../../data/failures";
    import type { FailurePhase } from "../../data/types";
    import { useReady } from "../../logic/profile";

    const phase = ref<FailurePhase | "">("");

    // In the reader's order: what can go wrong first, what can go wrong last. The ids double as anchors,
    // so a page can link straight to a group.
    const PHASES: { value: FailurePhase, label: string }[] = [
        { value: "during-flash", label: "During the firmware flash" },
        { value: "after-flash", label: "After the flash" },
        { value: "after-tweaks", label: "After installing tweaks" },
        { value: "hardware", label: "After the hardware install" }
    ];

    // Grouped rather than flat: someone looking for their fault knows *when* it happened before they know
    // what it is called. Unfiltered — which is also the server-rendered, no-JS state — shows every group.
    const groups = computed(() => PHASES
        .filter((p) => phase.value === "" || p.value === phase.value)
        .map((p) => ({ ...p, rows: FAILURES.filter((f) => f.phase === p.value) }))
        .filter((g) => g.rows.length > 0));

    // The pages link to single entries. A link that lands on a closed box, or on nothing because a filter hides
    // it, reads as a broken link: open the entry and bring it into view.
    const openTarget = async (): Promise<void> =>
    {
        const id = decodeURIComponent(location.hash.slice(1));
        if (!FAILURES.some((f) => f.id === id)) { return; }

        phase.value = "";
        await nextTick();

        const entry = document.getElementById(id);
        if (!(entry instanceof HTMLDetailsElement)) { return; }

        entry.open = true;
        entry.scrollIntoView();
    };
    onMounted(() =>
    {
        void openTarget();
        window.addEventListener("hashchange", openTarget);
    });
    onUnmounted(() => window.removeEventListener("hashchange", openTarget));

    const ready = useReady();

    const shown = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0));
    const bench = computed(() => groups.value
        .flatMap((g) => g.rows)
        .filter((f) => f.bench === true).length);
</script>

<template>
    <div class="symptom-tree">
        <div class="table-controls">
            <label for="sym-phase">When did it happen?</label>
            <select id="sym-phase"
                    v-model="phase"
                    :disabled="!ready">
                <option value="">
                    Any time
                </option>
                <option v-for="p in PHASES"
                        :key="p.value"
                        :value="p.value">
                    {{ p.label }}
                </option>
            </select>

            <span class="count">{{ shown }} of {{ FAILURES.length }}</span>
        </div>

        <p v-if="bench > 0" class="brick-note">
            {{ bench }} of these are marked <em>bench</em>: owners needed a flash programmer or another unit.
        </p>

        <section v-for="g in groups"
                 :id="`phase-${g.value}`"
                 :key="g.value"
                 class="group">
            <!-- A real heading, so screen-reader heading navigation reaches each group. It carries no id,
                 so VitePress's outline leaves it out. -->
            <h3 class="group-title">
                {{ g.label }}
            </h3>

            <details v-for="f in g.rows"
                     :id="f.id"
                     :key="f.id"
                     class="failure">
                <summary>
                    {{ f.symptom }}
                    <span class="tag" :class="{ danger: f.severity === 'brick', warn: f.severity === 'serious' }">
                        {{ f.severity }}
                    </span>
                    <span v-if="f.bench" class="tag">bench</span>
                </summary>

                <p class="label">
                    Likely causes
                </p>
                <ul>
                    <li v-for="(c, i) in f.causes" :key="i">
                        {{ c }}
                    </li>
                </ul>

                <p class="label">
                    What to do
                </p>
                <ul>
                    <li v-for="(x, i) in f.fixes" :key="i">
                        {{ x }}
                    </li>
                </ul>

                <p v-if="f.caveat" class="caveat">
                    {{ f.caveat }}
                </p>

                <p class="sources">
                    Sources<SourceCite :ids="f.sourceIds.join(',')" />
                </p>
            </details>
        </section>
    </div>
</template>

<style lang="scss" scoped>
.symptom-tree { margin: 16px 0; }

.brick-note { margin: 0 0 12px; color: var(--vp-c-text-2); font-size: 14px; }

.group-title { margin: 24px 0 8px; }

.failure
{
    margin-bottom: 8px;
    padding: 12px 16px;
    scroll-margin-top: 80px;

    border: 1px solid var(--vp-c-divider);
    border-radius: 8px;

    // Where a link brought the reader.
    &:target { border-color: var(--vp-c-brand-1); }

    summary
    {
        cursor: pointer;
        font-weight: 600;
        line-height: 24px;
    }

    ul { margin: 0; padding-left: 20px; font-size: 15px; line-height: 24px; }
}

.label { margin: 12px 0 4px; font-size: 14px; font-weight: 600; }

.sources,
.caveat { margin: 12px 0 0; color: var(--vp-c-text-2); font-size: 14px; line-height: 22px; }
</style>

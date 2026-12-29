<script lang="ts" setup>
    import { computed, ref } from "vue";

    import { ARTIFACTS, statusOf } from "../../data/files";
    import type { Artifact } from "../../data/files";
    import { inMarket, useMarketFilter } from "../../logic/market-filter";
    import { useReady } from "../../logic/profile";
    import MarketFilter from "./MarketFilter.vue";

    // One block per file rather than a table: a SHA-256 is 64 characters, and in a column it broke into eleven lines.

    const ready = useReady();
    const { market, fromSavedCar } = useMarketFilter();

    const kind = ref<Artifact["kind"] | "">("");
    const status = ref<ReturnType<typeof statusOf>["id"] | "">("");

    // What a reader needs first comes first.
    const KINDS: { value: Artifact["kind"], label: string }[] = [
        { value: "firmware", label: "Firmware" },
        { value: "tweak", label: "Tweak packages" },
        { value: "bundle", label: "Bundles" },
        { value: "document", label: "Documents" }
    ];
    const STATUSES = [...new Map(ARTIFACTS.map((a) => [statusOf(a).id, statusOf(a)])).values()];

    const groups = computed(() => KINDS
        .map((k) => ({
            ...k,
            files: ARTIFACTS.filter((a) => a.kind === k.value &&
                (kind.value === "" || a.kind === kind.value) &&
                (status.value === "" || statusOf(a).id === status.value) &&
                inMarket(a.market === undefined ? undefined : [a.market], market.value))
        }))
        .filter((g) => g.files.length > 0));
    const shown = computed(() => groups.value.reduce((n, g) => n + g.files.length, 0));

    const said = ref("");
    const copied = ref<string | null>(null);
    const copy = async (file: Artifact): Promise<void> =>
    {
        try
        {
            await navigator.clipboard.writeText(file.sha256);
            copied.value = file.sha256;
            said.value = `Copied the SHA-256 of ${file.filename}`;
        }
        catch
        {
            copied.value = null;
            said.value = "The browser refused to copy. Select the hash by hand.";
        }
        setTimeout(() => { copied.value = null; }, 2000);
    };

    const size = (bytes: number): string =>
        (bytes >= 1024 * 1024 ?
            `${(bytes / (1024 * 1024)).toFixed(1)} MB` :
            `${(bytes / 1024).toFixed(0)} KB`);
</script>

<template>
    <div class="hash-table">
        <dl class="legend">
            <div v-for="s in STATUSES" :key="s.id">
                <dt><span class="tag" :class="{ good: s.id === 'verified' }">{{ s.label }}</span></dt>
                <dd>{{ s.meaning }}</dd>
            </div>
        </dl>

        <div class="table-controls">
            <label for="hash-kind">Kind</label>
            <select id="hash-kind"
                    v-model="kind"
                    :disabled="!ready">
                <option value="">
                    All
                </option>
                <option v-for="k in KINDS"
                        :key="k.value"
                        :value="k.value">
                    {{ k.label }}
                </option>
            </select>

            <label for="hash-status">Status</label>
            <select id="hash-status"
                    v-model="status"
                    :disabled="!ready">
                <option value="">
                    All
                </option>
                <option v-for="s in STATUSES"
                        :key="s.id"
                        :value="s.id">
                    {{ s.label }}
                </option>
            </select>

            <MarketFilter id="hash-market"
                          v-model="market"
                          :from-saved-car="fromSavedCar" />

            <span class="count">{{ shown }} of {{ ARTIFACTS.length }}</span>
        </div>

        <p class="said" role="status">
            {{ said }}
        </p>

        <section v-for="g in groups" :key="g.value">
            <h3>{{ g.label }}</h3>
            <article v-for="a in g.files"
                     :id="`file-${a.filename}`"
                     :key="a.path">
                <p class="name">
                    <strong>{{ a.filename }}</strong>
                    <span class="tag" :class="{ good: statusOf(a).id === 'verified' }">{{ statusOf(a).label }}</span>
                </p>
                <p class="meta">
                    {{ [a.market, a.version, size(a.bytes)].filter(Boolean).join(" · ") }}
                    <template v-if="a.scan === 'too-large'">
                        · too large for any scanner
                    </template>
                    <template v-if="a.scan === 'flagged'">
                        · flagged by a scanner
                    </template>
                </p>
                <p class="hash">
                    <code>{{ a.sha256 }}</code>
                    <button v-if="ready"
                            type="button"
                            @click="copy(a)">
                        {{ copied === a.sha256 ? "Copied" : "Copy" }}
                    </button>
                </p>
            </article>
        </section>

        <p v-if="shown === 0" class="table-note">
            No file matches those filters. Set them to All to see every one.
        </p>
    </div>
</template>

<style lang="scss" scoped>
.hash-table { margin: 16px 0; }

.legend
{
    margin: 0 0 16px;

    div { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-bottom: 8px; }
    dt { flex: 0 0 150px; }
    dt .tag { margin-left: 0; }
    dd { flex: 1 1 260px; margin: 0; color: var(--vp-c-text-2); font-size: 14px; line-height: 22px; }
}

.said { margin: 0; min-height: 22px; color: var(--vp-c-text-2); font-size: 14px; line-height: 22px; }

h3 { margin: 16px 0 0; font-size: 17px; }

article
{
    padding: 12px 0;
    border-bottom: 1px solid var(--vp-c-divider);

    p { margin: 0; line-height: 24px; }
}

.name { font-size: 15px; overflow-wrap: anywhere; }
.meta { color: var(--vp-c-text-2); font-size: 14px; }

.hash
{
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    align-items: center;

    code { font-size: 12px; line-height: 20px; word-break: break-all; }

    button
    {
        padding: 0 12px;

        border: 1px solid var(--vp-c-border);
        border-radius: 20px;

        color: var(--vp-c-text-1);
        cursor: pointer;
        font-size: 13px;
        line-height: 28px;

        transition: color .25s, border-color .25s;

        &:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
    }
}
</style>

<script lang="ts" setup>
    import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";

    import { isHostile } from "../../data/links";
    import { aliasesOf, SOURCES } from "../../data/sources";
    import type { SourceCategory } from "../../data/sources";
    import type { Trust } from "../../data/types";
    import { useReady } from "../../logic/profile";

    const ready = useReady();

    const search = ref("");
    const category = ref<SourceCategory | "">("");
    const trust = ref<Trust | "">("");
    const problemsOnly = ref(false);

    // Every citation on the site lands on its row. A filter must not hide the row somebody was sent to.
    const showTarget = async (): Promise<void> =>
    {
        const id = decodeURIComponent(location.hash.slice(1));
        if (!SOURCES.some((s) => s.id === id)) { return; }

        search.value = "";
        category.value = "";
        trust.value = "";
        problemsOnly.value = false;
        await nextTick();
        document.getElementById(id)?.scrollIntoView();
    };
    onMounted(() =>
    {
        void showTarget();
        window.addEventListener("hashchange", showTarget);
    });
    onUnmounted(() => window.removeEventListener("hashchange", showTarget));

    const CATEGORIES: { value: SourceCategory, label: string }[] = [
        { value: "official", label: "Official / OEM" },
        { value: "forum-124spider", label: "124spider.org" },
        { value: "forum-mazda3revolution", label: "mazda3revolution" },
        { value: "forum-other", label: "Other forums" },
        { value: "blog-ameridan", label: "Ameridan's blog" },
        { value: "blog-other", label: "Other blogs" },
        { value: "github", label: "GitHub / tools" },
        { value: "firmware-distribution", label: "Firmware distribution" },
        { value: "hardware-vendor", label: "Hardware vendors" },
        { value: "video", label: "Videos" }
    ];

    const hostOf = (url: string): string => new URL(url).hostname;

    // By code, which is how somebody holding a printed page looks one up.
    const BY_ID = [...SOURCES].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));

    const rows = computed(() =>
    {
        const needle = search.value.trim().toLowerCase();

        return BY_ID.filter((s) =>
        {
            if (category.value !== "" && s.category !== category.value) { return false; }
            if (trust.value !== "" && s.trust !== trust.value) { return false; }
            if (problemsOnly.value && s.status === "alive") { return false; }
            if (needle === "") { return true; }

            return s.id.toLowerCase().includes(needle) ||
                s.title.toLowerCase().includes(needle) ||
                s.summary.toLowerCase().includes(needle);
        });
    });
</script>

<template>
    <div class="source-table">
        <div class="table-controls">
            <label for="src-search">Search</label>
            <input id="src-search"
                   v-model="search"
                   type="search"
                   placeholder="id, title or summary"
                   :disabled="!ready" />

            <label for="src-category">Category</label>
            <select id="src-category"
                    v-model="category"
                    :disabled="!ready">
                <option value="">
                    All
                </option>
                <option v-for="c in CATEGORIES"
                        :key="c.value"
                        :value="c.value">
                    {{ c.label }}
                </option>
            </select>

            <label for="src-trust">Trust</label>
            <select id="src-trust"
                    v-model="trust"
                    :disabled="!ready">
                <option value="">
                    All
                </option>
                <option v-for="g in (['A', 'B', 'C', 'D'] as const)"
                        :key="g"
                        :value="g">
                    {{ g }}
                </option>
            </select>

            <label for="src-problems" class="checkbox">
                <input id="src-problems"
                       v-model="problemsOnly"
                       type="checkbox"
                       :disabled="!ready" />
                Only sources with a problem
            </label>

            <span class="count">{{ rows.length }} of {{ SOURCES.length }}</span>
        </div>

        <table class="data-table stack" role="table">
            <thead>
                <tr role="row">
                    <th role="columnheader">
                        ID
                    </th>
                    <th role="columnheader">
                        Source
                    </th>
                    <th role="columnheader">
                        Status
                    </th>
                    <th role="columnheader">
                        Trust
                    </th>
                    <th role="columnheader">
                        Summary
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="s in rows"
                    :id="s.id"
                    :key="s.id"
                    role="row">
                    <td role="cell" class="id">
                        {{ s.id }}
                        <span v-for="a in aliasesOf(s)"
                              :id="a"
                              :key="a"
                              class="alias">{{ a }}</span>
                    </td>
                    <td role="cell">
                        <!-- Same rule as `LinkStatus`: nothing on a host with a hijacked page gets an href. -->
                        <a v-if="s.url && !isHostile(s.url)"
                           :href="s.url"
                           target="_blank"
                           rel="noreferrer">{{ s.title }}</a>
                        <span v-else-if="s.url" class="dead-url">{{ s.title }}</span>
                        <template v-else>
                            {{ s.title }}
                        </template>
                        <div v-if="s.mirrors" class="meta">
                            Also at:
                            <span v-for="m in s.mirrors"
                                  :key="m"
                                  class="mirror">
                                <a v-if="!isHostile(m)"
                                   :href="m"
                                   target="_blank"
                                   rel="noreferrer">{{ hostOf(m) }}</a>
                                <span v-else class="dead-url">{{ hostOf(m) }}</span>
                            </span>
                        </div>
                        <div v-if="s.author || s.dates" class="meta">
                            {{ [s.author, s.dates].filter(Boolean).join(" · ") }}
                        </div>
                    </td>
                    <td role="cell" data-label="Status">
                        <span class="tag" :class="{ danger: s.status === 'hijacked', warn: s.status === 'dead' }">
                            {{ s.status }}
                        </span>
                    </td>
                    <td role="cell" data-label="Trust">
                        {{ s.trust }}
                    </td>
                    <td role="cell"
                        data-label="Summary"
                        class="summary">
                        {{ s.summary }}
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<style lang="scss" scoped>
.source-table { margin: 16px 0; }

.checkbox { display: flex; gap: 8px; align-items: center; font-weight: 400; }

tbody tr
{
    scroll-margin-top: 80px;

    // Where a citation brought the reader.
    &:target,
    &:has(:target) { background-color: var(--vp-c-tip-soft); }
}

.id { font-family: var(--vp-font-family-mono); white-space: nowrap; }
.alias { display: block; color: var(--vp-c-text-2); font-size: 12px; scroll-margin-top: 80px; }

.meta,
.summary { color: var(--vp-c-text-2); }
.meta { margin-top: 2px; font-size: 13px; }

// Separators in CSS, not markup: the template formatter moves a literal ", " onto its own line.
.mirror + .mirror::before { content: ", "; }

.dead-url { color: var(--vp-c-text-2); text-decoration: line-through; }

.tag { margin-left: 0; }

// Five columns do not fit a tablet at their natural width: titles may break anywhere there.
td { overflow-wrap: anywhere; }

@media (min-width: 960px)
{
    .summary { min-width: 260px; }
}
</style>

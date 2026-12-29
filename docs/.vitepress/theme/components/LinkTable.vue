<script lang="ts" setup>
    import { computed } from "vue";

    import { LINKS } from "../../data/links";

    import LinkStatus from "./LinkStatus.vue";

    // The external-link register, rendered whole. `LinkStatus` handles one URL inline; this is the table
    // that shows the reader the state of every host the community's guides still point at.
    //
    // It renders `LINKS` rather than restating it, so a status change is a one-line edit to the data and
    // every page follows. Server-rendered, no filtering, no JavaScript: with scripts off the table is
    // exactly the same table.

    const props = withDefaults(defineProps<{
        /** `all` (default) or `problems` — everything whose status is not `alive`. */
        filter?: "all" | "problems";
    }>(), { filter: "all" });

    const rows = computed(() => (props.filter === "problems" ?
        LINKS.filter((link) => link.status !== "alive") :
        LINKS));

    /** Sorted worst-first, so what can actually hurt someone is never below the fold. */
    const SEVERITY: Record<string, number> = {
        "hijacked": 0,
        "dead": 1,
        "login-walled": 2,
        "paywalled": 3,
        "bot-blocked": 4,
        "alive": 5
    };

    const sorted = computed(() => [...rows.value]
        .sort((a, b) => (SEVERITY[a.status] ?? 9) - (SEVERITY[b.status] ?? 9))
        .map((link) => ({ ...link, host: new URL(link.url).hostname })));
</script>

<template>
    <div class="link-table">
        <table class="data-table stack" role="table">
            <thead>
                <tr role="row">
                    <th role="columnheader">
                        What it was
                    </th>
                    <th role="columnheader">
                        Host
                    </th>
                    <th role="columnheader">
                        Checked
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="link in sorted"
                    :key="link.url"
                    role="row">
                    <td role="cell">
                        <!-- Delegated on purpose: LinkStatus refuses to make a hijacked destination
                             clickable, and that guarantee must hold here too. -->
                        <LinkStatus :url="link.url" :label="link.label" />
                    </td>
                    <td role="cell"
                        data-label="Host"
                        class="host">
                        <code>{{ link.host }}</code>
                    </td>
                    <td role="cell"
                        data-label="Checked"
                        class="checked">
                        {{ link.lastChecked }}
                    </td>
                </tr>
            </tbody>
        </table>

        <p class="table-note">
            {{ sorted.length }} entries. The date is when <em>we</em> last looked, not a promise about today.
        </p>
    </div>
</template>

<style lang="scss" scoped>
.link-table { margin: 16px 0; }

.host code { font-size: 12px; overflow-wrap: anywhere; }
.checked { color: var(--vp-c-text-2); font-size: 13px; }

@media (min-width: 640px)
{
    .checked { white-space: nowrap; }
}
</style>

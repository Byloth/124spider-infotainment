<script lang="ts" setup>
    // Every documented downgrade, from `DOWNGRADE_PATHS`. Static by design: this is a reference table,
    // not something to filter, and server-rendered it is the whole table for a reader without JavaScript.

    import SourceCite from "./SourceCite.vue";

    import { DOWNGRADE_PATHS } from "../../data/firmware";
</script>

<template>
    <div class="downgrade-matrix">
        <table class="data-table stack" role="table">
            <thead>
                <tr role="row">
                    <th role="columnheader">
                        Is it possible?
                    </th>
                    <th role="columnheader">
                        From
                    </th>
                    <th role="columnheader">
                        To
                    </th>
                    <th role="columnheader">
                        What to know
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(r, i) in DOWNGRADE_PATHS"
                    :key="i"
                    role="row">
                    <!-- The verdict comes first: on a phone it is the one column that is always on screen. -->
                    <td role="cell">
                        <strong>{{ r.method }}</strong>
                    </td>
                    <td role="cell" data-label="From">
                        {{ r.from }}
                    </td>
                    <td role="cell" data-label="To">
                        {{ r.to }}
                    </td>
                    <td role="cell"
                        data-label="What to know"
                        class="caveat">
                        {{ r.caveat }}<SourceCite :ids="r.sourceIds.join(',')" />
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<style lang="scss" scoped>
.downgrade-matrix { margin: 16px 0; }

.caveat { color: var(--vp-c-text-2); }
</style>

<script lang="ts" setup>
    // Every documented downgrade, from `DOWNGRADE_PATHS`. Static by design: this is a reference table,
    // not something to filter, and server-rendered it is the whole table for a reader without JavaScript.

    import SourceCite from "./SourceCite.vue";

    import { DOWNGRADE_PATHS } from "../../data/firmware";
</script>

<template>
    <div class="downgrade-matrix">
        <table>
            <thead>
                <tr>
                    <th>From</th>
                    <th>To</th>
                    <th>How</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(r, i) in DOWNGRADE_PATHS" :key="i">
                    <td class="nowrap">
                        {{ r.from }}
                    </td>
                    <td class="nowrap">
                        {{ r.to }}
                    </td>
                    <td>
                        {{ r.method }}<SourceCite :ids="r.sourceIds.join(',')" />
                        <div v-if="r.caveat" class="caveat">
                            {{ r.caveat }}
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<style lang="scss" scoped>
.downgrade-matrix { margin: 16px 0; }

table
{
    display: block;
    width: 100%;
    overflow-x: auto;

    border-collapse: collapse;
    font-size: 14px;
}

th,
td
{
    padding: 8px 10px;
    border-bottom: 1px solid var(--vp-c-divider);
    text-align: left;
    vertical-align: top;
}

th { background-color: var(--vp-c-bg-soft); font-weight: 600; }

.nowrap { white-space: nowrap; }

.caveat
{
    margin-top: 4px;
    color: var(--vp-c-text-2);
    font-size: 13px;
    line-height: 20px;
}
</style>

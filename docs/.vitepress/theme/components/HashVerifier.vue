<script lang="ts" setup>
    import { computed, onUnmounted, ref } from "vue";

    import { useProfile } from "../../logic/profile";
    import { sha256OfStream } from "../../logic/sha256";
    import { verdictFor } from "../../logic/verdict";

    const inventory = `${import.meta.env.BASE_URL}reference/inventory`;

    const { profile, ready } = useProfile();

    const file = ref<{ name: string, size: number } | null>(null);
    const digest = ref<string | null>(null);
    const processed = ref(0);
    const failed = ref<string | null>(null);
    const running = ref<AbortController | null>(null);

    const verdict = computed(() => (file.value === null || digest.value === null ?
        undefined :
        verdictFor({ name: file.value.name, sha256: digest.value }, ready.value ? profile.value.market : null)));

    const percent = computed(() => (file.value === null || file.value.size === 0 ?
        0 :
        Math.min(100, Math.round((processed.value / file.value.size) * 100))));

    const check = async (chosen: File): Promise<void> =>
    {
        const controller = new AbortController();
        running.value = controller;
        file.value = { name: chosen.name, size: chosen.size };
        digest.value = null;
        failed.value = null;
        processed.value = 0;

        try
        {
            digest.value = await sha256OfStream(chosen.stream(), (n) => { processed.value = n; }, controller.signal);
        }
        catch (error)
        {
            if (controller.signal.aborted) { file.value = null; }
            else { failed.value = error instanceof Error ? error.message : String(error); }
        }
        finally
        {
            running.value = null;
        }
    };

    const pick = (event: Event): void =>
    {
        const input = event.target as HTMLInputElement;
        const chosen = input.files?.[0];

        // Emptied straight away: otherwise choosing the same path again, after downloading it anew, changes nothing.
        input.value = "";
        if (chosen !== undefined) { void check(chosen); }
    };

    const dragging = ref(false);
    const drop = (event: DragEvent): void =>
    {
        dragging.value = false;
        const chosen = event.dataTransfer?.files[0];
        if (chosen !== undefined && running.value === null) { void check(chosen); }
    };

    const cancel = (): void => running.value?.abort();
    onUnmounted(cancel);

    const bytes = (n: number): string => `${n.toLocaleString("en-US")} bytes`;
</script>

<template>
    <div class="hash-verifier">
        <div class="custom-block info">
            <p class="custom-block-title">
                Nothing leaves your browser
            </p>
            <p>
                The file is read and hashed here, in this page. It is not uploaded anywhere. You can disconnect from the
                network and it will still work.
            </p>
        </div>

        <p v-if="!ready" class="table-note">
            This check needs JavaScript. Without it, compute the SHA-256 yourself and compare it with the
            <a :href="inventory">file inventory</a>: on
            Windows <code>certutil -hashfile FILE SHA256</code>, on a Mac <code>shasum -a 256 FILE</code>.
        </p>

        <div class="drop"
             :class="{ dragging }"
             @dragover.prevent="dragging = true"
             @dragleave="dragging = false"
             @drop.prevent="drop">
            <label for="hv-file">Choose a file, or drop it here</label>
            <input id="hv-file"
                   type="file"
                   :disabled="!ready || running !== null"
                   @change="pick" />
            <p class="hint">
                Best of all, check the copy that is already on the stick. The large images take a minute or more.
            </p>
        </div>

        <div v-if="running" class="progress">
            <div class="bar"
                 role="progressbar"
                 aria-label="Reading the file"
                 aria-valuemin="0"
                 aria-valuemax="100"
                 :aria-valuenow="percent">
                <div class="fill" :style="{ width: percent + '%' }"></div>
            </div>
            <span class="pct">{{ percent }}%</span>
            <button type="button" @click="cancel">
                Cancel
            </button>
        </div>

        <div role="status">
            <div v-if="failed" class="custom-block danger">
                <p class="custom-block-title">
                    Could not read that file
                </p>
                <p>{{ failed }}. If it is on the stick, the stick may be failing: do not use it for a flash.</p>
            </div>

            <template v-if="verdict && file">
                <p class="digest">
                    {{ file.name }}<br />
                    <code>{{ digest }}</code>
                </p>

                <div v-if="verdict.kind === 'match'" class="custom-block tip">
                    <p class="custom-block-title">
                        This is {{ verdict.artifact.filename }}
                    </p>
                    <p>
                        It is identical to the copy this project holds<template v-if="verdict.artifact.market">
                            ,
                            for <strong>{{ verdict.artifact.market }}</strong> cars
                        </template>.
                        {{ verdict.artifact.notes }}
                    </p>
                </div>

                <div v-else-if="verdict.kind === 'wrong-market'" class="custom-block danger">
                    <p class="custom-block-title">
                        Do not flash this: it is for another market
                    </p>
                    <p>
                        The file is intact, but it is the <strong>{{ verdict.artifact.market }}</strong> image, and
                        you told this site that your car is <strong>{{ verdict.yours }}</strong>.
                    </p>
                </div>

                <div v-else-if="verdict.kind === 'corrupt'" class="custom-block danger">
                    <p class="custom-block-title">
                        Do not flash this file
                    </p>
                    <p>
                        It has the name of {{ verdict.artifact.filename }}, but not its contents.
                        <template v-if="file.size !== verdict.artifact.bytes">
                            It is {{ bytes(file.size) }} long and should be {{ bytes(verdict.artifact.bytes) }}, so the
                            download or the copy was probably cut short.
                        </template>
                        <template v-else>
                            The size is right, so something changed it: a failing stick, or an antivirus program.
                        </template>
                        Download it again, and check it again.
                    </p>
                </div>

                <div v-else-if="verdict.kind === 'other-version'" class="custom-block warning">
                    <p class="custom-block-title">
                        A different version from the one this project checked
                    </p>
                    <p>
                        The name is known, the contents are not. Authors update their packages, so this may be a
                        newer one. This page cannot vouch for it.
                    </p>
                </div>

                <div v-else class="custom-block warning">
                    <p class="custom-block-title">
                        This site has never seen this file
                    </p>
                    <p>
                        That is not necessarily bad: plenty of legitimate firmware is not in the
                        <a :href="inventory">file inventory</a>. But
                        this page cannot vouch for it. Compare it with a hash published by someone other than
                        whoever gave you the file.
                    </p>
                </div>
            </template>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.hash-verifier { margin: 16px 0; }

.drop
{
    padding: 16px;

    border: 2px dashed var(--vp-c-border);
    border-radius: 12px;

    transition: border-color .25s, background-color .25s;

    &.dragging { border-color: var(--vp-c-brand-1); background-color: var(--vp-c-bg-soft); }

    label { display: block; margin-bottom: 8px; font-size: 15px; font-weight: 600; }
    input { max-width: 100%; font-size: 15px; }
}

.hint { margin: 8px 0 0; color: var(--vp-c-text-2); font-size: 14px; line-height: 22px; }

.progress
{
    display: flex;
    gap: 12px;
    align-items: center;
    margin: 16px 0;

    button
    {
        padding: 0 16px;
        border: 1px solid var(--vp-c-border);
        border-radius: 20px;
        cursor: pointer;
        font-size: 14px;
        line-height: 32px;
    }
}

.bar
{
    flex: 1;
    height: 8px;
    overflow: hidden;

    border-radius: 8px;
    background-color: var(--vp-c-default-soft);
}

.fill { height: 100%; background-color: var(--vp-c-brand-3); }
.pct { color: var(--vp-c-text-2); font-size: 14px; font-variant-numeric: tabular-nums; }

.digest
{
    margin: 16px 0;
    font-size: 14px;
    line-height: 22px;
    word-break: break-all;

    code { font-size: 13px; }
}
</style>

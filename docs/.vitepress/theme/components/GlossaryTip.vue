<script lang="ts" setup>
    import { computed, ref, useId } from "vue";

    import { glossaryFor, glossaryId } from "../../data/glossary";

    const props = defineProps<{
        /** The term to define. Matched case-insensitively, aliases included. */
        term: string;
    }>();

    const entry = computed(() => glossaryFor(props.term));
    const href = computed(() =>
        `${import.meta.env.BASE_URL}reference/glossary#${entry.value === undefined ? "" : glossaryId(entry.value)}`);

    // A `title` attribute shows nothing on a phone or on keyboard focus, which is most readers. So the word is
    // a link to the glossary, and the first tap opens the definition in place; the link inside it goes on.
    // Without JavaScript the word is simply the link.
    const id = useId();
    const open = ref(false);
    const toggle = (event: MouseEvent): void =>
    {
        event.preventDefault();
        open.value = !open.value;
    };
</script>

<template>
    <span v-if="entry"
          class="glossary-tip"
          @keydown.esc="open = false">
        <a :href="href"
           :aria-expanded="open"
           :aria-controls="open ? id : undefined"
           @click="toggle"><slot>{{ term }}</slot></a>
        <span v-if="open"
              :id="id"
              class="definition">
            <strong>{{ entry.term }}.</strong> {{ entry.definition }} <a :href="href">Glossary</a>
        </span>
    </span>
    <!-- A missing definition must never swallow the word itself. -->
    <span v-else><slot>{{ term }}</slot></span>
</template>

<style lang="scss" scoped>
.glossary-tip > a
{
    color: inherit;
    font-weight: inherit;
    text-decoration: underline dotted;
    text-underline-offset: 3px;

    &:hover { color: var(--vp-c-brand-1); }
}

.definition
{
    display: block;
    margin: 6px 0;
    padding: 8px 12px;

    border-radius: 8px;
    background-color: var(--vp-c-bg-soft);

    font-size: 14px;
    font-weight: 400;
    line-height: 22px;
}
</style>

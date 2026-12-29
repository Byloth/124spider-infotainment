---
title: Glossary
description: "Plain explanations of the words used in this 124 Spider guide: CMU, failsafe, ID7, tweak access, brick, hub and more."
---

<script lang="ts" setup>
import { GLOSSARY, glossaryId } from "../.vitepress/data/glossary";

const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
</script>

# Glossary

The words this site uses, for someone who has never opened a dashboard.

<dl class="glossary">
<div v-for="t in terms" :id="glossaryId(t)" :key="t.term">
<dt>{{ t.term }}<span v-if="t.aliases" class="also">{{ t.aliases.join(", ") }}</span></dt>
<dd>{{ t.definition }}</dd>
</div>
</dl>

<style lang="scss" scoped>
.glossary div { padding: 12px 0; border-bottom: 1px solid var(--vp-c-divider); scroll-margin-top: 80px; }
.glossary div:target { background-color: var(--vp-c-tip-soft); }
.glossary dt { font-weight: 600; }
.glossary dd { margin: 4px 0 0; }
.also { margin-left: 8px; color: var(--vp-c-text-2); font-size: 14px; font-weight: 400; }
</style>

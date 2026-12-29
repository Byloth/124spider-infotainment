---
title: Recovering a bricked unit
status: interim
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# Recovering a bricked unit

::: danger If your screen still works, do not switch off
Go to [the bar has not appeared: stay powered](/procedure/flash#before-the-bar) on step 2. Switching the car
off is what turns a stuck update into a black screen.
:::

If the screen already stays black, leaving the car off loses nothing more, so do not hurry. (That is
reasoning from how the unit starts, not a report.)

::: warning This page is not finished
It says what the choices are. The bench procedure itself, step by step, is still being written.
:::

## What you can do

The failsafe package went in and the reinstall did not, so the unit looks for a system that is not there. No
button combination, fuse or battery reset brings it back<SourceCite ids="F-19,F-35,F-37" />. There are two
ways out:

| Way out | Cost | What it involves |
| --- | --- | --- |
| **A flash programmer** | under €50 | The unit comes out of the car and is opened. One byte is rewritten on a memory chip, and the unit then accepts the reinstall from USB. Many owners have done it<SourceCite ids="F-19" />, on a 124 too<SourceCite ids="F-03" />. |
| **A used replacement unit** | €190–600 | Any Mazda unit of the same family fits. You then run the upgrade on it. |

A dealer will replace the unit, for €1000–1500, but will not repair it.
[Risks](/guide/risks#what-recovery-actually-costs) has the detail.

The full symptom entry, with its sources, is in the
[troubleshooting catalogue](/recovery/#black-screen-after-failsafe).

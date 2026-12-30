# Roadmap

What is left to do, and in which order. The design documents (`design/`) say **what and why**; the journal (`NOTES/`) says
**how we got here**.

## Where we are

**The site is complete and online**, and the **maintainer's car** ([`14`](14-maintainer-car.md)) is now the active area: the
CMU is backed up and verified, SSH works on demand, and the UI has been read. Two things come next:

- **In the car:** install the recorder and drive normally for a few days (`14` `#25`), then the two tests of the slow first
  minute, contacts first, then Wi-Fi (`#17`, `#18`).
- **On the PC:** read Greenlight, a replacement in Rust that already exists (`14` `#27`), then the design of the simulator
  (`#21`), to be discussed first. It will live in the private repository
  `124spider-cmu-lab`, still empty.

What is still left on the site needs a person or a car, and none of it blocks `14`:

1. **Try the pedal timer on two real phones**, one iPhone and one Android, on the live site: let the phone sleep for more
   than two minutes and compare with a watch ([`13b`](13b-review-tools.md) `#1`).
2. **The author reviews the design documents** written from what exists (`design/`), and settles their open questions.
3. **Someone who has not read the site follows the card for the car** and says where they had to guess (`12`).

The rest stays in [`99-deferred.md`](99-deferred.md): Italian, the ID7 successor, an offline copy, hosting the firmware.

## How to read it

- **Area files** hold the tasks of one area. `00` to `12` built the site, in that order; `13` is the review of it.
- **Checkboxes:** `[ ]` to do, `[~]` partly done, `[x]` done.
- **Task numbers** (`#n`, from `13` on) are stable: never renumbered, never reused.
- **Present tense:** these files describe the plan as it stands. Files `00` to `11` are finished, and keep the wording and
  the counts of the day they were written.

## Areas

| File | Area | State | Design document |
| --- | --- | :---: | --- |
| [00](00-toolchain.md) | Toolchain, and the dependencies left out | `[x]` | [delivery](../design/delivery.md) |
| [01](01-theme-foundation.md) | Theme foundation | `[x]` | [interface](../design/interface.md) |
| [02](02-data-layer.md) | Data layer | `[x]` | [data](../design/data.md) |
| [03](03-components.md) | Components | `[x]` | [interface](../design/interface.md) |
| [03b](03b-testing.md) | Testing | `[x]` | [data](../design/data.md) |
| [04](04-diagrams.md) | Diagrams | `[x]` | [interface](../design/interface.md) |
| [05](05-pages-security.md) | Pages: security | `[x]` | [content](../design/content.md) |
| [06](06-pages-firmware.md) | Pages: firmware | `[x]` | [content](../design/content.md) |
| [07](07-pages-guide.md) | Pages: start here | `[x]` | [content](../design/content.md) |
| [08a](08a-procedure-route.md), [08b](08b-procedure-flash.md), [08c](08c-procedure-rebrand.md) | Pages: the procedure | `[x]` | [content](../design/content.md) |
| [09](09-pages-hardware.md) | Pages: hardware | `[x]` | [content](../design/content.md) |
| [10](10-pages-recovery.md) | Pages: recovery | `[x]` | [content](../design/content.md) |
| [11](11-pages-reference.md) | Pages: reference | `[x]` | [content](../design/content.md) |
| [12](12-verification.md) | Verification, before each edition | `[~]` | all |
| [13](13-review.md) | Review and remediation, `13a` to `13f` | `[~]` | all |
| [14](14-maintainer-car.md) | The maintainer's car: backup, SSH, slow start, UI | `[~]` | [maintainer-car](../design/maintainer-car.md) |
| [99](99-deferred.md) | Deferred | — | [vision](../design/vision.md) |

# FIRMWARE MATRIX

Version × region matrix for the Fiat/Abarth 124 Spider CMU (Mazda Connect 1.0, shared with MX-5 ND),
plus upgrade/downgrade rules and the points of no return. Consolidated 2026-08-23 from
`research/raw/{B,C2,D,F}`. Source ids refer to `SOURCES.md`.

Markers: ✅ confirmed by ≥2 independent sources · ⚠️ single report / unverified · ❓ contradictory.

---

## 0. How to read a version string

`70.00.100A NA N` (Settings → System → About → Version Information):

| Part | Meaning |
|---|---|
| `70.00.100` | firmware version |
| trailing `A`/`B`/`C` | minor revision (later letter = newer, e.g. 335C newer than 335) [C2-16] |
| `NA` / `EU` / `4A` / `JP` | region. **`4A` = ADR** = Australia/NZ/Middle East/Asia-Pacific/South Africa/South America [C2-16] |
| final `N` / `M` | **nav protocol**: `N` = NNG/iGO (all regions), `M` = Matsukone/Zenrin (Japan only). Not a revision letter. [C2-16] |

Filenames: `cmu150_<REGION>_<VERSION><rev>_<type>.up`, where `cmu150` is the head-unit family.
Types: `_failsafe.up` (~7 MB, bootloader/updater — install **first**), `_reinstall.up` (0.9–2.3 GB, the OS —
install **second**), `_update.up` (single-file, from 70.00.335 onward; failsafe folded in). [D-04, C2-16]

**What a `.up` file is** (from silverchris's CMU reverse-engineering docs, trust B — "not all information may be
correct" is the author's own caveat). A password-protected zip with a 256-byte SHA256 signature appended; the CMU
validates the chain `/jci/certificates/jci_root_cert.pem` (on the unit) → `jci_subord_cert.pem` → `publisher_cert.pem`
(both inside the zip), then the signature against the publisher certificate. `main_instructions.ini` drives the
steps (`Execute` / `ImageUpdate` / `FileUpdate`). Notable sub-packages: `fail-safe/` (→ SPI-NOR 0x0E0000), `ibc2/`,
`bootstrap/`, `linux1/` (main kernel), `rootfs1upd/`, `vip/` (CAN/LIN microcontroller), and **`passwdupdate/`** —
"scripts to update the passwd file as well as authorized_keys", i.e. the mechanism that sets or removes the
serial/SSH credentials. **Every `.up` has always been signed** — signing is not something 70.00.367 introduced (see
the row below). [F-62] Checked against the files the project holds, the structure matches.

**The project opens these packages and reads them** (NOTES 2027-01-01). The container is an ordinary zip whose
payload entries use the legacy *ZipCrypto* stream cipher — weak, and protected by one fixed password shared by
every Mazda `.up` — so the content is recovered offline from known plaintext (each entry is a `stored` gzip
stream with a predictable header), needing **no Mazda key**: the private key is required only to *sign* a
package, never to read one. All eleven firmware packages held are decrypted and extracted under
`downloads/firmware/extracted/` (git-ignored; Mazda's content is never committed or redistributed, and the
recovered keys are not written down). `main_instructions.ini` lists the steps and carries a `PackageID` equal to
the build's Unix time; each step folder has an `execute.ini` / `binary.ini` / `files.ini` index that maps its
`eNNNNNN.dat` / `fNNNNNN.dat` blobs to files and SPI-NOR offsets; `passwdupdate/` is confirmed as the step that
rewrites `authorized_keys` and `passwd`. The 256-byte trailing signature is still not verified.

---

## 1. The matrix

Columns: **CP/AA** = native CarPlay/Android Auto support · **USB tweaks OOTB** = an MZD-AIO /
MazdaToFiatV70AIO stick autoruns with no preparation · **ID7 v1 survives** = ID7 installed earlier keeps
working · **other route** = what is left if you have neither.

| Version | Region(s) | CP/AA | USB tweaks OOTB | ID7 v1 survives | Other route | Notes |
|---|---|---|---|---|---|---|
| 55.00.7xx | all | no | ✅ yes | n/a | — | 124 never shipped this |
| **56.00.521 / 56.00.530** | NA/EU/4A (+JP) | no | ✅ **yes** | n/a — **install ID7 v1 here** | — | **Factory firmware of MY2017 & early-2018 124/Abarth.** 530 = Abarth-branded boot animation. [B-01] |
| 56.00.511/513 (Mazda) | all | no | ✅ yes | n/a | — | Mazda base of Fiat 56.00.521 |
| 59.00.441–59.00.449 (Mazda) | all | no | ✅ yes | n/a | — | Last USB-tweakable Mazda builds [B-01, C2-10] |
| **59.00.502** (Mazda, Jun-2017) | all | no | ❌ **no** | ✅ yes | serial ✅; mp3: no report | **★ POINT OF NO RETURN #1.** Patches the USB-autorun hole → side-loading dead. **Downgrade floor: nothing below this via USB.** [C2-10, C2-16] |
| 59.00.504/540/545/546 (Mazda) | NA/EU/4A | no | ❌ no | ✅ yes | serial ✅ | 545 is the target if you want the old AIO Android-Auto tweak |
| **59.00.524** (**124-only**) | NA/EU/4A | no | ❌ no | ✅ (only if car was on 56 with ID7) | serial ✅; mp3: no report | Fiat equivalent of Mazda 59.00.502; on 124s built from ~Nov-2017 [B-01] |
| **59.00.562 / 59.00.563** (**124-only**) | NA/EU/4A | no | ❌ no | ✅ (rare) | serial ✅ (assumed); **mp3 ⚠️ 2 owners** on factory v59 [F-11, B-04] | **Factory firmware of MY2019–2020 124s.** The "latest Fiat firmware" trap: no CarPlay, tweak-locked. Also arrives on replacement CMUs. [B-01, A-01] |
| 70.00.000A | EU beta | yes | — | — | — | First build with CP/AA code; never distributed |
| **70.00.021A/B** | NA=**B**, EU/4A=**A** | ✅ **yes** (first public) | ❌ no | ✅ yes | serial ✅ | Hub is recognised from here up. Two-file. Reported buggiest v70. [E-06] |
| **70.00.100A** | NA/EU/4A | ✅ yes | ❌ no | ✅ **yes** | serial ✅; **mp3 ✅** | **★ THE COMMUNITY TARGET.** Last v70 where ID7 v1 works and where `MazdaToFiatV70AIO` installs **unmodified** (its script accepts only `70.00.xxx` with ext ≤100). Last two-file build for the 124 path. [B-01, A-01, A-02] |
| 70.00.110 | JP | yes | — | — | — | JP only (Matsukone) |
| 70.00.120 | NA | yes | — | — | — | Echo fix; via Mazda repair contractor only, never released |
| 70.00.130 / 137 / 150A | NA/EU/4A | yes | ❌ no | ❓ unknown | — | Interim builds; **no data in any source about tweak status** ❓ |
| **70.00.335C** | NA/EU/4A | yes | ❌ no | ❌ **NO** | **ID7v2-at-install** ✅ (serial during the flash); mp3 ❓ (one 124 owner opened the terminal, the unit did not see the stick) [A-13] | **★★ POINT OF NO RETURN #2.** Runs `neutralizeid7` + forced `passwdupdate`: deletes ID7 v1 *and* any pre-installed "v2", removes the serial credentials. First **single-file** `update.up`. Fixes BT echo. [C2-11, C2-14] |
| 70.00.352B | NA/EU/4A | yes | ❌ no | ❌ no | **ID7v2-at-install ✅** (last version where it works); mp3: no report | Same neutralize as 335. MazdaToFiat needs the `_VER_EXT -le 360` edit [A-08]. |
| **70.00.367A** | NA/EU/4A | yes | ❌ no | ❌ no | **serial ✗, ID7v2 ✗**; escape = downgrade to 352/335 ✅; mp3 ⚠️ 1 report (2026-04) | **★★★ POINT OF NO RETURN #3.** Serial login credentials gone entirely; updates are **signed** so repacking is infeasible [C2-14]; the container format and cert chain are documented in [F-62] — all `.up` files were signed from the start, what .367 removed is the credentials, and no signed package that re-adds them exists. Last v70. |
| 74.00.230A | NA/EU/4A | yes | ❌ no | ❌ no | ID7v2 ✗; mp3: no report on this build | First v74. Downgradable to v70 by USB (bench-tested) [F-19] |
| 74.00.311A / 74.00.310 | NA/EU/4A | yes | ❌ no | ❌ no | mp3 ⚠️ 1 report, 311A EU on another Mazda [F-19] | **★ Downgrade floor rises: from ≥74.00.310 USB cannot go below 74.00.310** [C2-17] |
| **74.00.324A** | NA/EU/4A | yes | ❌ no | ❌ no | **mp3 ✅** (confirmed on 124s) | **The final MZD-Connect-1 firmware** (2022-11). ~50 fixes over v70. MazdaToFiat needs 3 line edits + AIO `run.sh` edit [B-01, C2-17] |
| 74.00.331 | NA/EU/4A | yes | ❌ no | ❌ no | mp3 ⚠️ but **may disable wireless CarPlay** | "AIO tweaks only recommended for 74.00.324 and lower" [B-01] |

**No Fiat firmware above 59 exists.** FCA never released a v70+ or any CarPlay build for the 124;
the only Fiat move was a NA 59.00.5xx update. There is therefore **no "back to stock Fiat" path**. [B-01]

---

### 1a. Build metadata (NA builds only) — from silverchris's per-component version table [F-62]

| version | `JCI_BUILD_START_TIME` | `JCI_SW_PART_NUMBER` | CarPlay / Android Auto component |
|---|---|---|---|
| 59.00.546 (Mazda NA) | 2018-04-27 | SWI10-23001-813R02 | **none** — no `JCI_BLM_CARPLAY-IHU` / `JCI_BLM_AAPA-IHU` in the build at all |
| 70.00.100 | 2018-07-02 | SWI10-24818-807R02 | CarPlay 01.00.115 / AA 01.00.019 |
| 70.00.367 | 2020-04-21 | SWI10-24818-003R02 | CarPlay 01.00.118 / AA 01.00.020 |
| 74.00.230 | 2021-03-02 | SWI10-26479-102R02 | CarPlay 01.01.209 / AA 01.00.040 |
| 74.00.310 | 2021-11-22 | SWI10-26479-113R02 | CarPlay 01.01.210 / AA 01.00.040 |

All five are `JCI_SW_FLAVOR = NA`, patch `A`. 59.00.546 is *Mazda's* 59, not a Fiat build, but it shows that the
CarPlay/AA modules are simply absent from the 59 line — the structural reason the upgrade exists at all.
⚠️ unverified beyond this single source. The EU/ADR and the remaining NA versions are now read from the
extracted packages (the `.up` note above): `versions.ini` gives the DisplayVersion, `main_instructions.ini`'s
`PackageID` the build's Unix time. Every 70.00.100 build — NA, EU, ADR — is `DisplayVersion 70.00.100`, built
2018-07-02; the NA line: 59.00.502 (2017-05-09), 59.00.545 (2018-03-26), 70.00.021 (2018-06-29), 70.00.367
(2020-04-21), 74.00.324 (2022-08-30).

**What changed in the CarPlay / Android Auto GUI, 70 → 74** (read from the decrypted `/jci/gui` of NA 70.00.100
and NA 74.00.324; NOTES 2027-01-01). The CarPlay app (`apps/carplay/js/carplayApp.js`) grows about five-fold,
349 → 1763 lines: 74 adds a whole **wireless-CarPlay** path — Bluetooth pairing keyed by MAC address, then the
unit switches its own Wi-Fi onto CarPlay (`SwitchWiFiForCarPlay`, `EnableWiFi`) with Apple's WAC handshake and a
60-second connect timer — *alongside* the wired USB flow, which stays the bulk (84 USB references). The Android
Auto page (`androidautoApp.js`) barely changes, 421 → 525 lines.

**Mazda's wireless CarPlay works only on a newer board** (read in the root filesystem of NA 74.00.324, 2027-01-01).
The start reads two contacts of the board (`/jci/scripts/get_board_type.sh`, GPIO 115 and 135; the comment says
"For WCP, New Hadware"). On the older board the unit starts another list of services (`sm.conf` and not
`sm_WCP.conf`), and its network service puts the access point off. On the newer one the Bluetooth service also
wants one hub, which the code calls "Clarion MY15". The newer board has a u-blox GPS receiver, the older one an
STA8088. The one 124 whose logs were read has the older board `[MC]`; ❓ whether any 124 left the factory with the
newer one is not known. So on a unit of the older kind, flashing 74 does not bring wireless CarPlay. The driver and the
firmware of the radio are the same for both kinds.

The Android Auto service of 74 (`aap_service`) also holds a session over Wi-Fi, which 70 does not have; nothing in
Mazda's own programs was seen turning it on.

**The updater of 74 refuses older packages** (`svcjciupdates.so`, `updates_sys_srv_ValidateInstallable`): it takes
73.30.000 to 73.99.999, 74.00.300 to 74.00.999, and 74.01.000 onwards, and packages of the
types "Custom" and "Gracenote" without asking. ⚠️ This is probably the wall that owners met at 74.00.310 (§3): that build was not read. On the newer
board the package must also say `CMUBoardType = 3`.

**The warning about 74.00.331** (§1) stays unexplained ❓. One thing that would do it was found: the package that
opens SSH copies its own `jci-fw.sh` over Mazda's, and that one has no rule for the ports of wireless CarPlay. It
would do the same on 74.00.324, and it means nothing on the older board.

## 2. Upgrade rules

1. **≤ 59.00.560 (this includes every Fiat 124 factory build)** → you must pass through **70.00.100A as a
   two-file step**: `_failsafe.up` **first**, then `_reinstall.up`. Direct single-file jumps from 59.x are
   not the documented path. [D-04, C2-16] ❓ one reseller claims direct-from-59.x to 74.00.324 works —
   treat as reseller optimism until a first-hand report exists.
2. **≥ 70.00.021A** → single `_update.up` direct to any later version, including 74.00.324A. Real example:
   70.00.367 EU N → 74.00.324 EU N in one file. [C2-16, C2-17]
3. **Failsafe package exists only up to ~70.00.110**; from 70.00.335 every build is one `update.up`. [D-04, C2-16]
4. **Always use your own region's files.** A wrong-region flash did **not** brick in the one report we have
   (NA firmware on an ADR car — CarPlay worked, auto-lock setting missing) ⚠️, but region mismatch shifts
   radio behaviour and is treated as brick risk everywhere. Flashing another region deliberately is the
   documented way to switch tuner markets; the **TAU tuner module** still holds the original band plan. [C2-16, B-01]
5. **Firmware BEFORE hardware**, with the **old hub fitted**. Mazda: "once the CMU has been attached to the
   CarPlay/AA-compatible USB hub, the software cannot be updated." If the new hub is already in, refit an
   old one to flash. [E-08, E-06]

## 3. Downgrade rules and walls

| From | To | Method | Caveats |
|---|---|---|---|
| 70.00.021/100 | 59.00.545 / 59.00.502 | USB, same procedure | ❓ file order disputed: some did failsafe-first (upgrade order) successfully; an old guide says reinstall-first for downgrades. One owner ended with **OS 59.00.502 + Fail-Safe 70.00.100A** — it ran, but it is an undefined state. |
| 70.00.335/352/367 | 70.00.100 / 59.00.502+ | USB | **Being back on 70.00.100 does NOT restore USB tweaking** — the credentials are gone. [A-03] ⚠️ Pasting ID7 over serial at the end of that flash does, by one report [C2-11 p17] |
| 70.00.367 | 70.00.352 | USB | The documented escape for 367; 352 can then take ID7v2-at-install. |
| 74.00.230 | 70.x / 59.00.502+ | USB | bench-tested [F-19] |
| 74.00.310/311/324 | anything < 74.00.310 | **NOT by USB** | Only by SPI-NOR surgery (write a 70.00.100 failsafe dump + boot-select 0x00). [F-19] The failsafe is a self-contained kernel + initramfs in SPI-NOR `mtd7` @0x0E0000; the bootstrap loads IBC2 (`mtd3` @0x040000) and runs it when the first byte of boot-select (`mtd1` @0x010000) is `0x00`. [F-62] |
| ≥59.00.502 | anything < 59.00.502 | **NOT by USB** (the update screen simply does not list lower versions) | Only by SPI-NOR. Mazda: "if your car was born with any 59.00.xxxx or above, DO NOT roll back." |
| Mazda 70.x | **Fiat 59.00.5xx** | ❓ **no report of anyone doing it**; Fiat packages do not circulate | Open question. |

**Version walls, summarised:** `<59.00.502` ↔ `≥59.00.502`, and `<74.00.310` ↔ `≥74.00.310`. Inside each
band, up and down by USB; across a wall, only with an SPI flash programmer.

## 4. The three (four) points of no return — plain language

1. **59.00.502 / any Fiat 59.00.5xx** — USB side-loading is gone. If ID7 was never installed while the car
   was on 56.x, you need the serial console or (since 2025) the mp3 method to ever run a tweak stick again.
   **You cannot go back below this version.**
2. **70.00.335 / 352** — the update actively deletes ID7 and the serial credentials. The classic route: serial
   console attached *during* the flash, ID7v2 commands pasted before the first reboot — and repeated after
   *every* subsequent flash.
3. **70.00.367** — serial login itself is dead; ID7/ID7v2 impossible. Escape = downgrade to 352/335 and do
   ID7v2 at install.
4. **74.00.310+** — you can no longer return to v70 by USB.

Why the walls are walls: the update path only accepts JCI-signed `.up` packages, and the credentials live in a
`passwdupdate/` step of those packages — so once a release removes them, nothing an owner can build will put them
back through the normal updater. The only thing outside the signed path is the SPI-NOR itself. [F-62]

### ⚠️ Important nuance (2024–2025): the mp3 method changes this picture

The `mzd-evo/mzd-connect-1-root` payload (fake MP3 files that open the JCI diagnostic screen → on-screen
terminal, driven with a USB keyboard) runs `tweaks.sh` / `run.sh` **without ID7 and without serial**.
Evidence status:

- **70.00.100** ✅ confirmed by several 124 owners
- **74.00.324** ✅ confirmed by 124 owners (needs 3 `tweaks.sh` line edits + 1 `run.sh` edit)
- **74.00.311** ⚠️ one owner of another Mazda, European build [F-19 p9]. The post in [C2-17] only announces a try
- **Fiat v59** ⚠️ two owners [F-11, B-04]
- **70.00.367** ⚠️ one report (2026-04) of tweaks applied
- **70.00.335** ⚠️ one 124 owner **could not** get it to run (cause not isolated: `tweaks.sh` version gate vs
  the payload itself)

So the historic "70.00.335+ = never tweakable again" statement — which is what most guides still say — is
**no longer categorically true**, but the evidence outside 70.00.100 and 74.00.324 is thin. Any published
guidance must state both the classic rule and this nuance, with the confidence level attached.

## 5. What the 124 loses on Mazda firmware, and what comes back

| Lost | Recoverable? | How |
|---|---|---|
| Fiat/Abarth boot + shutdown animations | ✅ | MazdaToFiatV70AIO |
| "Mazda" wording throughout the UI (9 locales) | ✅ | MazdaToFiatV70AIO |
| CarPlay brand icon | ✅ | MazdaToFiatV70AIO (Fiat or Abarth scorpion) |
| **Factory navigation** (Mazda firmware VIN-checks against an ND VIN; Fiat card refused → compass screen) | ✅ | NNG-folder swap (`Fix_ver70_NNG`, also bundled in MazdaToFiatV70AIO). The **NA** Fiat NNG folder works for NA, EU and ADR; not JP. |
| Bluetooth name → "Mazda", pairings invalid | ✅ (mostly) | MazdaToFiatV70AIO sets "124 Spider". **Un-pair phones before flashing** — you cannot afterwards. |
| Personal settings, favourites, sound settings | ❌ (re-enter) | Record them first; any re-flash resets to factory |
| Android Auto "Exit" icon still Mazda | ❌ | AA package is signed; "hasn't been figured out" |
| Touchscreen inside official Android Auto | ❌ | Disabled by Mazda design (CarPlay touch works when stationary) |
| Wireless CarPlay | ❌ on the older board | 74 has it, and turns it on only on a newer board and with one hub (see §1, read in the files). Clone hubs do it with a box of their own; which firmware they need is disputed ([B-16] against [E-45], [E-48]) |

All the ✅ rows require tweak access (ID7 beforehand, serial, or the mp3 method). Gracenote also resets to
v8 after the v70 flash and can be re-applied.

# PixelCraft tablet browser validation

Tested on 2026-12-15 using the Pixel Tablet API 35 emulator, Android 15 and Android Chrome 124.0.6367.219. Landscape was 2560×1440 physical pixels at 280 dpi; portrait was 1440×2560.

## Scope

All changes are in OpenPlayground. PixelCraft's upstream repository and native applications are unchanged.

The public build at `https://playground.daijro.dev/head/pixelcraft/` reproduced the renderer and menu failures. The fixed candidate used PixelCraft `34acc8b` (v0.13.1), built through Playground's optimized build script as `aseprite-head-34acc8b-d0f5b517.zip`. It was served locally to Android Chrome through `adb reverse tcp:5177 tcp:5177`.

The local preview used the public site's app-catalog metadata to reproduce the long PNG action menu without installing every unrelated editor bundle. Catalog icon URLs were resolved against the public site. This test-only preview setup is not a production code change.

## Fixes

- The browser wrapper preserves eframe's default device descriptor but clamps its requested 2D texture limit to the adapter's advertised limit. The original build requested 8192 where Android Chrome exposed 4096.
- File action menus have a bounded height and native scrolling. Open menus reposition when their containing area resizes. Replacement and detachment close the old menu and release its resize observer and outside-click listener.
- Raw download bytes receive `application/octet-stream`. Android Chrome previously appended `.txt` to the native `.pixel` project; the fixed download keeps `.pixel`. Existing Blob types are preserved.

## Automated verification

- Playground's Wasm `check`: passed.
- Full optimized Wasm `build`, including wasm-opt and ZIP packaging: passed.
- Focused build/release/files/menu/PixelCraft tests: **31 passed, 0 failed, 0 skipped**.
- Regressions were observed failing before each corresponding fix: 4096-limit startup, menu clipping, rotation, native-project MIME, detached-host cleanup and menu replacement.
- Independent code/security review completed; its menu-lifecycle finding was fixed and re-reviewed. No actionable findings remain.

The full-suite result and baseline failures are recorded in [full-suite-results.md](full-suite-results.md). The full suite is not claimed green when unrelated application fixtures are absent.

## Android acceptance checks

Used Android Chrome and actual emulator touch input, rather than a desktop browser viewport:

1. Started the fixed editor on the same software renderer that rejected the original 8192 request.
2. Drew a visible white stroke on the garden sample.
3. Exported PNG, opened Files, selected the PNG, opened its actions, swiped to Download and downloaded it into Android Downloads.
4. Exported and downloaded the four-frame animated GIF.
5. Saved and downloaded the native project. After the MIME fix, Android saved `tablet-fixed.pixel` rather than `tablet-fixed.pixel.txt`.
6. Checked the long menu and touch scrolling in portrait and landscape, including repositioning when rotating with it open.

Downloaded files were pulled back from the emulator and inspected:

| File | Result | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `tablet-fixed.png` | Valid 48×48 RGBA PNG, including the drawn stroke | 949 | `66905e736f443f95a767acb2924ebb480eb39bcd41bc0353cb5c12ad1320b77f` |
| `tablet-fixed.gif` | Valid 48×48 GIF, four frames, each 100 ms | 1281 | `96ce156652dcf75cbabf9116f945f0e3a72bdf4fc38339acb3972248c8c55384` |
| `tablet-fixed.pixel` | Valid PIXEL-WORKSHOP container; decompressed document has 48×48 dimensions, three layers and four 100 ms frame durations | 3376 | `910a50be3184f5a7e60a4755c8a2c51538e80d7de653a4d0fafd3e02742c50ff` |

This is emulator/Chrome 124 coverage, not verification on the reviewer's physical Samsung tablet or every browser version. It does not establish full desktop feature parity.

## Screenshots

### Before: startup error

![Original build rejected by Android Chrome's 4096 limit](before-startup.png)

### After: editor running

![Fixed candidate running in Android Chrome](after-startup.png)

### Before: Download clipped below the dialog

![Original PNG menu with Download out of reach](before-download-menu.png)

### After: touch-scrolled menu in landscape

![Download visible inside the bounded menu](after-touch-menu.png)

### After: portrait

![Portrait touch-scrolled menu with Download visible](after-touch-menu-portrait.png)

### Android Downloads: project extension

The `.pixel.txt` entry is the earlier reproduction; `.pixel` is the fixed download.

![Android Chrome keeps the native project extension after the MIME fix](android-project-download.png)

### Android Downloads: exported images

![Exported PNG and GIF appear in Android Chrome Downloads](android-downloads.png)

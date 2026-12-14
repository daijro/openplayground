# PixelCraft browser compatibility validation

Tested the Playground patch against PixelCraft `34acc8b` (v0.13.1), with Rust stable 1.99.0 and the `wasm32-unknown-unknown` target.

## Automated checks

- `node scripts/build.mjs check aseprite head`: passed.
- `node scripts/build.mjs build aseprite head`: passed, including the optimized Wasm bundle and ZIP packaging.
- `node --test tests/build.test.mjs tests/releases.test.mjs tests/pixelcraft.e2e.test.mjs`: 9 passed, none failed or skipped, with that bundle installed locally.
- Full `npm test`: 211 tests, 129 passed, 41 failed, 41 skipped. This checkout only has the PixelCraft application bundle installed; the remaining failures include unavailable Word, PhotoCraft, Lemon and other application fixtures. The full suite is not claimed green. Before the patch/install, the same checkout had 42 failures (including missing host ZIP tooling); after providing ZIP tooling it had 41. The focused PixelCraft startup test reproduced the native-thread panic before the runtime patch.

## Manual browser checks

Using the actual optimized Wasm application served by Playground:

- Opened About and confirmed v0.13.1.
- Changed a three-color palette selection, checked the batch preview, applied it, then verified Undo and Redo.
- Resized the sample from 48×48 to 24×24, observed the completed background-job result, then undid it.
- Drew on the sample, saved `PixelCraft-browser-fixed.pixel` into browser storage, closed its tab, and reopened it through the browser file picker. The reopened document retained its 48×48 dimensions, three layers and four frames.
- No browser console errors during the final save/reopen check.

## Scope and limitations

All changes belong to Playground's downstream compatibility patches and build configuration. PixelCraft's upstream repository is unchanged. Native recent-file workers and output authorization remain behind their native target configuration.

The browser task adapter defers work onto the main event loop; it does not create Web Workers. Heavy work can still block the UI, and cancellation cannot interrupt a task while it executes. These checks establish the exercised workflows, not full desktop/browser feature parity.

## Screenshots

### Installed version

![About showing v0.13.1](version-0.13.1.jpg)

### Palette batch preview

![Three selected colors and live palette adjustment](palette-batch-preview.jpg)

### Completed resize

![Resize completed at 24×24](resize-job-complete.jpg)

### Browser save

![Saved project present in browser storage](browser-save-complete.jpg)

### Reopened project

![Saved project reopened with layers and frames](reopened-project.jpg)

# Full-suite results

Command: `npm test -- --test-concurrency=2`, with ZIP tooling on PATH and the fixed PixelCraft bundle installed.

**217 tests: 135 passed, 41 failed, 41 skipped.** The full suite is not green.

The 41 failures below are the same failures observed on the base checkout, which has only the PixelCraft application bundle installed. They include missing Word, PhotoCraft, Lemon and other application fixtures used by shell, font and integration tests. The base checkout also had a missing-ZIP-tool failure; providing the tool resolved that environmental failure.

An earlier run with default parallelism also failed `a reject that arrives after a conflict kept the edit as a draft leaves newer local work alone`. Its isolated rerun passed, and it passed in the final concurrency-limited full run. No change to the shared-session implementation is included here.

## Existing failures by name

- "Alternative naming" shows each card under the name and icon of the app it is an alternative to, and is remembered
- /shell/apps.json lists the installed apps with their channels and file types
- ?alt=true and ?head=true turn the switches on (head warning the first time), on the dashboard and app pages
- Delete from the fan asks first
- Esc, a click outside and the Files button close the fan
- Files fans out the stack; its Open Files item opens the explorer popup, and Esc closes it
- Files fans out the ten most recent files, newest nearest the bar, then Open Files
- Lemon uses the supplied icons and starts under its canonical URL with the Playground bar
- License shows the app’s copyright, its licence terms and warranty notice, and that Playground changed it
- Outlook is excluded and merely visiting an app never joins a room
- Source links the app’s code at this build’s version and the patches at the Playground commit that built it
- allowed at the prompt: onList gets the fonts and a notice says so
- allowed in the site settings while the page is open: the fonts arrive without a reload
- allowed on an earlier visit: onList gets the fonts at startup, unasked, and load reads their files
- alternative naming keeps an app icon when no commercial icon is supplied
- an app that reports its own state is warned about only when it has unsaved changes
- an unavailable service reports an error without losing the selected files
- clicking a file opens it in its app
- dragging a file out of the fan drops it on the app as a file
- every installed app serves its own URL and redirects old links with their query and nested path
- file rows carry the icon of the app that opens them; download works
- folding the bar in fullscreen isn’t kept: leaving fullscreen brings the bar back as it was
- fullscreen folds the bar away with its tab showing, and the bar’s button leaves fullscreen
- keys typed in the fan stay out of the app
- leaving after working in the app asks first
- not asked yet: request() two frames after a click asks the browser, once per page
- owners can identify and remove offline members without counting them as connected
- right-clicking a file offers every app that opens its type, each with its icon
- right-clicking a file offers its apps and actions; Rename edits the name in place
- share selected files, join with a size preview, and export without overwriting personal files
- the bar folds away with its arrow, comes back from the tab at the top center, and remembers
- the bar reads Source, License, then Files
- the bar sits above the app, and the app canvas starts below it
- the bar’s Playground link carries the ArtCraft icon
- the switcher lists every installed app and links to each one
- the version shows this build’s label
- with "Alternative naming" on, the switcher and the tab use the alternative names and icons
- with "Use latest commits" on, the switcher links to latest-commit builds
- with no files the fan says so and still offers Open Files
- without the Local Font Access API (Firefox, Safari): nothing shows and nothing throws
- without the app list, the bar still has Files and Fullscreen

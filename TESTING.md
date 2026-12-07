# Verification

## CI QR damage scan deadline (7 December 2026)

GitHub run `47750827924` failed five Python checks: a full-size linear image
could not finish QR damage inspection, and four tiny Code 128/EAN-13 uploads
returned no result. The damage helper gave its locator a separate 150 ms
deadline, so slower processing vetoed already-proven linear readings despite
time remaining. The locator now shares the existing 700 ms helper budget,
still capped by the reader's 2.5-second deadline. Incomplete inspections still
withhold unique results, and payload, geometry and ambiguity checks are unchanged.

Eight new regressions use the real images, locator and decoders with controlled
clocks. They reproduce all five failures with 200 ms of locator work and retain
rejection when either the helper or request deadline expires. All five positive
regressions failed before the fix; the three expiry controls passed. A separate
slower-clock reproduction also recovered all five cases after the correction.
All 64 focused damage/API/batch checks pass, including conflicting and unreadable
neighbor cases. The full local Python suite passes **655 tests**, with one
existing Windows skip. OpenAPI and offline manifest checks pass.

The workflow's API damage benchmark completes without errors or unexpected
outputs: **157/171** exact positive reads and **48/48** negative rejections.
These are development fixtures, not a new held-out or real-phone accuracy claim.

This is local Windows verification and controlled timing, not a new GitHub
Actions result. The failed CI run remains failed until updated code is pushed
and a new run completes.

## Application audit repairs (7 December 2026)

The six confirmed audit findings are repaired. Offline release **1.13.3** pins
all 81 core asset responses to SHA-256 hashes and a content-specific cache name.
Install and repair verify the complete download batch before writing it;
readiness checks stored bytes. Missing or unreadable cached files recover only
from a matching network response. Mismatched release files return HTTP 503.
CI checks the generated manifest with `tools/update-offline-manifest.py --check`.

Both upload endpoints reject image dimensions above 65,535 pixels with HTTP 413
before loading pixels. Working images, rotation and enlargement also respect
that shared native decoder limit. The exact boundary is exercised through the
real decoder on both axes and endpoints. Unsigned 16-bit grayscale PNGs use
full-range conversion, preserving exact transparent samples before quantization.
Regressions verify exact QR payloads and bytes, flat images and transparency.

Browser regressions cover clearing lab samples and stale photo completions on
page exit, including a persisted page lifecycle, and destroying the embedded
scanner without sending a false error. Benchmark labels display the intended
multiplication sign, middle dots and em dash.

Initial audit checks, before integrating the newer GitHub commits:
**588 Python tests passed**, one existing Windows skip and
one upstream Starlette/HTTPX deprecation warning; **742 JavaScript tests passed**.
The OpenAPI export, strict TypeScript declarations, React production build and
offline manifest check also pass. Targeted regressions were first observed
failing before their fixes. Independent reviews approved all six repairs.

After integrating GitHub's three newer EAN-13, QR text and phone-photo fixes,
the combined release passes **647 Python tests** (one existing Windows skip,
no warnings) and **775 JavaScript tests**. The offline manifest, OpenAPI export,
strict TypeScript check and React production build also pass. The regenerated
offline manifest includes the latest scanner worker in release **1.13.3**.

A fresh local browser installation reached Offline ready. A separate synthetic
camera surface verified lab capture, empty samples on navigation back, camera
restart, benchmark cancellation and corrected symbols, and embed camera startup.
The browser test tab became unavailable before confirming an embedded cart
result; automated embed integration tests passed. This pass does not measure
recognition accuracy, physical Android/iPhone cameras, production load, Linux CI
or a server-disconnected browser reload.

## Number-system-1 UPC-E withheld (16 November 2026)

The fix below returns the whole EAN-13 when a tilted label is crossed only
through its left half. It could not help when the right half is covered or cut
off: the image then holds a complete number-system-1 UPC-E symbol and nothing
in it contradicts that reading. Both readers now stop reporting a
number-system-1 UPC-E while EAN-13 is among the formats being read;
[RECOVERY-UPDATE.md](RECOVERY-UPDATE.md) states the rule. The offline cache is
**1.13.2**.

This deliberately gives up real number-system-1 UPC-E labels in mixed-format
reading, since no image evidence separates one from a covered EAN-13. A
request that excludes EAN-13 still receives them. UPC-E in number system 0 is
unaffected.

`tests/fixtures/ean-left-half-alias.json` was regenerated for this rule. It now
has 27 images: the 16 tilted labels, eight labels with the right half covered,
squarely or by an edge slanted 30°, and three real number-system-1 UPC-E
labels, which now expect no value. Its SHA256 is
`2e83046d177b9f74c0148c9e9168299377eb16d457dc4e427a2ccec88aeb1e7e`; the hash in
the section below belongs to the earlier 19-image file. On the previous code
both readers returned a UPC-E for all eight covered images and for the three
UPC-E labels. Both now match all 27, and with EAN-13 excluded both return the
UPC-E named in each image's parameters. It is not held-out evidence.

A larger covered set was run outside the repository: 140 generated images of
twenty such EAN-13 numbers, and ten controls whose left half spells no UPC-E.
It has square covers at two sizes, cover edges at six positions across 3.5
modules, edges slanted 15° to 45°, labels turned 5° to 20° and a grey cover. Wrong UPC-E
values before and after:

| Reader | Before | After |
| --- | ---: | ---: |
| Browser, imported image | 112/140 | 0/140 |
| Browser, live mode | 103/140 | 0/140 |
| Browser, EAN-13 and UPC-E allowed | 112/140 | 0/140 |
| API | 136/140 | 0/140 |

No image in that set returned any value afterwards, the controls included. The
checks from the section below were repeated. The 144 full-circle tilted reads
and the number-system-0 UPC-E and EAN-13 controls are unchanged on both
readers. Of the 384 rough tilted reads, the three that returned the correct
EAN-13 together with a UPC-E now return the EAN-13 alone, on both readers. The
real number-system-1 UPC-E label read in 24 of 24 rotations before and in none
now; with EAN-13 excluded it still reads in all 24 on both readers.

Across the 2,400 previously published corpus images the intended difference is
confined to `recovery-format-safety.json`. Its 21 number-system-1 UPC-E truths
are no longer reported, its other 35 expected values still are, and the one
known wrong extra value in that set, itself a number-system-1 UPC-E, is gone.
That set moves from 41/42 to 21/42 exact images on both readers. Totals:

| Reader | Before | After |
| --- | --- | --- |
| API | 1,759/1,919 exact, 1 wrong extra | 1,738/1,919 exact, none |
| Browser | 1,753/1,919 exact, 1 wrong extra | 1,735/1,919 exact, none |

Negatives stayed at 481/481 throughout. Outside that set, three API and four
browser cases differed between the paired runs, in both directions. All seven
are `small-in-frame` Code 128, QR or EAN-13 images that the change does not
touch. Rerun alone three times they read on both versions in most runs, with
single misses on the old code as well as the new. The totals in the section
below differ from these "before" figures by the same kind of timing variation.

The full Python suite passes **629 tests** and the JavaScript suite **762
tests**. TypeScript declarations, the OpenAPI export check, the React
production build and the four workflow benchmark commands pass. This is
validation in a two-core Linux sandbox on Python 3.14 and Node 22, not a GitHub
Actions result. Physical phones, cameras, printed labels and real covered or
glare-struck labels were not tested.

## Left-half UPC-E fix (16 November 2026)

The native reader can cross a tilted EAN-13 from its start guard to its centre
guard only. For about one EAN-13 number in ten those bars are a checksum-valid
number-system-1 UPC-E, and both readers returned that UPC-E alone at roughly
30° to 60° of tilt. Each now makes one source-aligned EAN-13 reread of such a
result, the browser of only the region around it, and returns the complete
EAN-13 when its own left half spells exactly the reported UPC-E; [RECOVERY-UPDATE.md](RECOVERY-UPDATE.md)
states the rule. The API change is commit `5ea67db`. The browser change follows
it with offline cache **1.13.1**.

`tests/fixtures/ean-left-half-alias.json` is a new development regression set
of 19 generated images: 16 such labels at -45°, 30°, 45° and 60°, and three
real number-system-1 UPC-E labels. Its SHA256 is
`2c940722c59ef4b15f50874b04e069e7ff5e90f8a32c9a2309f331cb8e08be5f`. Before the
fix the browser and API readers each read 3/19 exactly and returned 16 wrong
UPC-E values. Both now read 19/19 with none. It is not held-out evidence.

Larger generated checks were run outside the repository. Rotating six affected
numbers in 15° steps gave 72 wrong UPC-E values in 144 browser reads before and
none after. Forty affected numbers at eleven angles from 0° to 90° gave 200
wrong values in 440 API reads before and none after. With blur, noise, low
contrast or JPEG compression at 25° to 65°, 258 of 384 affected reads returned
a wrong UPC-E before and 3 after, on both readers. Those three return the
correct EAN-13 together with the UPC-E, a first-pass conflict that the existing
two-result check leaves unresolved. Real UPC-E labels in both number systems
and unaffected EAN-13 controls read the same before and after. An EAN-13 whose
right half is exactly hidden still reads as UPC-E: the image then holds a
complete UPC-E symbol and nothing in it contradicts that.

Across the 2,400 previously published corpus images, API totals are unchanged
at 1,756/1,919 exact reads, 481/481 negatives rejected and the one known wrong
extra value. The browser reader had 1,755/1,919 exact reads before, with the
same negatives and known extra, and in the browser run the new reread decided
no result in those corpora. Paired before-and-after runs made under concurrent
load differed in eight API cases, four each way, and in four browser cases.
All twelve are `small-in-frame` images, among them QR and Code 128 labels the
change cannot reach. Rerun alone three times, all twelve read on both versions,
apart from two single misses on the unchanged API code.

The full Python suite passes **616 tests**. The JavaScript suite has **753
tests**; the 24 new ones pass. Of three full local JavaScript runs, one passed
all 753 and two each had one failure in a different unchanged
wall-clock-budget test, the `qr-geometry` tiny finder and the frame-fusion
worker test; both pass when rerun. TypeScript declarations, the OpenAPI export
check, the React production build and the four workflow benchmark commands
pass.
This is validation in a two-core Linux sandbox on Python 3.14 and Node 22, not
a GitHub Actions result. Physical phones, cameras and printed labels were not
tested.

## CI deadline regression fix (14 November 2026)

GitHub's Python job for `f7bccbc` missed
`ean13/qr-upgrade-ean13-label-3/small-in-frame-2`. The linear decoder had a
valid result, but a later QR search could exhaust its separate 100 ms locator
slice on a slower CPU and veto that result. The two bounded tiny-source QR
geometry phases now share the existing 1.2-second helper deadline, still capped
by the 2.5-second request deadline. Incomplete searches still withhold unique
results; exact payload, format, byte and source-coordinate checks are unchanged.

Three new production-upload regressions verify a complete 200 ms locator and
continued rejection when the helper or request budget expires. The positive
regression failed on the committed code and passes with the fix. The full local
Python suite passes **569 tests**, with one existing Windows skip. A separate
full-reader reproduction reads the exact EAN bytes at normal, 1.5x and 2x
simulated processing time; the committed code misses at both slower settings.
Rerunning the published damage corpus preserves **153/171** exact API reads,
48/48 negative rejections, zero wrong outputs and zero lost correct cases.
This is Windows validation with controlled clocks, not a new Linux CI result.
The published damage-recovery benchmark below remains a historical snapshot
of the earlier frozen decoder sources.

## Damaged-code recovery (14 November 2026)

The [damage recovery update](DAMAGE-RECOVERY-UPDATE.md) passes **729 JavaScript
tests** and **566 Python tests**, with one existing Windows platform skip and
the upstream Starlette/HTTPX warning. TypeScript declarations, the OpenAPI
export and React production build pass. All 44 copied and built React runtime
assets match the corresponding source files.

New checks exercise QR erasure constraints, raw bytes, separate labels, damaged
linear rows, complete source margins, clipped symbols, deadlines, and the
known false native UPC-E reading. The extra QR geometry search retains caller
and total deadlines without prematurely withholding a proved tiny Code 128.
The public upload regressions make 17 real decoder requests through the
production endpoints. An additional Uvicorn loopback smoke run passes the same
17 HTTP uploads, checks four served assets against source, and stops its server.

Camera component and integration tests use generated pixels and actual local
WASM. A six-exposure sequence misses on each original frame, then produces one
exact-byte callback after two disjoint combined bursts. Checks cover small
translations, rotation rejection, moving bright occlusions, permanent holes,
near-payload label switching, reuse/reset, oldest-frame expiry, one-/two-/three-
frame settings, native/fused transitions and conflict preservation. Explicit
targets remain exact while automatic detail crops include original margins.

The [fresh paired evaluation](benchmark-results/damage-upgrade/README.md)
reports recognition separately, including incorrect outputs, remaining misses,
regressions, negative controls, timings and complete source/dependency hashes.
Old corpora are development data. Fresh outputs were not used to tune this
release. Fresh browser/server image results improve from 151/150 to **154/153
out of 171**, with zero wrong outputs and zero lost correct cases. Both reject
48/48 negatives. Both byte/label suites retain 54/54 positives and 8/8 negative
rejections. [Validation metadata](benchmark-results/damage-upgrade/validation.json)
records the test counts, asset hashes and HTTP checks. Fixed-image live retry-zero reports do not evaluate camera acquisition,
frame fusion or end-to-end confirmation speed.

Offline cache **1.13.0** includes the new QR damage and camera fusion modules;
readiness and static-serving tests require them. Android Chrome-like and iPhone
Safari-like lifecycle simulations pass. Physical phones, actual mobile browser
camera behavior, a new offline-install session, Docker/Linux execution and a
licensed Scanbot comparison were not tested.

## Motion blur and tiny codes (14 November 2026)

The [source-signal update](MOTION-TINY-UPDATE.md) passes **684 JavaScript tests**
and **521 Python tests**, with one existing Windows platform skip and the
upstream Starlette/HTTPX deprecation warning. TypeScript declarations, the
OpenAPI export and the React production build pass. Copied and built React
decoder assets match the final source files. CI runs JavaScript test files
serially (`node --test --test-concurrency=1 tests/*.test.mjs`) so unrelated test
processes do not compete for the real decoder's deadlines.

The new checks cover original grayscale forward models, complete symbol and
quiet-margin evidence, source coordinates, exact native bytes, allowed
formats, conflicting and equal-value separate labels, malformed helper
observations, unfinished searches and native calls that overrun a deadline.
The new SDK image regressions exercise all 18 severe motion/tiny cases from the
previous QR corpus through the real local WASM worker. Their clock is controlled
to test functionality; separate recognition benchmarks retain production clocks.
Upload tests exercise all 18 through the production endpoint, plus POS
duplicate/distinct-image confirmation. An additional actual Uvicorn HTTP run
also reads all 18 exactly and verifies that served worker/helper files match
source. No server remains running from that smoke test.

Recognition is measured separately in the [paired evaluation
report](benchmark-results/signal-upgrade/README.md). Earlier corpora are now
development data. The fresh damage and byte/label fixtures were frozen before
updated decoder outcomes were inspected; both sides use the same scorers and
complete isolated runtimes. Negative controls, incorrect extra readings,
regressions, per-condition counts and host timings remain in the reports.
The fresh unrestricted browser/API commands retain exit code 1 because the
same native UPC-E false reading exists before and after this update. Fresh
POS profiles and byte/label controls have zero incorrect values. There are no
regressions across the six profiles; this is not a globally zero-error claim.

All four existing CI benchmark commands pass on these frozen sources. On the
original development corpus the browser reads **155/171**, the API **156/171**
and the standalone experimental Code 128 engine **44/57**, each with 48/48
negative rejections and no incorrect values or runtime errors. The small Code
128 demonstration also passes its command. These are development scores and
are separate from both the latest QR-update corpus and the fresh evaluation.

Offline cache **1.12.0** includes both new helpers and readiness tests require
them. Existing Android Chrome-like and iPhone Safari-like lifecycle simulations
remain part of the passing suite. These simulate capabilities: physical phones,
camera optics, real mobile browsers, a new offline-install session, Docker/Linux
execution and a licensed Scanbot comparison were not tested.

## QR capture and recovery update (14 November 2026)

The [QR update](QR-UPDATE.md) passes **604 JavaScript tests**, **431 Python tests**
(one existing Windows platform skip), TypeScript declaration checks, OpenAPI
validation and the React production build. The copied and built React decoder
assets match the final source files. The Python suite retains its upstream
Starlette/HTTPX deprecation warning.

New checks cover measured finder geometry, grid sampling, source margins, native
raw bytes and presentation, new blur recoveries through the actual local WASM,
separate-frame SDK confirmation, allowed formats, equal-value neighbouring
labels, and capped or unfinished crop searches. The app and SDK propagate
withheld evidence so an incomplete earlier read cannot be forgotten before
accepting another source crop. Source crops from one exposure supply only one
confirmation observation. QR generation tests check all correction levels,
PNG/SVG borders, invalid requests and compatibility with earlier defaults.

The **37 mobile capability/lifecycle simulations** pass for Android Chrome-like
and iPhone Safari-like profiles. These execute simulated browser capabilities,
not Android Chrome, iPhone Safari or physical cameras. Docker/Linux execution,
physical phones and a licensed Scanbot comparison were unavailable. The new
offline cache is **1.11.0** and requires both QR geometry and recovery modules;
automated cache tests cover missing assets, without a new real-phone offline
installation check.

Software test counts are separate from recognition accuracy. The
[paired QR evaluation](benchmark-results/qr-upgrade/README.md) uses the complete
baseline runtime at `1821c9324b492af5f42024a1e7efb7345e7942ac` and the same scorer
on both sides. It reports fresh synthetic exact reads, incorrect values,
retained failures, per-format changes, raw-byte checks and host timings. The
live retry-zero profile is one worker request per still image; the source-crop
and confirmation simulations above are separate evidence. Earlier fixture
sets are development evidence for this update.

All four existing CI benchmark commands pass on the frozen sources: the original
development corpus gives browser **138/171**, API **138/171**, and experimental
Code 128 **44/57** exact positives, each with **48/48** negatives rejected and
zero unexpected values or runtime errors. The eight-image Code 128 demo gives
the experimental engine **6/6** positives and **2/2** negative rejections; its
standalone ZXing comparison retains one missed positive. These old development
fixtures are separate from the fresh paired results.

## Independent decoding update (14 November 2026)

The [independent-decoder update](INDEPENDENT-DECODER.md) passes **568 JavaScript tests**, **383 Python tests** (one existing Windows platform skip), TypeScript declarations, OpenAPI validation and the React production build. New tests use the actual local WASM engines and API reader to check the known wrong Code 128 image, tiny-label recovery, raw bytes, GS1/control/FNC4 preservation, neighbouring labels, format restrictions, source-bar agreement, bounded work, missing assets and the offline cache. The SDK regression confirms the corrected result only after a second distinct simulated frame. The comparison tool preserves historical reports and distinguishes the new decoder configuration.

The service-worker cache is **1.10.0** and includes the local independent decoder. Static-serving tests check the additional WASM, licenses and matching source archives. Both engines load locally before readiness. Native API tests use pyzbar 0.1.9 with the Windows wheel's ZBar 0.10; browser tests use ZBar 0.23.90. The existing upstream Starlette/HTTPX test warning remains. Linux/Docker execution, physical Android/iPhone cameras and a licensed Scanbot comparison were not available. Camera capability simulations do not test those devices.

Software test counts are separate from recognition results. See the [paired evaluation report](benchmark-results/independent-upgrade/README.md) for exact reads, incorrect values, retained misses, byte-level semantic checks, latency and reproducible commands. The frozen image evaluations use the full baseline runtime at commit `a86a7d14f58eadc409ba0e8bd72d23442aba0cfa` and the same scorer for both versions.

## Recognition update (13 November 2026)

The previous [recovery update](RECOVERY-UPDATE.md) passed **532 JavaScript tests**, **337 Python tests** (one platform skip), TypeScript declarations, React production build and OpenAPI validation. New coverage included a naturally unreadable downscaled barcode recovered from source pixels with the real WASM decoder, scratched QR images, independently encoded and rotated UPC-E labels beside EAN, bounded automatic recovery, guarded exposure, and duplicate-frame rejection across resolution changes. Android Chrome-like and iPhone Safari-like capability/lifecycle simulations passed; these do not run actual mobile browsers or physical cameras. Offline cache version was 1.9.0; its lifecycle was tested automatically, without a new physical-phone or offline-install test. Synthetic evaluation results and any incorrect readings are reported separately from these passing software tests.

## Embedded camera update (0.9.0)

Verified on 13 November 2026:

- **385 Node tests passed; 287 Python tests passed, 1 skipped** (the existing Windows symlink restriction). Python retains the upstream Starlette HTTPX adapter warning. The Python suite used a workspace temporary directory because the sandbox's default numbered-temp directory could not be created.
- The SDK has **47 checks**, including supported/unsupported hardware controls, serialized constraints, preserved zoom/torch/resolution/focus, camera switching, explicit capture profiles, normalized targets, candidate callback cancellation, and accepted-scan pausing. Changing controls, targets or options after confirmation cannot emit another event; explicit rescan or a new start/import is required. Real bundled-WASM checks exercise Code 128/QR, adjacent-label conflicts, source coordinates, detailed crops and adaptive immediate capture with independent confirmation evidence.
- Source and worker crop retries cannot accept a lone partial result when a deadline leaves another planned crop unchecked. Existing conflicts remain visible. Deterministic deadline tests cover live and image budgets; a pre-existing mocked worker test now uses a controlled clock so CPU contention cannot change its geometry assertion.
- **15 controls tests** cover letterboxed/portrait geometry, keyboard aiming, tap selection, supported hardware, effective-option synchronization and cleanup. **13 comparison tests** cover exact truth, leading zeros, wrong-first/eventual-correct accounting, interrupted trials, strict paired reports/CLI export, optional Scanbot API contracts and actual bundled-WASM confirmation.
- TypeScript usage/declarations, the OpenAPI export check and the React production build passed. The existing four CI benchmark commands passed: browser **128/171**, unrestricted API **126/171**, experimental Code 128 **44/57** exact development positives; each damage benchmark rejects **48/48** negatives with zero unexpected results/errors. These synthetic development results do not show a recognition-rate improvement.
- Browser verification used generated labels through a canvas-backed simulated camera, with the real local WASM decoder. It checked full-view conflict rejection, tap targeting and exact confirmation, a requested 3840×2160 detail source, flashlight/zoom state, camera switching to unsupported controls, adaptive selection and the confirmation pause. In the demo POS, controls preserved quantity one; explicit next-scan increased it to two. Desktop and 390px layouts were inspected. The React production example mounted, unmounted and remounted its controls without console errors.
- A five-second synthetic benchmark trial completed with the expected Code 128 value, no wrong confirmations and an exported JSON report marked `synthetic`. The Scanbot option reported its unconfigured state without recording a trial. This validates the workflow, not real-device latency or vendor performance.
- Offline cache **1.6.0** includes the new SDK controls/capture helper and comparison assets. With the preview server stopped and its port verified closed, a clean cached JavaScript example reloaded and decoded `DEMO-TEA-01` in explicit one-frame image mode. Readiness rejects the older cache lacking `camera-controls`. Scanbot vendor assets/licenses are not precached. Host React/POS apps still own their own service worker and business-data caching.

Physical Android/iPhone cameras and a licensed Scanbot binary were unavailable. Hardware controls were simulated; a phone-width layout is not a Safari/Android device test. The comparison harness uses a common full-image capture/confirmation pipeline and does not benchmark the complete SDK camera pipelines. See [SDK.md](SDK.md), [reusable controls](web/sdk/CONTROLS.md) and [COMPARISON.md](COMPARISON.md).

Run `node --test tests/*.test.mjs` and `python -m pytest -q`, plus the TypeScript, OpenAPI and React commands below. On restricted Windows environments, pass a new writable `--basetemp` directory to pytest. The comparison guide includes the paired-report command.

## Business integration update (0.8.0)

Verified on 13 November 2026:

- **331 Node tests passed; 280 Python tests passed, 1 skipped** (the existing Windows symlink-creation restriction). Python retains the upstream Starlette HTTPX test-adapter warning.
- The camera SDK has 27 tests covering cancellation during permission/image loading, camera/worker cleanup, option changes, callback reentrancy, stale replies, distinct frames/pixels, ambiguity, and explicit rescan. Tests also run the bundled WASM on actual synthetic Code 128 and QR images. Camera lifecycle tests simulate browser capabilities; they do not operate physical Android/iPhone cameras.
- The examples add 18 Node checks for exact catalogue matches, duplicate scan-event IDs, legitimate quantity increments, integer-cent totals, and offline readiness/update handling. Three Python checks decode the included demo-label PNG files with the actual native reader.
- The JavaScript client has 10 HTTP transport checks; the Python client has 11 checks including real loopback HTTP requests forwarded into the production FastAPI app. A separate JavaScript integration run against Uvicorn generated and read a label, confirmed one POS image with an explicit one-frame policy, and rejected conflicting images. Redirect refusal, cancellation/timeouts, raw multipart bytes, leading zeros and HTTP error metadata are covered.
- Hosting checks exercise malformed configuration, customer isolation and key rotation, shared per-customer limits, rate-window reset/Retry-After, concurrency reservation and cleanup, admission before body reads, upload timeouts, private metrics and metadata-only logging. Public non-API POSTs bypass upload buffering. Deployment examples contain deliberately invalid placeholder keys and no live credentials.
- TypeScript checked the SDK and API client declarations plus valid/invalid usage examples. The committed OpenAPI export is current. The pinned React/Vite production build passed without warnings. The JavaScript package dry run includes its entry point, declarations, README and license; the Python client wheel built successfully.
- Browser verification checked desktop and phone-width layouts, imported-image rejection at two-frame confirmation, exact SDK callbacks at one frame, unknown POS catalogue rejection, and React mount/unmount/remount. With the local API/static preview server stopped and its port verified closed, the cached JavaScript example reloaded and decoded `DEMO-TEA-01`; the cached POS example also reloaded and accepted intentional manual catalogue entries. The screenshot is evidence of the demo UI, not a real financial transaction.
- Offline cache **1.5.0** includes the SDK and static integration examples. Example readiness requires the `integration-examples` feature. SDK imports alone do not cache a host app; React and other host applications supply their own service worker and offline business-data behavior.
- All four existing CI benchmark commands passed. Synthetic development results remain browser **128/171**, unrestricted API **126/171**, custom Code 128 **44/57** exact positive images; each rejects all **48/48** negatives with zero unexpected results/errors. The eight-image Code 128 demonstration also passes. No increased recognition rate is claimed for this integration release.

Docker and nginx executables were unavailable here, so deployment templates were inspected and configuration-tested but not launched. Physical phones, production load, distributed quotas, durable billing and business-specific workflows remain outside this verification. Admission counters are documented as single-process and reset on restart. See [INTEGRATION.md](INTEGRATION.md), [SDK.md](SDK.md) and [HOSTING.md](HOSTING.md).

From the project root, reproduce the integration checks with the existing full test commands, plus:

```powershell
python tools/export-openapi.py --check
npm exec --yes --package=typescript@5.9.3 -- tsc --strict --noEmit --lib ES2022,DOM --module NodeNext --moduleResolution NodeNext tests/client-types.mts
cd examples/react
npm ci --no-audit --no-fund
npm run build
```

## Live scanner update (0.7.0)

Verified on 13 November 2026:

- **276 Node tests passed; 222 Python tests passed, 1 skipped** (Windows symlink creation unavailable). The Python test client emits its existing upstream HTTPX adapter warning.
- New tests include 42 browser POS-policy checks, 25 actual-app camera/import integration checks, 14 quality/region tests, 16 worker checks and 5 benchmark CLI checks. They cover raw-byte/text identity, conflicts despite a majority, duplicate pixels, stale replies, setting changes, image-import isolation, sharpest-frame selection, bounded buffering, image coordinates, allowed formats on native passes, and offline-only dependencies. Camera integration uses generated pixels and controlled worker results; real decoder behavior is tested separately with the bundled WASM.
- Actual bundled-decoder regressions preserve the known EAN-13/UPC-E conflict for the policy to reject and restrict formats before the first native pass. Two off-centre crop-routing tests deliberately force the first full-image attempt to miss; they verify real crop decoding and coordinates, not an improvement over an unreadable original.
- Development benchmarks for the enhanced worker, both unrestricted and with the default POS format allowlist, each read **128/171** positive images exactly, reject **48/48** negatives, and return **zero unexpected values or errors**. They retain every previously exact read. These runs show **no additional exact reads** on this synthetic set. Reports: [enhanced](benchmark-results/live-scanning/worker-enhanced-dev.json), [POS formats](benchmark-results/live-scanning/worker-pos-dev.json). Each records the worker and helper hashes. These are worker image tests, not live confirmation or frame-selection accuracy measurements.
- The actual browser UI was checked at desktop and 390px phone widths. A generated image could not satisfy the default two-frame POS requirement; explicitly selecting one frame accepted its exact Code 128 value. After stopping the preview server and reloading from cache, a two-code image produced a conflict without adding a history entry. Existing history survived the service-worker update. This verifies local browser/offline behavior, not physical Android/iPhone cameras.
- The offline bundle is **1.4.2**, including `pos-policy.js`, `frame-analysis.js` and `capture-selection.js`. The app requires the `live-pos` capability before reporting its updated offline files ready.

The controls, defaults, time/pixel limits and remaining limitations are explained in [LIVE-SCANNING.md](LIVE-SCANNING.md). POS mode starts off; frame selection and detected-region retries start on. Quality scores and region proposals are heuristics, and agreement does not guarantee a correct product identifier. No real-phone recognition-rate or Scanbot-parity claim is established.

Reproduce the new development measurements from the project folder:

```powershell
node tools/benchmark-accuracy.mjs --corpus tests/fixtures/damage-stress-dev.json --enhance-live --output data/local/enhanced-worker.json
node tools/benchmark-accuracy.mjs --corpus tests/fixtures/damage-stress-dev.json --enhance-live --pos-formats ean13,upca,code128,qr --output data/local/pos-worker.json
```

Create `data/local` first if needed. The default benchmark mode is still-image decoding. `--mode live --retry-index 0` evaluates one live retry profile on each still fixture; it does not simulate a camera burst. Historical verification sets already examined during development are not fresh held-out evidence for this update.

## POS decoding update (0.6.0)

Verified on 13 November 2026:

- **219 Python tests passed, 1 skipped** (Windows symlink creation unavailable), and **174 Node tests passed**. Python emitted an upstream Starlette warning about its current HTTPX test-client adapter.
- The added checks comprise **67 POS HTTP tests**, **40 decision-policy tests**, and **24 reader-format tests**. They cover native format restrictions on the first and recovery passes, strict options, two- and three-image agreement, single-image mode, duplicate pixel detection, same-label multiple detections, conflicts despite a majority, request isolation, image normalization, authentication, shared byte/pixel budgets, and resource cleanup on success and failure.
- Actual decoder fixtures verify the known angled EAN-13 image: an EAN-13 allowlist returns its correct value; explicitly enabling UPC-E as well returns `ambiguous` with no selected value. A separate invalid-checksum regression returns `rescan` with no candidate. These are targeted regressions, not a new overall accuracy measurement.
- Two actual QR codes with identical payload bytes but different ECI text encodings cannot confirm each other. Agreement requires exact canonical format, raw bytes **and decoded text**; encoding disagreements return `ambiguous`.
- The existing CI development benchmarks also pass: browser 128/171 exact positives, unrestricted API 126/171, and custom Code 128 44/57. Each rejects all 48 development negatives without unexpected results. The eight-image Code 128 development demo also passes. These are synthetic development checks, not fresh held-out evaluation or a test of real cameras.
- The new endpoint is stateless. Its tests use generated images, including near-identical pixel variants to test evidence counting. Distinct pixels do not establish separate physical camera captures. Repeated wrong readings can still agree, and the POS must perform its own catalogue lookup.

The existing unrestricted endpoint and browser scanner retain their decoding behavior, including the known broader-verification ambiguity described below. The POS mode adds a conservative decision policy; it does not remove every native-decoder failure. Docker's file list now includes `pos_decoding.py`; a Docker image build and physical-phone testing were not run locally for this backend update.

See [POS-DECODING.md](POS-DECODING.md) for configuration and request examples. Reproduce both suites from the project folder with the commands below; GitHub Actions discovers the added Python tests automatically.

## Damage-testing update (0.5.0)

Version 0.5.0, verified on 12 November 2026:

- **88 Python tests passed, 1 skipped** (Windows symlink creation unavailable).
- **174 Node tests passed**, including **35 Android/iPhone capability simulations** and actual bundled-decoder regressions.
- Generated and tested **657 synthetic images** across development, debugging and fresh verification sets. The final fresh verification contains 171 positives and 48 negatives. Browser exact reads improved 107 → 124; API reads improved 109 → 121. The custom Code 128 subset improved 39 → 46 of 57. All final readers rejected all 48 verification negatives.
- **The broader verification still fails on one known ambiguity**: both the browser and API's unchanged first decoder pass return a correct EAN-13 plus a wrong UPC-E on one angled image. That case is counted as unsuccessful, and the benchmark exits nonzero. Passing unit/regression tests does not mean the stress suite is error-free. See [DAMAGE-TESTING.md](DAMAGE-TESTING.md) for the full results and per-case reports.
- Simulations execute the shipped app/lab event handlers with specified browser capabilities; they do not run actual Android Chrome, iPhone Safari or mobile camera hardware. They found and now cover cleanup of a canvas stream when MediaRecorder construction throws. Details: [MOBILE-TESTING.md](MOBILE-TESTING.md).
- New recovery checks cover shaded and small codes, source-coordinate mapping, checked-format restrictions, source-bar direction, bounded sampling and allocation, and the two demonstrated false-reading families. The offline cache version is 1.3.0 so browsers can receive the changed worker and lab code. Its asset/update lifecycle is covered by the automated service-worker tests; no new physical-device or browser-rendering claim is made for this update.

GitHub Actions runs the development damage benchmarks for browser, API and custom readers after the suites. The separate final-verification commands are documented with their known failing result rather than quietly reclassifying that image or removing it.

## Previous Code 128 lab verification (0.4.0)

Verified on 12 November 2026.

- 75 Python tests pass; one Windows symlink test is skipped because this environment cannot create symlinks. Coverage includes the existing API, browser assets, dataset import, independent label groups, protected test splits, frame review, safe paths, image limits, and actual OpenCV video extraction.
- 107 Node tests pass. These include the existing scanner checks plus the custom Code 128 decoder, detector/rectifier, engine worker, capture lifecycle, exact benchmark accounting, and offline lab compatibility. The final core run passed all 102 then-existing Node tests and 75 Python tests; the three subsequently added benchmark tests and updated 24-test lab/service-worker subset passed separately.
- Custom-engine tests use independently encoded barcode pixels. They cover Code Sets A/B/C, ASCII 0–127, switching, SHIFT, GS1 FNC1, reverse/inverted labels, low contrast, rotated labels, checksum corruption, quiet zones, malformed/unsupported symbols, and rejection of other formats and negative images. Geometry tests cover projective sampling, returned coordinates, invalid quadrilaterals and pixel limits.
- The included eight-image **synthetic development demo** gives the custom engine 6/6 positive reads and ZXing 5/6; both reject 2/2 negatives without unexpected values. These are a tiny programming smoke test, not real-world accuracy evidence or an untouched evaluation set. See [the report](benchmark-results/code128-prototype-synthetic.json). The benchmark records normalized source hashes, exact results, wrong reads and host decode latency. Deliberately incorrect truth is tested to produce a wrong-read count and failing exit status.
- An isolated browser harness supplied a 1920×1080 synthetic canvas stream to the shipped lab code. Both actual engines read 16/16 shared Code 128 frames and reached confirmation across separate frames. Both rejected all 17 frames in a blank-scene trial. Camera stop, photo preparation and short video preparation worked, with separate media/label download links. This verifies the browser pipeline; it does not test physical camera hardware. These harness samples are not distributed as real data.
- The production lab accepted its offline update, reported its files ready, and reopened with its local preview server stopped. The new cache includes the lab, custom engine, worker, and existing WASM baseline. Older service workers cannot claim lab readiness without advertising the lab capability. Local-only worker loading is also covered by tests. Desktop and 390px layouts were visually checked.
- OpenCV extracted four frames from a generated test video. Export was blocked until their inherited labels were reviewed; both engines then read all four. This was generated video, not phone footage. Video codec support and capture behavior still need testing on the target phones.

## Reproduce the new checks

From the project folder, using Python 3.14 and Node 22 or newer:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt -r requirements-research.txt
.\.venv\Scripts\python.exe -m pytest -q
node --test tests/*.test.mjs
node tools/benchmark-code128.mjs --fixtures data/synthetic/dev-pixels.json --output data/local/example-report.json
```

GitHub Actions runs both test suites and the eight-image development benchmark on pushes and pull requests. The benchmark prints its summary to the job log. Wrong reads or decoder errors fail that step; misses are reported and do not automatically fail it. Decode timings vary with the runner, so they are measurements rather than fixed performance thresholds.

## Existing scanner evidence

These previous measurements concern the enhanced ZXing image reader, not the custom Code 128 engine:

- The image worker read 52/64 development barcode images, compared with 40/64 before the update. A separate validation set produced 28/32 reads versus 20/32. All 16 negative images were rejected, with no unexpected results. See [ACCURACY.md](ACCURACY.md) for methodology, timings, limitations, and reproduction commands. These figures do not measure the API or live camera.
- The browser camera loop was exercised with a synthetic video stream containing a low-contrast QR code, a diagonal Code 128, and an inverted EAN-13. All three were confirmed and added to history. The image-import path also decoded the inverted EAN-13 locally. This used an isolated harness containing the shipped app code and test camera controls; the harness is not shipped.
- The shipped app accepted its service-worker update, preserved saved scan history, and reopened with its new scan-policy script after the preview server stopped. Decoder tests separately verify that JavaScript/WASM are loaded locally without external requests.
- During the preceding live/offline release, desktop and 390px layouts, camera stop, simulated permission denial, and image decoding after an offline reload were checked. This update changes scanning logic and guidance without changing the layout.

## Checks still needed on your device

The above does not test your physical camera, autofocus, flashlight, or an installed iPhone/Android home-screen app. Docker deployment was not run locally. It does not establish Scanbot-equivalent speed or accuracy.

1. Deploy over HTTPS and open `/scan/lab/` on your phone (or `/lab/` on a static host).
2. Open **Collecting useful evaluation data** and wait for offline readiness; apply **Update lab files** if offered.
3. Enter independently verified Code 128 values, physical-label groups, the phone name, conditions, and dataset split. Capture photos/videos across distances, angles, damage and lighting; save both files for each sample.
4. Run repeated live comparisons on the actual phones. Save reports including failures, wrong readings, and timeouts. Two agreeing frames of one label are one confirmation, not two independent evaluation samples.
5. Stop the camera, turn on airplane mode, reopen the same lab address, and repeat capture and comparison. Also check the main scanner and any installed home-screen app; their storage contexts can differ.
6. Import the media, review extracted video frames, and run the separate development and held-out evaluations described in [data/README.md](data/README.md). Keep all views of the same physical label together. The project contains no real phone dataset yet.
7. If cached files have been removed, reconnect and use the main scanner's **How to use it offline → Check offline readiness** to repair the local cache before retrying the lab.

The static scanner works offline. The `/v1` HTTP API still needs a server connection.

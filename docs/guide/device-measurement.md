---
description: A protocol for collecting comparable elastixbend measurements on real hardware.
status: reworking
statusNote: "iOS Safari measurements are still missing, so the device tables are incomplete."
---

# Device measurement protocol

The numbers in the README come from headless Chromium on one Linux machine.
They are useful for regression checks, not for claims about real phones. This
page defines how to collect comparable data on hardware. One device result has
been published so far (Pixel 10, Android Chromium, in the table at the end);
the iOS Safari and low-end Android rows are still pending. The runbook below
prepares a session that can fill them without changing the protocol.

## Prepare the page

Run the playground on the same network as the phone.

```bash
npm run dev -- --host 0.0.0.0
```

Open `http://<your-machine-ip>:5173/` on the device. Use `?bare=1` to hide the
readout and controls, then enable remote debugging.

- **iOS Safari**: on a Mac, enable Develop menu, then Safari, Develop, your iPhone, Show Page Inspector.
- **Android Chrome**: connect over USB, open `chrome://inspect`, and inspect the playground tab.

Keep the same page, the same preset, and the same options across devices. Record
them in the table below.

## Automated harness

`measure/harness.mjs` drives a browser-side script that needs no CDP. It reads
frame times with `performance.now()` and `requestAnimationFrame`, and reads the
loop state from `window.__bendDebug.activeTaskCount()` in the playground.

```bash
# Baseline on one machine, with Chromium-only layout and style counters
npm run bench -- --version <version> --device local --cdp --samples 3

# Safari engine on a laptop, as a stand-in for the real device
npm run bench -- --version <version> --device local --browser webkit --pages edge

# A phone served from your machine over the LAN
npm run bench -- --version <version> --device android-low \
  --base http://192.168.1.4:5173 --cdp
```

Useful flags: `--browser chromium|firefox|webkit`, `--pages edge,drag`,
`--samples`, `--count`, `--interval`, `--version`, `--device`, and `--cdp`.
`--cdp` is Chromium only. Each run writes one file to
`measure/results/<version>/<device>-<browser>-<page>.json`. That directory is
gitignored so exploratory runs do not enter the repository by accident.

For iOS Safari, Playwright cannot drive the phone browser. Open the page in the
remote inspector, paste the contents of `measure/browser-harness.js` into the
console, then run:

```js
copy(JSON.stringify(
  await __bendBenchEnvelope({
    version: "<version>", device: "iphone-13", browser: "webkit", page: "edge"
  }),
  null,
  2
));
```

Save the copied text to `measure/results/<version>/iphone-13-webkit-edge.json`. The
envelope has the same shape as the automated files, so the comparison script
treats both sources alike.

Check the metadata before saving. The `device`, `browser`, and `mode` fields
must match the machine that produced the `userAgent`. A label saying
`iphone-13` with an Android Chrome `userAgent` is not usable as iOS evidence,
and a label saying `touch` is not a native finger gesture. Fix the envelope or
rerun it rather than correcting the label after the fact.

## Comparing versions

```bash
npm run bench:compare -- measure/results/<older-version> measure/results/<version>
```

Results are matched by device, browser, and page. Frame time, FPS, frame drops,
and loop settling compare directly. Layout, style recalc, and script counters
appear only for runs
captured with `--cdp`; the comparison prints `missing` on the other side rather
than treating it as zero. This is how to check whether the style recalc change
from 0.1.2 held up on hardware.

## What to record

| Field | How to read it |
|---|---|
| Device and OS | Model, OS version |
| Browser and engine | For example Safari 18 WebKit or Chrome Android Blink |
| Preset and options | Preset, axis, resistance, spring, `max` |
| Gesture | Wheel notches, or touch move count and duration |
| p50 frame | Median frame time during the gesture, in ms |
| p95 frame | 95th percentile frame time, in ms |
| FPS median | `1000 / p50`, the frame rate a typical frame suggests |
| FPS p95 | `1000 / p95`, the frame rate of the slowest five percent of frames |
| Frames over 32 ms | Count during the same window, roughly frames below 30 FPS |
| Frames over 50 ms | Count of long frames, roughly frames below 20 FPS |
| Drop ratio | Frames over 32 ms divided by all sampled frames |
| Layout and style recalc | From the browser Performance panel, or from `--cdp` on Chromium. Unavailable in WebKit and Firefox, so record as missing there |
| Script | Same panel, or from `--cdp` on Chromium |
| Loop settles | Frames from release until `activeTaskCount()` reaches zero |
| Scroll writes | Must be zero. Check that `scrollTop` and `scrollLeft` are untouched |
| Console | Any `[elastixbend]` warning from `debug: true` |

The playground exposes `window.__bendDebug.activeTaskCount()` in every demo.
Read it from the console after release to confirm the loop stopped.

## Suggested gestures

Use the same input on every device:

1. One 240 px wheel notch at the top edge, or one finger drag of about 200 px.
2. A 24-event burst, one event every 16 ms, to check event cadence independence.
3. A flick release to check the carried velocity.
4. A five-second idle wait to confirm no frame is pending.

Record three runs per gesture and use the median. A cold first frame behaves
differently from a warm one, so note whether the run is cold.

## Session runbook

Two tracks exist, and a run belongs to exactly one of them:

- **Automated envelope**: synthetic input through `measure/browser-harness.js`.
  Comparable across devices. A `mode: touch` result here is synthetic touch
  dispatched from the console, never a native finger gesture.
- **Manual native gesture**: a finger on the physical device, recorded live.
  Valuable as evidence of feel, but never labelled as automated data.

Before every session, on every device:

1. Charge above 50% (or keep the device plugged in). Turn Low Power Mode or
   battery saver off, fix the screen brightness, and close background apps
   where you can.
2. Keep the device on the same LAN as the machine serving the playground.
3. Write down the exact device model, OS version, and browser version first.
4. Let the device rest between runs so heat does not become the variable, and
   note whether each run was cold or warm.

iOS Safari specifics:

1. On the Mac, enable the Develop menu, connect the iPhone by USB, trust the
   computer, then open Safari, Develop, your iPhone, Show Page Inspector.
2. Safari blocks pasting into its console until you type `allow pasting`. Do
   that before pasting `measure/browser-harness.js`.
3. Fill the envelope metadata from the actual device. If `copy()` is not
   available in that console, `console.log(JSON.stringify(..., null, 2))` and
   copy the printed text out of the inspector instead.
4. Before saving, confirm the `userAgent` contains iPhone and Safari. Then let
   the validator check the saved file (below) before it can be published.

Android low-end specifics:

1. The target class is an entry-level device with at most 4 GB of RAM. Any
   device in that class counts, provided the exact model is recorded.
2. Inspect the tab over USB (`chrome://inspect`) or serve the LAN base URL.
   Record layout and script counters as missing unless a CDP session actually
   captured them on this browser.

Publishing a filled row:

```bash
npm run bench:validate -- measure/results/<version>
```

1. Fix or rerun anything the validator rejects. Never correct a label to match
   a file after the fact.
2. Copy the chosen raw JSON to `docs/public/benchmarks/<version>/`, following
   the Pixel 10 file already published there.
3. Fill the result row from the `summary` block, link the raw JSON beside it,
   and update the frontmatter `statusNote` only once an iOS row is truly
   filled.

## Low-end approximation

Chrome DevTools CPU throttling at 4x or 6x is useful for a first pass, but it is
not a substitute for a low-end Android device. Throttling slows script without
modeling touch latency, compositor pressure, or Safari's scroll pipeline. Label
throttled numbers separately from measured ones.

## Results

| Device | Browser | Preset | p50 ms | p95 ms | FPS med | FPS p95 | Over 32 | Over 50 | Drop ratio | Loop settles | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Not measured | iOS Safari | edge | | | | | | | | | Pending |
| Not measured | iOS Safari | drag | | | | | | | | | Pending |
| Pixel 10, Android 16 | Chrome 155 | edge, synthetic touch | 10 | 10.1 | 100 | 99.01 | 0 | 0 | 0 | 476 | 1 sample, [raw JSON](/benchmarks/0.5.0/pixel-10-chromium-edge.json) |
| Not measured | Android Chrome, low end | drag | | | | | | | | | Pending |

Fill this table only with data collected using the protocol above. Take the
values from the `summary` block of the JSON file, not from a single run, and
write the version being measured in the status column. When a row is filled,
link the raw JSON file or recording next to it.

The Pixel 10 row is one run with synthetic touch events dispatched from the
browser console. It is an Android Chromium signal, not a native finger gesture
and not an iOS Safari measurement. It is included to show the format, not to
close the release gate for 1.0.0.

A headless run is useful for regressions but must not be copied into these rows.

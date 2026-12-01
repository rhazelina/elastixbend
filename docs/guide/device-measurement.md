# Device measurement protocol

The numbers in the README come from headless Chromium on one Linux machine.
They are useful for regression checks, not for claims about real phones. This
page defines how to collect comparable data on hardware. No device results have
been published yet.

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

## What to record

| Field | How to read it |
|---|---|
| Device and OS | Model, OS version |
| Browser and engine | For example Safari 18 WebKit or Chrome Android Blink |
| Preset and options | Preset, axis, resistance, spring, `max` |
| Gesture | Wheel notches, or touch move count and duration |
| p50 frame | Median frame time during the gesture, in ms |
| p95 frame | 95th percentile frame time, in ms |
| Frames over 32 ms | Count during the same window |
| Layout and style recalc | From the browser Performance panel, in ms |
| Script | Same panel, in ms |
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

## Low-end approximation

Chrome DevTools CPU throttling at 4x or 6x is useful for a first pass, but it is
not a substitute for a low-end Android device. Throttling slows script without
modeling touch latency, compositor pressure, or Safari's scroll pipeline. Label
throttled numbers separately from measured ones.

## Results

| Device | Browser | Preset | p50 | p95 | Over 32 ms | Loop settles | Status |
|---|---|---|---|---|---|---|---|
| Not measured | iOS Safari | edge | | | | | Pending |
| Not measured | iOS Safari | drag | | | | | Pending |
| Not measured | Android Chrome, low end | edge | | | | | Pending |
| Not measured | Android Chrome, low end | drag | | | | | Pending |

Fill this table only with data collected using the protocol above. When a row
is filled, link the raw trace or recording next to it.

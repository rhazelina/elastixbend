# Decisions

Why the library looks like this. Written so a future reader can tell a deliberate
choice from an accident.

---

## D1. `surface` reads scroll position

A rubber-band effect can be driven two ways:

- **lean**: content trails behind scroll velocity. Reads position, so it works for
  wheel, touch, keyboard, scrollbar, and programmatic scroll without knowing
  which one fired.
- **drag**: content follows a pointer drag, and needs `preventDefault` to stop
  the page from scrolling under the finger.

`drag` cannot satisfy constraint C1 (never cancel a gesture). It also conflicts
with native touch scrolling in a way no amount of `touch-action` styling fixes
cleanly. `lean` gets most of the perceived weight and is compatible with the
hard constraint, so the first release ships `lean` only.

That last point changed in D16. `drag` shipped in 0.3.0 once the gesture was
handed to a CSS declaration on a small element instead of to `preventDefault`.
This entry records why `surface` came first, not a permanent ban on `drag`.

`lean` is also the reason `surface` needs no input listeners at all: one passive
`scroll` listener is enough.

## D2. No Lenis adapter

The effect ran next to Lenis in the host project, and the two fought:
`RubberBandScroll` pulled on the same wheel events Lenis was smoothing, so the
page felt like it had two springs. The tempting fix is an adapter that feeds
Lenis's smoothed position into the band.

Rejected. An adapter would:

- couple the library's release cycle to another library's version and internals,
- create the impression that the pair is supported together, which is a promise
  nobody has tested,
- add a bundle and a maintenance surface for a compatibility claim.

Instead the library obeys C2 and C4: it never writes scroll position and never
cancels gestures, so any scroll owner (native, Lenis, or something else) stays
authoritative. Whether the combination *feels* good is the consumer's call, and
`surface` (which reads position) behaves better next to a smooth-scroll library
than `edge` (which reads wheel events) does.

## D3. `transform` is the default renderer

Three candidates:

| Renderer | Feel | Cost |
|---|---|---|
| `transform` | exact, GPU-composited | takes over `transform`; creates a containing block |
| `cssVar` | exact | needs one CSS line from the consumer; not composited unless the CSS says so |
| `margin`/`top` | wrong (layout per frame) | disqualified by C6 |

`transform` needs no setup, so the first example is three lines. Neither
consequence shows up in the DOM, so `debug` reports both at creation and
`SPEC.md` §6.1 documents them. `cssVar` exists for pages that already
transform the element or pin `position: fixed` children inside it.

## D4. Zero runtime dependencies

A scroll effect is on the critical path of every page it touches. A single
transitive dependency that ships a polyfill or a helper is larger than this
whole library. React is an optional peer and is not imported by the core entry.

Consequence: no `easing` package, no tween library, no polyfill. The spring is
~20 lines and the scheduler is ~40.

## D5. One kernel, presets as configuration

The alternative, a separate implementation per preset, duplicates the spring,
the clamp, the scheduler, and the reduced-motion path, and lets them drift. Both
shipped presets therefore drive the same `PresetHost`, the same spring
integrator, and the same renderer. A preset only decides **which target** the
spring should chase:

- `edge` spreads wheel/touch delta into displacement.
- `surface` maps scroll velocity to a target and lets the spring chase it.

Adding a preset later is a new target function, not a new pipeline.

## D6. Spring: `{ stiffness: 200, damping: 25, mass: 1 }`

Damping ratio ζ = 25 / (2 × √200) ≈ 0.88, slightly underdamped, so the band
overshoots by about a pixel before settling. That reads as elastic rather than
bouncy. `stiffness: 200` and `damping: 25` come from the original PRD and were
kept so the feel matches the reference implementation.

No parity claim is made with Framer Motion's `stiffness`/`damping` units. Those
are tuned against a different integrator; matching the numbers would not match
the motion. The values here were tuned in the playground against a real
trackpad.

Integration is semi-implicit Euler at a fixed 1/240 s substep, clamped to 64 ms
per frame. Fixed substeps mean 60 Hz and 144 Hz produce the same trajectory
within a pixel, and a stalled tab cannot explode the integrator.

## D7. The loop sleeps

The reference implementation ran a permanent `requestAnimationFrame` loop, which
keeps the main thread and the compositor awake on an idle page. This library
schedules a frame only when a gesture starts and unschedules the moment the
machine returns to `idle` (C7).

Measured: the scheduler task count reads `0` within ~0.5 s of the last gesture on
both presets (see README's measurement table).

## D8. Reduced motion installs nothing

A slow spring is still motion, and still causes the vestibular discomfort the
media query exists to prevent. Under `reduce`, `createBend` returns an instance
that reports idle forever and installs no listeners. The shape is identical, so
callers do not need to branch.

## D9. Options are immutable after creation

No `setOptions`. A live option channel means:

- every frame must re-read config it could have closed over,
- a partial update has to reconcile against a previous resolved config,
- `useEffect` dependency arrays become the consumer's problem.

Destroy and recreate instead. It's one line, and the cost is visible.

## D10. Naming

`elastixbend` was chosen for the package. Known friction, accepted:

- It collides in search with an existing PBX product called Elastix.
- `createBend` is long, so `const bend = createBend(el)` is the recommended
  local pattern.

## D11. Measured numbers and their limits

1. **Bundle size** is checked with `size-limit` against real built output, and
   the raw gzip of the minified bundle is recorded too. The tool's number is
   brotli, bundled, with dependencies; the README reports both so nobody quotes
   the wrong unit.
2. **Composited layer size** is not measured. CDP's
   `LayerTree.layerTreeDidChange` emits nothing in headless Chromium, so it stays
   a manual DevTools Layers check.

Frame timing in headless Chromium is noisy, so the perf script takes three runs
and reports the median plus the over-32 ms count. It isn't wired to a CI
threshold, because a headless CI machine would make it flap.

## D12. Bugs the measurement gate found

None of these were visible to the tests that existed.

**Style recalculation per wheel event.** `isBlocked()` called `getComputedStyle`
on `html` and `body` for every wheel event to detect a scroll lock. That is 16
style recalculations per 24-event burst, and edge's main-thread script time was
~58 ms against a ~8 ms baseline. Fixed by caching the lock state and invalidating
it from a `MutationObserver` on `style`/`class`. Script time dropped to ~6 ms.

The same pass fixed a second instance of the same problem in
`hasScrollableAncestor`, which called `getComputedStyle` on every ancestor before
checking whether any of them could scroll. It now checks the live scroll range
first and only reads style for nodes that actually overflow.

**A geometry watcher that re-entered itself.** `geometry.watch(() => host.measure())`
combined with `measure()` calling `refresh()` meant a resize re-entered the
watcher forever. The tests never resized. Fixed by giving `createGeometry`
ownership of its observers, notifying only when the limit actually changes, and
adding a regression test that calls `refresh()` from inside a watcher.

**Mass was inert.** `stepSpring` multiplied stiffness and damping by `mass` and
then divided by `mass`, cancelling it out, while `dampingRatio()` reported a
value that assumed mass mattered. Fixed; a test now asserts a heavier spring
accelerates less.

**Velocity carry measured the wrong thing.** `edge` fed raw wheel deltas into the
velocity tracker, which measures how fast the user spun the wheel, not how fast
the band was moving. It now samples the band's own displacement each frame.

**`surface` stranded a lean.** The spring settled onto a non-zero target, the
machine went `idle`, the frame loop slept, and the preset's decay logic, which
only runs inside a frame, never ran again. The content stayed offset forever.
Found by probing the settle path directly. `tick` now only goes idle on a **zero**
target, and a slow-scroll regression test covers it.

## D13. The band owns its motion, not the input

`edge` used to add `resist(delta)` to the pull inside the frame and call it
directly. That made the displacement a step function of whichever events the
browser happened to deliver. A 100 px wheel notch arrived in one frame and moved
the band 33 px at once; the same 100 px of finger travel arrived as six touch
moves and moved it in six smaller steps. Same total, visibly different motion.

The preset now keeps a cumulative `gesture` distance and converts it to a
target. The spring chases that target, so the rendered displacement is produced
by our integrator on a fixed 1/240 s substep, at any refresh rate.

Properties covered by tests:

1. **Event cadence does not matter.** One 240 px tick and twenty-four 10 px
   moves reach the same settled pull.
2. **Devices do not diverge.** Because the target depends on accumulated
   distance and the motion is integrated in fixed steps, a coarse pointer and a
   precise one converge to the same place. Density, event frequency, and frame
   rate stop being inputs to the feel.

This is also why there is no Lenis adapter (D2): Lenis interpolates scroll
position, which C1 forbids. The displacement is the part that can be owned
without touching scroll.

The cost is one frame of lag between a wheel event and the first visible
movement, because the first scheduled frame carries no `dt`. That's below the
perceptual threshold for a gesture that's already being interpolated.

## D14. Wheel and touch carry separate resistance

One number was wrong for two inputs. A wheel notch reports around 100 px of
delta in one event; a finger reports about 60 px of travel spread over many
events. With a single divisor, whichever class was tuned by hand felt right and
the other felt either glued or slippery.

The split is derived, not guessed from vibes: one notch at resistance 5 gives
20 px of band, and 60 px of finger travel at resistance 3 also gives 20 px. That
equates them by displacement per gesture rather than by raw delta, which is the
only thing the two inputs share.

A number still means "both classes" so the old form keeps working. An object
only overrides the keys it names, so `{ touch: 6 }` leaves the wheel default
alone.

Switching class mid-gesture resets the cumulative sum. Summing a wheel notch and
a finger travel under different divisors would make the band jump at the
handover, and a phone that fires both for one action is common enough to matter.

`curve: "ease"` is the other half of the same problem. Linear resistance pins
the band against the ceiling on a long drag, which reads as the gesture stopping
rather than as weight. The saturation curve keeps the first part of the pull
linear and gives diminishing returns after that, so the band never quite reaches
the limit. It is opt-in because it changes the feel and has not been tuned on
device yet.

## D15. The axis belongs to geometry, not to the renderer

`axis` was already wired to the transform and to `normalizeWheel`, which made it
look done. It was not: `createGeometry` read `scrollHeight`, `clientHeight`, and
`window.scrollY` unconditionally, so on `axis: "x"` the presets were measuring
the vertical document and clamping a horizontal pull against the wrong limit.

The fix is one parameter, but the placement matters. The axis is fixed at
creation and handed to the geometry, because a horizontal page and a vertical
page have different scroll ranges and one geometry cannot report both without a
second layout read per watcher.

Two other places had the same assumption. Touch read `clientY` only, and the
edge presets called their sides `"top"` and `"bottom"`. The sides are now
`"start"` and `"end"`, matching `edgeAt`, so a horizontal pull is not named after
an edge it does not have. `clampToEdge` takes the same values; it is exported, so
this is a breaking rename for anyone calling it directly.

The touch sign did not need to flip. On both axes the finger direction and the
content direction agree: down and right pull the band positive, up and left pull
it negative. Only the coordinate being read changes.

## D16. `drag` gives the gesture to your CSS, not to the library

`drag` is the first preset that has to hold a gesture, and holding a gesture is
exactly what C1 forbids. There is no way around it on a touchscreen: either the
library calls `preventDefault` on `touchmove`, or the element declares
`touch-action: none`, or the browser scrolls the page and the drag never starts.

The third option is not a design choice, it is a broken feature that works on
desktop and fails on phones. So the choice is between C1 and C3, and both are
listed as invariants.

The way out is that neither has to be broken by the package. `touch-action` is a
CSS declaration, and CSS belongs to the page. The consumer writes one line on
one element; the library reads the computed value, never writes it, and never
cancels anything. C1 stays intact. C3 stays intact, because the library still
does not suppress native behaviour: the page does, on purpose, in an area it
chooses.

The cost is honest and local. While a finger is on the target, that element does
not scroll the page. Everywhere else, nothing changed. A consumer who cannot
afford that keeps using `edge` or `surface`, which need no CSS at all.

`debug` has to carry the rest. A drag with `touch-action: auto` looks fine with
a mouse, so the failure is invisible on the machine where it is being developed.
Warning at creation turns a bug report from a phone into a console line on the
desktop.

Displacement follows the pointer 1:1, with no resistance. Resistance exists to
make a wheel notch and a finger travel comparable. A pointer is already the
thing itself, so dividing it would only put the band behind the finger.

## D17. The media query is watched, not sampled once

The first implementation read `matchMedia(...).matches` at creation and returned
an inert instance for the life of the page. A user who turns on Reduce while the
tab is open keeps the effect until they reload, which is the one case where an
accessibility preference is most likely to be set: someone reached for it
because the motion on this page bothered them.

The instance could not simply be recreated, because consumers hold on to it,
subscribe to it, and may have paused it. So the running effect moved behind the
public object. The snapshot and the subscriber set stay put; the preset,
geometry, renderer, scheduler task, and event listeners come and go together.
A preference change swaps that whole unit.

Three details make the swap safe. Going inert tears down the renderer, which
restores `transform` and `will-change` before the effect stops. The state is
reset to idle and subscribers are notified once, so a consumer reading the last
snapshot never sees a stale pull. The paused flag lives on the public object, so
pause survives both directions instead of silently resuming.

Opting out with `respectReducedMotion: false` installs no query listener at all.
That is cheaper than a listener that always answers the same way.

## D18. With a local scroller, transform the container and not its content

The obvious implementation of `scroller: "self"` is to keep the existing target
and swap the geometry source. For a gallery that means putting the band on the
track inside `overflow-x: auto`, because that is the element that visibly moves
when you pull.

A prototype in Chromium, Firefox, and WebKit showed why that is wrong. A
transform on the track contributes to the container's scrollable overflow, so a
40 px pull made `scrollWidth` 40 px larger. The edge that the preset was
measuring moved while the gesture was running, which is a feedback loop.

Transforming the scroll container itself leaves its own scroll range unchanged.
The visual result is the same: the content shifts and a gap appears at the edge.
The API therefore asks for the scroller as the target, and the docs say so
plainly. An explicit `scroller: HTMLElement` option was considered and dropped,
because it invites the caller to bind the band to something inside the scroller
and reintroduce the same bug.

## D19. The nearest self-scrolling band owns the gesture

A document band already ignored gestures over an ancestor scroller that still
had room. That check stops working at the edge: the ancestor has no room left,
so the document band sees the same wheel event that the local band sees and both
pull. Scroll chaining is native behaviour, so this happens in normal use.

Self-scrolling targets are registered in a module-level set. A band ignores any
gesture whose origin lies inside a different registered target. Walking from the
origin toward its own target means the nearest registered element wins, which
matches the visual expectation for nested galleries.

This is ownership of the band, not of the browser gesture. Nothing is cancelled
and no listener stops being passive.

## D20. Thresholds describe intent, with the preset's own ceiling

A ratio against the viewport limit would have been simpler, but `drag` already
caps its pull by the target's size. A ratio of `0.5` would then mean different
travel on a small card and a large one. The threshold and `state.progress`
therefore share the ceiling the preset can actually reach, which for `drag` is
the smaller of `max` and `dragMaxRatio × target size`.

Velocity is accepted at release as a second way to arm. A quick flick can be a
deliberate dismissal without ever covering the distance threshold. One `armed`
flag covers both, so a consumer makes one decision at release.

The object passed to `onRelease` is a copy. Every other snapshot is reused, but
a callback that stores `armed` would otherwise see it flip on the next frame.
Copying once at release costs little and removes a trap.

## D21. `autoTouchAction` changes the default, not the contract

D16 gave `touch-action` to the page because C1 and C3 both forbid the library
from taking the gesture. That decision stayed: the default still writes nothing,
and `debug` still warns. What the feedback showed was that a phone build can
fail before anyone sees the warning, and that some consumers would rather hand
one declaration to the library than wire it into their stylesheet.

The escape hatch is opt-in. `autoTouchAction: true` stores the inline value, sets
`none`, and restores the saved value on teardown. It only applies to `drag`,
because `edge` and `surface` need native scrolling to work. C3 is amended to say
"by default", with the exception stated in the spec. The page still owns
`overscroll-behavior`, with no exception.

## D22. The server gets an inert instance, not an error

The docs already said that importing is safe and that `createBend` needs a
browser. That left a gap for hydration: a hook can hold an instance during a
server render, and throwing would turn a harmless render into a crash. The two
options were a clear error and an inert object.

The inert object wins because the public shape is already small and unchanged
across both sides. It has an idle state, a `subscribe` that never fires, and
no-op methods. Nothing reads `window`, `document`, `matchMedia`, or computed
style, because the check sits above option resolution and above any module that
touches a browser global on first use.

The cost is that a server-side caller cannot tell it made a mistake. The docs
state the behavior plainly and the Next.js example puts the binding behind a
client boundary, which is where it belongs.

## D23. Keep the 5 kB budget, with a small margin

The dev warning improvements and the SSR guard pushed the React plus core bundle
to 5.01 kB, 15 B over the existing limit. Warning text was shortened and the
element label reduced to tag, id, and first class to fit again. The measured
result is 4.99 kB, leaving 10 B of headroom.

Raising the limit would have been easier, but the budget is a design constraint
rather than a reporting detail. When a future feature genuinely needs more room,
the limit should be raised in an explicit decision with the new measurement in
it. That keeps the number meaningful.

## D24. Audit the package with an ESM-only profile

`publint` passed without changes. `attw` found two results worth separating.

The first was a real gap: with TypeScript's legacy `node10` resolver,
`elastixbend/react` had no type declarations because that resolver does not read
`exports`. A small `typesVersions` map fixes it without adding a runtime file or
changing the ESM-only build.

The second was a require call resolving to ESM. That is exactly what an ESM-only
package does, and CommonJS is a non-goal. Running `attw` with the strict profile
would make every publish fail for an intended property of the package, so the
audit uses `--profile esm-only`. ESM and bundler resolution and both `.d.ts`
entry points are still checked. Running the audit in `verify` keeps the check
from becoming something we only remember before a release.

## D25. The debug overlay is an entry point, not a flag

Adding an overlay to `createBend` would put DOM strings and a subscriber in
every bundle, including production builds that never open a console. The
playground already has a readout, but users cannot copy that into their own
app. A separate `elastixbend/debug` entry solves both: calling code opts in, and
a dynamic import behind a dev check keeps it out of the production graph.

The overlay only reads the snapshot and writes its own text. It has no reference
to the core at runtime, only a type import, so importing the debug entry does
not create a second copy of the kernel. `measure/size.mjs` checks that the debug
attribute never appears in the core entry, which turns the separation into a
test rather than a convention.

## D26. The scroll indicator is a companion, never a scrollbar

A pill track with a thumb and an inner dot is easy to draw, and the stretch
and dot lag fall out of the existing spring. The hard question was whether the
thumb should be draggable. Making it draggable means writing `scrollTop` /
`scrollLeft` in response to pointer movement, which breaks C2, and replacing
the native scrollbar breaks the stated non-goal in SPEC §1. Amending C2 for a
control the browser already provides was not worth the invariant.

So the pill is passive. It reads scroll position through the same geometry the
presets use, writes only transforms on its own DOM, sets `pointer-events:
none`, and fades while the page is idle. The native scrollbar is never hidden —
the library does not write `scrollbar-width` or any `::-webkit-scrollbar` rule —
and it stays the only position control, including for assistive technology,
which is why the pill is `aria-hidden`. Transient by default is what keeps the
two from competing: the native bar is the permanent control, the pill is a cue
that something is moving.

An interactive version remains possible later without breaking the motto: a
consumer can build their own draggable thumb on the exported metric kernel and
write their own scroll position. The library would still never write it.

## D27. The indicator caches its own sizes; core geometry does not grow

The first implementation added `clientSize`/`scrollSize` getters to
`createGeometry`, shared by every entry through the core chunk. That pushed
`react` (+core) 44 B over its 5 kB brotli limit (D23) while core itself stayed
under, because the getter names ride in the shared chunk. The getters were
removed and geometry reverted byte-for-byte.

Instead the indicator entry measures client and scroll sizes itself, cached
and re-measured only on creation, resize, a `ResizeObserver` tick on a local
scroller, or a geometry limit change — never inside the frame tick. Measured
after the split: core returns to 4.53 kB brotli, `react` (+core) sits at the
5 kB limit, and `elastixbend/scroll-indicator` lands at 3.08 kB against its own
3.25 kB budget in `.size-limit.json`. The budget is new, explicit, and measured;
the core budget was not raised to pay for someone else's feature.

## D28. 1.0 requires evidence, not just features

0.6.0 shipped the scroll indicator still labelled "New", with the device
table holding one published result and three pending rows. Calling the next
release 1.0 on the strength of the feature list alone would promise two
things the project has not yet earned: that the newest entry point is proven,
and that the performance story holds on the hardware people actually use.
So 1.0 is gated on evidence, recorded here so the goalposts do not move
later without a new decision:

- The iOS Safari rows (`edge` and `drag`) and the low-end Android row (`drag`)
  in the device measurement guide are filled from real runs of the session
  runbook, with raw JSON published under `docs/public/benchmarks/<version>/`
  and passing `npm run bench:validate`. Headless runs and CPU-throttled runs
  never fill a device row.
- The scroll indicator finishes at least one full release cycle labelled
  "New" without a blocking issue, and is only then promoted to stable (the
  absence of a status label) in the same PR that removes the label.
- The public surface of all four entry points (`elastixbend`, `/react`,
  `/debug`, `/scroll-indicator`) is reviewed against SPEC one final time,
  with no breaking change known to be waiting in the pipeline.
- Deprecation policy from here on: a deprecated feature is announced in the
  changelog and marked in SPEC, keeps working for at least one following
  minor release, and is removed no earlier than the minor after that.
- The browser support page mirrors the CI matrix as actually run. If CI ever
  drops an engine, the page changes in the same PR, not afterwards.
- Documentation versioning starts at 1.0. Until then the site documents the
  latest release only, which is honest while the API can still move by
  minor increments.

Two things are explicitly not 1.0 blockers. A custom domain is deployment
metadata: when one is bought, `DOCS_HOSTNAME` and the robots sitemap line
follow it, and nothing in the library changes. VitePress being pre-stable is
a documentation-tooling risk contained to the website; the published package
does not depend on it, so it is monitored rather than gated on.

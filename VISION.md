# Vision

This file states why elastixbend exists and what it will not become. `SPEC.md`
defines the contract in detail. `DECISIONS.md` records the reasoning behind
choices that are easy to second-guess. When a proposal conflicts with this
file, it needs an explicit decision before it enters the roadmap.

## The problem

A scroll effect that owns the gesture also owns every tradeoff: keyboard
scrolling, scrollbars, assistive technology, trackpads, and a user's choice of
smooth-scroll library. Most rubber-band implementations solve this by
suppressing native input. That makes the demo feel good and the page feel wrong.

## The bet

An elastic offset can be convincing without taking over scrolling. The browser
keeps its scroll position. The library moves one element by a small amount,
driven by a spring with fixed substeps, so the motion comes from the library
rather than from event cadence or refresh rate.

That yields three properties worth protecting:

1. **Native scrolling stays native.** No `preventDefault`, no scroll writes, no
   hidden state that fights the scrollbar.
2. **The feel belongs to the package.** Resistance applies to cumulative
   gesture distance and the spring integrates on a fixed step. A stiff
   trackpad, a stepped wheel, and a phone settle in the same place.
3. **The cost stays small.** Zero runtime dependencies, a framework-agnostic
   core, and a 5 kB brotli budget. The React binding is optional and does not
   put the pull into React state.

## Who it is for

Developers who want a specific elastic detail without adopting a scroll system.
Typical cases are an overscroll band on a page, a lean behind scroll velocity,
a card that follows a pointer, and a local band on a gallery or a chat panel.

It is not for someone looking for a smooth-scroll engine, a gesture router, or
a general animation library. Those tools solve a different problem and are
better at it.

## What success looks like

Success is not download count alone. It is a page that keeps native scrolling
while still feeling considered, a consumer who can adopt one line of CSS or one
import without learning a scroll framework, and a library small enough that
the cost is easy to justify.

A thousand people using the package would be a meaningful milestone. Downloads
are not the same as users, so that number needs evidence from use cases,
issues, or direct reports before it is claimed. Until then it is a goal, not a
statement about the current community.

A rough direction for later releases, not a promise:

- Better coverage of real scroll containers and nested gestures
- More copy-paste recipes that are tested against the libraries people already
  use
- Bindings for other frameworks only when there is clear demand
- Measurements from real devices, published with the method used to collect
  them

## What stays out

The non-goals in `SPEC.md` section 10 are part of the vision, not temporary
gaps: smooth scrolling, a Lenis adapter, custom presets from outside the
package, server rendering of the effect, CommonJS, and pre-2020 browsers.

A feature that needs `preventDefault` or a scroll write is not a feature for
this library. A feature that requires raising the size budget needs a decision
with the new measurement in it.

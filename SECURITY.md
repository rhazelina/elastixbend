# Security Policy

## Supported versions

Only the latest published version receives security fixes.

| Version | Supported |
| ------- | --------- |
| 0.5.x   | Yes       |
| < 0.5   | No        |

## Reporting a vulnerability

Please do not open a public issue. Report privately through
[GitHub private vulnerability reporting](https://github.com/rhazelina/elastixbend/security/advisories/new).

Include the affected version, reproduction steps, and impact. I aim to
acknowledge reports within 3 business days and publish a fix as soon as
practical. Credit is given in the advisory unless you prefer otherwise.

## Threat model

This library moves one element by a small transform while the page scrolls
natively. It has no server component, no network access, no storage, and no
evaluation of strings as code. The published package is ESM with zero runtime
dependencies.

In scope:

- Code that writes scroll position or cancels a user gesture
- A dependency or build artifact that introduces executable code at runtime
- A publish that cannot be traced to this repository and workflow
- A selector or option that lets untrusted page content change the target's
  styles or behaviour in an unexpected way

Out of scope:

- Motion sickness from the effect itself. Reduced motion makes the effect inert
  and is the intended mitigation.
- CSS a consumer writes around the library, including `touch-action` and
  `overscroll-behavior`
- Security problems in a smooth-scroll library running on the same page
- Server rendering of a page that calls browser-only APIs outside this package

## Incident response

When a report arrives:

1. The maintainer acknowledges it within 3 business days and confirms scope.
2. Severity is judged by whether native input or scroll position is affected,
   whether the issue is reachable from untrusted content, and how widely the
   affected version is installed.
3. A fix is prepared in a private fork. The advisory stays private until a
   patched version is published.
4. Consumers are informed through the GitHub advisory and the `SECURITY.md`
   supported-version table. The changelog records the fix without exploit
   detail.

If the report concerns the maintainer or the reporting channel itself, use the
code of conduct report path in `CODE_OF_CONDUCT.md`.

## Repository settings

These are maintained on GitHub rather than in this file:

- Multi-factor authentication enabled for accounts with publish access
- Branch protection on `main` requiring `verify` and the three-browser e2e job
- Secret scanning and private vulnerability reporting enabled
- Trusted Publishing through GitHub Actions OIDC, with no long-lived npm token
- Dependabot for root, docs, and workflow dependencies

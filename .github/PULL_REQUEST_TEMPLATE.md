## What changed

Describe the change in one or two sentences. Link the issue if there is one.

## Why

Explain the user problem or the contract gap this closes. If it changes
`SPEC.md`, say which section and why.

## Checklist

- [ ] `npm run verify` passes
- [ ] `npm run test:e2e` passes
- [ ] `E2E_ALL_BROWSERS=1 npm run test:e2e` passes when input or motion changed
- [ ] `npm --prefix docs run build` and `npm --prefix docs run check:links` pass
- [ ] `SPEC.md` and `DECISIONS.md` updated if the contract or a tradeoff changed
- [ ] `CHANGELOG.md` has an entry under `[Unreleased]`
- [ ] Docs updated when behaviour or options changed
- [ ] Size budgets still pass, or the limit change is explained in `DECISIONS.md`

## How you verified it

List the commands you ran. For motion changes, include benchmark results from
`npm run bench` or a description of the manual check. Do not claim device
performance from headless numbers alone.

## Review notes

Mention anything a reviewer should look at closely, such as a deliberate
tradeoff, a browser-specific workaround, or a part you are unsure about.

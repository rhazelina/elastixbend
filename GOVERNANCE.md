# Governance

This file describes how decisions are made in elastixbend. It is intentionally
light. The project is maintained part time by one primary maintainer, and the
goal is to keep discussions useful without pretending there is a large
committee.

## Roles

- **Maintainer**: the person with write access who reviews pull requests, cuts
  releases, and is the tiebreaker when consensus is not reachable.
- **Contributor**: anyone who opens an issue, sends a pull request, improves
  docs, or reports a browser-specific problem.
- **Reporter**: someone reporting a bug or a security issue. Reporters are owed
  a fair review and a clear outcome.

## How decisions are made

Most changes are straightforward and do not need a vote. A contributor opens an
issue or a pull request, the maintainer reviews it against `SPEC.md`,
`DECISIONS.md`, and `VISION.md`, and the change is accepted or declined with a
reason.

For a change that affects the public contract, the order is:

1. Explain the user problem in an issue.
2. Update `SPEC.md` if the contract changes.
3. Record the tradeoff in `DECISIONS.md`.
4. Implement, test, and document.

This order is a requirement in `CONTRIBUTING.md` because it prevents code from
landing before the reason is clear.

When discussion stalls, the maintainer restates the open questions and proposes
a concrete next step. If the thread is going in circles or becoming personal,
the maintainer may close it with a short explanation. That is not a judgment on
the person who raised it.

## Tiebreaker

The primary maintainer is the tiebreaker. If a second maintainer is added later,
tiebreaker responsibility should be recorded here at the same time. A tiebreak
is a last resort. Consensus seeking comes first: people should feel heard even
when the final answer is not exactly theirs.

## Saying no

A request can be declined because it conflicts with a non-goal, breaks an
invariant, exceeds the size budget, or simply does not fit the vision. The
response should be short: thank the person, explain the reason, and link to the
relevant file. Repeated requests of the same kind should be added to the
documentation so the answer can be pointed to rather than retyped.

A declined contribution is not a rejected contributor. Small or documentation
only tasks can be suggested as a way to get started.

## Public by default

Discussion about features, bugs, and decisions happens in issues and pull
requests. Private communication about a feature request is redirected to a
public thread.

The two exceptions are security vulnerabilities and code of conduct reports.
Both have private reporting paths described in `SECURITY.md` and
`CODE_OF_CONDUCT.md`.

## Changing this file

A change to governance should be proposed in an issue and merged by the
maintainer. If a maintainer is added or removed, update this file and
`CONTRIBUTORS.md` in the same commit.

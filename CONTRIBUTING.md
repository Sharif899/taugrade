# Contributing to TauGrade

Thank you for helping improve TauGrade, a Bittensor subnet miner evaluation tool. Contributions of all sizes are welcome, from documentation fixes to new scoring tests.

## Before you start

- Read the [README](README.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
- Search existing issues before opening a new one.
- For a large change, open an issue first so the approach can be agreed before you invest time in code.
- Never commit wallet seeds, private keys, tokens, or other credentials. TauGrade never needs them.

## Local setup

TauGrade is a static site with no build step and no runtime dependencies. You need Node.js for the tests and to serve the site locally.

```bash
git clone https://github.com/Sharif899/taugrade.git
cd taugrade
npm run serve
```

Then open http://localhost:4173 in your browser.

## Running the tests

```bash
npm test
```

The suite (27 tests at the time of writing) must pass before you open a pull request. Continuous integration runs the same command on every push and pull request. Please add or update tests for any behaviour you change, especially around scoring, weight normalisation, hostile inputs, and report fingerprints.

## Making a change

1. Fork the repository and create a branch from `main`, for example `fix/weight-rounding` or `docs/readme-clarity`.
2. Keep each pull request focused on one change.
3. Match the existing code style: plain JavaScript, no new runtime dependencies without prior discussion.
4. Keep scoring deterministic: the same answers must always produce the same scores, weights, and report fingerprint.
5. Update the README or [CHANGELOG](CHANGELOG.md) when your change affects users.
6. Run `npm test` and confirm it passes.

## Pull requests

Use the pull request template, describe what changed and why, link any related issue, and note how you tested the change. A maintainer will review and may ask for changes; please keep discussion kind and constructive.

## Reporting bugs and requesting features

Use the issue templates. Include steps to reproduce, what you expected, what actually happened, and your browser and operating system. For security problems, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Licence

By contributing, you agree that your contributions will be licensed under the MIT Licence, as in [LICENSE](LICENSE).

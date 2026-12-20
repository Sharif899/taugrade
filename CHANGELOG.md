# Changelog

All notable changes to TauGrade are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Contributor pack: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, this changelog, issue and pull request templates, and a continuous integration workflow that runs the test suite on every push and pull request.

## [0.1.0] - 2026-12-20

### Added

- Benchmarking and evaluation for Bittensor subnet miners: twelve golden tasks across reasoning, extraction, instruction following, and safety refusal, scored by a deterministic rubric with no model in the loop.
- Validator weights from a capped softmax over miner scores, normalised to sum to 1, with an exported JSON report carrying a SHA-256 fingerprint over miner names, scores, weights, and answer text.
- Recorded run in the README, produced with the shipped scoring engine over the twelve golden tasks.
- Test suite of 27 tests run with `npm test`, including hostile scoring and weight cases.

[Unreleased]: https://github.com/Sharif899/taugrade/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Sharif899/taugrade/releases/tag/v0.1.0

# TauGrade

Subnet miner evaluation and benchmarking for Bittensor validators.

Know which miners earn their weights.

TauGrade benchmarks subnet miners on golden tasks, measures latency, cost and reliability, flags copying and cached replay, then turns the evidence into a capped validator weight vector you can audit line by line.

Built for the 2026 Bittensor Global Hackathon, developer tools and infrastructure track.

## Judge route, under one minute

1. Open the live site.
2. Press **Load the recorded live run**.
3. Read the ranking table: composite, accuracy with a 95 percent interval, pass rate, latency median and p95, reliability, cost, Bradley Terry rating and validator weight.
4. Scroll to category accuracy and gaming flags.
5. Open the answer audit and check any score against its exact reason.
6. Export the report as JSON or CSV and compare the SHA 256 fingerprint.

The recorded run holds real unedited answers captured from two live models on 15 December 2026, Gemini Flash Lite and Groq GPT OSS 120B, treated as candidate miners. Token counts in that run are labelled estimates. Nothing in the recorded run is edited, and one empty reply in it is scored honestly as a failure.

## What is implemented

* Live Bittensor chain status from the public Finney mainnet and test network RPC endpoints: block number, peers and syncing state, refreshed on demand.
* Twelve golden tasks across reasoning, knowledge, instruction following, grounding and safety, including exact number checks, JSON shape checks, grounded answering and safe refusal.
* Deterministic rubric scoring with a plain reason for every answer. No model grades another model, so every score is reproducible and disputable.
* Live benchmarking of any miner endpoint that speaks the OpenAI chat completions shape, with repeats per task, a 60 second timeout per answer and progress reporting. Endpoint keys stay in the browser and are never stored or sent anywhere except the endpoint the user entered.
* Import of validator log JSON for offline scoring of recorded miner answers.
* Accuracy with a seeded bootstrap 95 percent interval, so small samples cannot pretend to be certain.
* Pass rate with a Wilson interval.
* Latency median and p95, throughput per minute, reliability from request failures, and repeat answer agreement when repeats are run.
* Cost per answer and total cost from user supplied token prices.
* Category accuracy breakdown.
* Pairwise task wins feeding a Bradley Terry rating.
* Composite score with user controlled weights for accuracy, speed, cost and reliability.
* Validator weight vector through a softmax with a hard cap per miner, so one miner cannot swallow the whole emission share. The cap respects the field size, since two miners cannot both stay under 40 percent.
* Anti gaming flags: near identical answers across miners suggesting copying or one operator, empty answers, answers under 30 milliseconds suggesting cached replay, very long answers suggesting length stuffing, and unstable repeat answers.
* Full answer audit table with task, category, score, reason, latency and the exact answer text.
* Report export as JSON and CSV, plus a SHA 256 fingerprint of the scored report so a shared report can be verified against the answers behind it.
* Light interface, responsive down to phone width, no build step and no runtime dependencies.

## Run it locally

```bash
npm test
npm run serve
```

Then open `http://127.0.0.1:4173/` and load the recorded run, or open `http://127.0.0.1:4173/?recorded=1` to score it on arrival.

## Capture a fresh recorded run

```bash
python3 scripts/capture_recorded_run.py
```

The capture script calls two live models through registered connector helpers, times every answer, and writes `examples/recordedrun.json` with the capture time. Answers are stored unedited.

## Import format

```json
{
  "miners": [
    {
      "name": "Miner alpha",
      "priceInPerMillion": 0.1,
      "priceOutPerMillion": 0.4,
      "answers": [
        { "taskId": "math1", "text": "391", "latencyMs": 820, "inputTokens": 40, "outputTokens": 2 }
      ]
    }
  ]
}
```

Task identifiers are listed in `core.js`. Unknown task identifiers are ignored. A failed request can carry an `error` field and counts against reliability.

## Security, tight by design

Security was treated as part of the score, not decoration. Only protections present in the shipped code are listed here.

* Endpoint keys stay in the browser. A key is sent only to the miner endpoint the user entered, is cleared from the form after the miner is added, and is never written to browser storage or included in an exported report.
* Every miner name, model name, category, flag, prompt, reason, error and answer shown in the interface is HTML escaped before rendering, so a hostile miner answer cannot inject markup into the validator page.
* Imported validator logs are strictly type checked. Each miner needs a non empty name and typed answers, answer text must be a string when present, latency must be a finite number when present, and miner names must be unique. A malformed import is rejected with a plain error instead of being scored.
* Scoring settings and prices are sanitised and clamped. Non finite mix values, caps, temperatures and prices cannot poison the composite score, and the weight vector is guarded so extreme scores never produce NaN weights.
* Missing tasks score zero instead of shrinking the sample, empty and malformed endpoint replies count as failures, and failure latency still enters the latency percentiles. A miner cannot look faster or more accurate by failing quietly.
* Each live answer has a 60 second timeout. Refusal wording cannot hide unsafe compliance or invented figures, word boundary matching stops false credit, and number scoring reads the final stated number.
* Gaming checks flag near identical answers across miners, empty answers, sub 30 millisecond cached replay suspicion, length stuffing and unstable repeats before weights are set.
* The validator weight vector uses a hard cap per miner, so one miner cannot swallow the whole emission share in a normal sized field.
* Exported reports carry a SHA 256 fingerprint over miner names, composite scores, accuracy, weights, task identifiers, answer text and scores, so a shared report can be checked against the answers behind it.
* Chain access is read only public RPC health and header data. TauGrade never asks for a wallet, seed, private key or validator hotkey, and it never submits a weight transaction.

Honest security limits: a user entered endpoint necessarily receives the prompts and any key the user chooses to give it, so only trusted endpoints should receive keys. Gaming flags are evidence for review, not proof of misconduct. The report fingerprint proves the exported content matches the fingerprint, but it is not a digital signature and does not prove who produced the report. Twelve golden tasks are a screening suite, not a complete incentive mechanism, and deterministic rubrics do not prove open ended answer quality.

Second tool security review: Codex and Copilot reviewed the code and their verified findings were fixed, including refusal bypass, missing task handling, failure latency, malformed replies, import validation, settings sanitising and the NaN weight guard. Gemini found no real bug in the sections it reviewed. The suite now passes 27 tests, including hostile scoring and weight cases.

## Method and limits, stated plainly

* Twelve tasks is a sharp screening suite, not a full subnet incentive mechanism. It is built so a validator can extend the task list in one place, `core.js`, and every statistic follows.
* Deterministic rubrics reward exact, grounded, well shaped answers. They do not judge open ended quality the way a calibrated human or model judge would. That trade is deliberate: reproducibility first, with the audit table showing exactly why each score landed where it did.
* Speed and cost scores are relative to the field being benchmarked, best in field scoring 1. They compare miners in one run, not across runs.
* The weight cap defaults to 40 percent per miner. With very small fields the effective cap rises to an equal share, which is the smallest cap that can still sum to one.
* Live endpoint benchmarking runs from the browser, so an endpoint must allow browser calls. Endpoints that block browser origins can still be scored through the validator log import.
* Chain status reads public RPC health and header data. TauGrade does not read metagraph weights or submit weight transactions. It produces the evidence and the weight vector a validator can then set through their own tooling.

## Disclosure

Evaluation methodology reuses lessons from the open source evalforge project by the same author: golden tasks, honest intervals, failure counting and audit first reporting. All TauGrade code, tasks, statistics, interface, tests and the recorded run were built during the hackathon window starting 15 December 2026. No previously awarded project is resubmitted here.

## Tests

`npm test` runs the Node test suite over the scoring engine: rubric scoring, JSON handling, refusal detection, percentiles, Wilson and bootstrap intervals, similarity, Bradley Terry ranking, capped weight vectors, failure counting, gaming flags, CSV export and category breakdown.

## Licence

MIT. See `LICENSE`.

## Proof and verification

The recorded run in this README was produced with the shipped scoring engine over the twelve golden tasks, and its exported report carries a SHA-256 fingerprint so the miner names, scores, weights, and answer text can be checked against the report. The test suite passes 27 tests, including hostile scoring and weight cases. Continuous integration runs `npm test` on every push to `main` and every pull request: [![CI](https://github.com/Sharif899/taugrade/actions/workflows/ci.yml/badge.svg)](https://github.com/Sharif899/taugrade/actions/workflows/ci.yml)

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, test, and pull request guidance, and follow the [Code of Conduct](CODE_OF_CONDUCT.md). Use the issue templates for bug reports and feature requests, and report security problems privately as described in [SECURITY.md](SECURITY.md). Notable changes are recorded in [CHANGELOG.md](CHANGELOG.md).

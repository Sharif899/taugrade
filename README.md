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

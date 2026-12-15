# TauGrade pitch

## The problem

Validators set weights that move real emissions, yet miner quality is often judged on a handful of eyeballed answers, one average score, or latency alone. Small samples pretend to be certain. Copied miners hide behind similar answers. One strong miner can swallow the emission share. When a miner disputes a weight, there is rarely an audit trail that shows exactly why each score landed where it did.

## The product

TauGrade is a subnet miner evaluation and benchmarking tool for Bittensor validators. It runs miners through twelve golden tasks across reasoning, knowledge, instruction following, grounding and safety, scores every answer with deterministic rubrics and a plain reason, measures latency median and p95, cost, reliability and repeat agreement, flags copying, cached replay, empty answers, length stuffing and unstable miners, ranks the field with a Bradley Terry rating, and converts composite scores into a capped validator weight vector with a SHA 256 report fingerprint.

Live chain status for Finney mainnet and the test network sits beside the benchmark, read from public Bittensor RPC endpoints.

## Who it serves

Subnet validators who must defend weight decisions, subnet owners comparing miner cohorts before changing incentives, and miner operators who want to know exactly where they lose points before emissions move.

## Why now

Bittensor rewards quality through competition, but the evaluation layer is where that competition is won or gamed. As subnets multiply, validators need evaluation that is fast, reproducible and hard to game, without trusting another model to grade its friends.

## Business shape

Open source core for adoption and trust. Paid layers a subnet team would recognise: hosted scheduled benchmarking across a full metagraph, private task suites per subnet, alerting when a miner cohort shifts or copying appears, and weight setting integrations with validator tooling. Pricing per subnet per month, with a free tier for small validators.

## Roadmap

1. Larger task libraries per subnet type, with task rotation so miners cannot memorise the suite.
2. Metagraph aware imports, scoring miners by hotkey with emission context beside quality.
3. Scheduled runs with drift charts, so a miner degrading quietly is caught early.
4. Weight setting export in validator ready formats, signed with the report fingerprint.
5. Calibrated judge option for open ended tasks, always beside the deterministic rubric, never replacing the audit trail.

## Honest limits

Twelve tasks screen sharply but do not replace a full incentive mechanism. Deterministic rubrics do not judge open ended quality. Speed and cost scores compare miners inside one run. TauGrade produces evidence and a weight vector; the validator still sets weights through their own tooling.

## Ask

Use TauGrade on one subnet cohort, dispute one score from the audit table, and tell us which task your subnet needs next.

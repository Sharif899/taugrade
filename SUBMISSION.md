# TauGrade submission checklist

Hackathon: 2026 Bittensor Global Hackathon on HackQuest.
Track: Track 2, developer tools and infrastructure.
Deadline: Tuesday 12 January 2027, 23:59 UTC plus 8, which is 16:59 WAT.
Eligibility checked on the official page: open worldwide to builders aged 18 and over, subject to local laws and sanctions. Team size 1 to 5. One team and one project per participant.
Prizes for this track: first 1500 USD, second 1000 USD, five community prizes of 100 USD. Payout in on chain USDC within 30 days of winner announcement, subject to KYC and sanctions verification.
Testnet deployment with NetUID is required for Track 1 only, not this track.

## Required deliverables

* Project name, concise description and selected track.
* Open source GitHub repository with clear setup instructions and technical documentation.
* Functional prototype. Live site plus recorded run judge route.
* Demo video or live product walkthrough showing core functionality.
* Short pitch. See PITCH.md.

## Description for the submission form

TauGrade is a subnet miner evaluation and benchmarking tool for Bittensor validators. It benchmarks miners on twelve golden tasks across reasoning, knowledge, instruction following, grounding and safety, scores every answer with deterministic rubrics and a plain auditable reason, measures latency median and p95, throughput, cost per answer, reliability and repeat agreement, reports accuracy with a bootstrap interval and pass rate with a Wilson interval, ranks miners with a Bradley Terry rating, flags copying, cached replay, empty answers, length stuffing and unstable repeats, and converts composite scores into a capped validator weight vector with JSON and CSV report export and a SHA 256 report fingerprint. Live Finney mainnet and test network chain status is read from public Bittensor RPC endpoints. Judges can load a recorded run of real unedited answers from two live models in one click, benchmark any OpenAI shape miner endpoint from the browser with keys staying local, or import validator log JSON for offline scoring. Evaluation methodology reuses lessons from the open source evalforge project. All TauGrade code, tasks, statistics, interface and tests were built during the hackathon window.

Security, tight by design: endpoint keys stay in the browser, are cleared from the form, and are sent only to the endpoint the user entered; miner answers and names are HTML escaped; imported logs are strictly type checked with unique miner names; settings and prices are sanitised so extreme values cannot produce NaN weights; missing, empty and malformed answers count as failures; live answers time out at 60 seconds; refusal wording cannot hide unsafe compliance; gaming flags cover copying, cached replay speed, empty answers, length stuffing and unstable repeats; weights are hard capped per miner; reports carry a SHA 256 fingerprint; chain access is read only and no wallet or hotkey is ever requested. Honest limits: trusted endpoints only should receive keys, flags are evidence not proof, and the fingerprint is integrity evidence rather than a signature. Codex and Copilot security findings were verified and fixed, and 27 tests pass.

## Demo video script, live footage only

1. Open the live site. Show the live chain panel with a real block number and peer count. Switch to the test network and back.
2. Press Load the recorded live run. Show the ranking table landing.
3. Read the leader row: composite, accuracy with interval, latency, cost, rating and validator weight.
4. Scroll category accuracy and gaming flags.
5. Open the answer audit. Pick one scored answer and read its reason. Switch miner and show the other answers.
6. Change the composite weights and cap, rescore, and show the weight vector move while the cap holds.
7. Export the JSON report and show the fingerprint.
8. Close on the method section and the honest limits.

Record the real site in a real browser with cursor and clicks, voice running to the end, then verify playback with sound before upload.

## Stages

* Joined: pending HackQuest registration in the browser with Sherif sign in.
* Building: done locally, tests passing.
* Deployed: pending public deployment and live verification.
* Demo uploaded: pending live footage recording and upload.
* Submitted: pending HackQuest form completion before the deadline.
* Verified live: pending judge route check on the submitted entry.

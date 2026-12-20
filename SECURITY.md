# Security Policy

## Supported versions

Security fixes are applied to the latest code on the `main` branch; older snapshots and forks are not supported.

| Version | Supported |
| --- | --- |
| `main` (latest) | Yes |
| Older snapshots | No |

## Reporting a vulnerability

Please do not open a public issue for a security problem, and never include wallet seeds, private keys, tokens, or other credentials in a report.

Instead, report it privately to the maintainer:

- Use GitHub's private vulnerability reporting for this repository if it is available under the **Security** tab, or
- Contact @Sharif899 through GitHub and ask for a private channel, without sharing exploit details publicly.

Please include:

- A description of the issue and its impact (for example, a way to inflate a miner's score or weight, break report fingerprint verification, or inject unescaped content).
- Steps to reproduce, with example miner answers if relevant.
- Screenshots or exported reports, with secrets removed.

You can expect an acknowledgement within a few days. Once a fix is ready, it will be merged to `main` and credited to the reporter unless anonymity is requested.

## Safety notes

- TauGrade never asks for or stores wallet seeds or private keys. If any page or fork asks for one, do not enter it.
- TauGrade evaluates miners; it does not set weights on chain. Treat exported weights as a proposal to review before any on-chain use.
- Check the report fingerprint before trusting an exported evaluation report.

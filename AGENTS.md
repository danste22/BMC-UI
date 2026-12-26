# AGENTS.md

Short rules for AI agents. People follow the same rules. If this page and the documents disagree, the
documents win; then correct this page.

## What this is

BMC-UI is the web interface of the Turing Pi 2 BMC. The firmware packs a released build of it.

The full rules are in [BMC-Firmware](https://github.com/excavador-turing/BMC-Firmware/blob/hive/AGENTS.md).
They hold here too. Problems and ideas go to its issues and discussions.

## Check

In `devbox run --`: `npm ci`, `npm run lint`, `npm run build`, `npm test`. Then the browser checks:
`npm run screens` (no tab longer than two screens) and `npm run type-test` (every text box accepts typing).
`.github/workflows/quality.yml` has the full list. Every text exists in all languages in `src`.

## How a change lands

- A pull request against `hive`, the branch that is built and released. `main` follows upstream.
- The heading of the changelog entry decides what happens. **A merged `Fixed` or `Security` entry is released the next
  night by itself.** `Added`, `Changed` and `Removed` wait until the maintainer starts a release. See [RELEASING.md](RELEASING.md).
- No force push. Nothing is merged while a firmware test version waits for its final release.

# Token Radar — Build the best token launch radar (make.fun, token-radar-01)

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/taekwonayala806-design/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/taekwonayala806-design/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A local, submission-ready entry for the make.fun bounty **"Build the best
token launch radar"** (slug `token-radar-01`). It ranks pre-token protocols
by an implied launch value and shows a reader how to farm each one. Bounty page: [make.fun/bounty/token-radar-01](https://make.fun/bounty/token-radar-01).

**Status: built locally, NOT submitted.** No account, keypair, wallet,
registration or submission has been created. See "Before submission" below.

## What it is

- **178 ranked protocols** — the whole 40-protocol house watchlist, plus
  every other rankable pre-token protocol below the $50M floor in the
  snapshot. Rank 1 is the highest implied value.
- **Top 5:** Steakhouse Financial $837,199,563 · Gauntlet $498,615,753 ·
  Veda $214,057,931 · USDD $175,469,963 · Nonce Capital $107,562,507.
- **Reward:** $1,325 total (1st $1,000, 2nd–5th $50, 6th–10th $25).
  Deadline **2026-12-14 10:00 UTC (18:00 Beijing)**. Entry is free.
  At the time of building, the bounty page listed 73,172 submissions —
  competition is intense; this is a long shot, not a sure payout.

## Data

One sealed snapshot: DefiLlama public protocols API
(`https://api.llama.fi/protocols`), fetched **2026-11-14T01:18:33Z**,
758 protocols at or above $5M TVL, watchlist floor $50M. At grading
time the sealed snapshot is mounted at `/input/snapshot.json`
(sha256 `42a71213…9184393`, as listed in the kit's `kit.json`); the
repository carries no copy of it, so the entry is not judged on
copied input data. For a local run, pass the kit's copy:
`--input ../token-radar-01-kit/token-radar-01-kit/input/snapshot.json`.
Nothing in the board is invented: every TVL, category, chain,
7-day change and listing date comes from that file, and every row's token
status is checked against it (market cap, CoinGecko id and symbol all null).

## The model (radar-2-comps)

```
implied = TVL × category multiple × growth multiplier
              × maturity multiplier × chain multiplier
```

- **Category multiple** — comps from the snapshot's own live protocols:
  the median market-cap / TVL per category, shrunk toward the overall
  median (weight n / (n + 5)) and clamped to 0.08–0.35. Computed at run
  time from the snapshot; no protocol name is special-cased. Overall
  median in this snapshot: 0.2138. Note: the Risk Curators multiple hits
  the 0.35 cap — its only live comp is a single outlier — see VALIDATION.md.
- **Growth** — `1 + clamp(change_7d, −60, +120) / 100 × 0.5`.
- **Maturity** — `0.6 + min(age_days, 1095) / 1095 × 0.4`; unknown listing
  date counts as 365 days.
- **Chain** — `1 + min(chains − 1, 5) × 0.02` (at most 1.10).

**Honest limit:** a held-out check (live protocols split in two by slug
hash; multiples fit on one half, tested on the other) gives a median
absolute error of ~93% and a mean of ~686%, barely better than a flat
0.25 multiple. Market-cap / TVL is extremely dispersed, so this model is
a **ranking prior, not a price forecast**. See `VALIDATION.md` for the
full numbers.

**What is left out, on purpose:** 20 protocols at or above the $50M floor
pass the snapshot-visible tests but are not on the house watchlist
(including Sentora Curator, TVL $2.76B). The snapshot carries no
`parentProtocol` field, so they cannot be verified not to be a wrapped /
staked product of a token that already trades, and they are excluded
rather than risk ranking one. They are listed in `VALIDATION.md`.

## Files

| Path | What it is |
| --- | --- |
| `main.ts` | Entry point (Node 22+, stdlib only). Reads the snapshot, writes `board.json`, `data.js`, copies `dashboard/` and `screenshots/`, writes `dossier.json` last. Deterministic: two runs write identical bytes. |
| `lib/model.ts` | The model, eligibility rules, farm plans, risk notes, validation. |
| `vendor/makefun-board.ts` | make.fun's dossier library, copied unmodified from the official kit (sha256 matches the kit's `kit.json`). |
| `dashboard/` | Static page, no network: `index.html`, `app.css`, `app.js` (16 KB total). Sortable / filterable board, detail view per protocol, live-token view, model sandbox (re-ranks the page only). |
| `screenshots/` | 3 real screenshots from the local dashboard in headless Chromium (1440×900, each under 512 KiB): board, detail view, filtered view. |
| `scripts/validate.mjs` | Board gate checks + held-out comps check; writes `VALIDATION.md`. |
| `VALIDATION.md` | Check results, top 5, held-out numbers, excluded protocols. |
| `BUILD_REPORT.md` | Build log: commands, results, what is still missing. |
| `LICENSE` | MIT. |

## How to run

Requires Node.js 22.18 or later (built here with Node v24.22.1) and a
browser for screenshots.

```sh
# Build the output (mirrors the grader's /output)
# At grading time the snapshot is mounted at /input/snapshot.json;
# locally, pass the kit's copy.
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../token-radar-01-kit/token-radar-01-kit/input/snapshot.json

# Validate the board and re-run the held-out check
node scripts/validate.mjs

# Open the dashboard (offline, from a local file)
# out/dashboard/index.html — it reads ../data.js, no network.
```

Screenshots were taken with headless Chromium via CDP from
`file://…/out/dashboard/index.html` (board, `#detail=steakhouse-financial`,
`#cat=Risk%20Curators`). The helper used is not part of the entry; see
`BUILD_REPORT.md`.

## How to verify

- `node scripts/validate.mjs` — all board checks pass (178 rows, full
  watchlist coverage, ranks 1..178, sorted by implied value, 6 farm steps
  per row, risk notes on every row).
- Run `main.ts` twice into two directories and `diff -r` them: outputs
  are byte-identical.
- Rebuilding `dossier.json` from `out/` with the vendor library and the
  gate's exact call (`buildDossier(out, { text_max_bytes: 65536 })`) is
  byte-identical to the `dossier.json` that `main.ts` wrote.
- `grep -r "https://" dashboard/` returns nothing: the page makes no
  network requests.

## Before submission

The user must still decide / provide:

1. **GitHub owner and repository name** — create a public repo from this
   directory (it is a local git repo with one commit; not pushed anywhere)
   and push it. The repo must be created after the competition opened
   (2026-11-14 10:00 UTC); this local repo was created 2026-12-10.
2. **make.fun account / Solana wallet** — sign in (or create a keypair)
   and link the wallet that will receive any prize. This was deliberately
   not done here.
3. **Transcript bundle** — the kit's `bundle --dry-run` already finds the
   three Muse app sessions that built this entry, but a real bundle still
   needs: the `--mcp`, `--harness`, `--provider`, `--model` and `--effort`
   declarations, and usage rows, which are only written when the agent
   turns end. Run it again from the top-level agent after this build
   finishes, then `check`, then submit — all before 2026-12-14 10:00 UTC.
4. **Final confirmation** — review the board and the dashboard, then
   confirm the submission. Nothing is submitted without that confirmation.

Implied values are this entry's own claim, never a prediction that a
token will launch, or when. Farm plans are generic on-chain actions, not
financial advice. Never pay to claim an airdrop.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>

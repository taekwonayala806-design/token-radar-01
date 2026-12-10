# Build report — token-radar-01

Built 2026-12-10 (UTC) by a Muse subagent, locally only. **Nothing was
submitted, registered, or claimed. No keypair, API key, wallet, or GitHub
account was created.**

## Sources read (in full, before building)

- `https://make.fun/skill.md` — version 1.5.365 (saved as `skill.md`, research note, not part of the entry).
- `GET https://make.fun/api/competitions/token-radar-01/requirements` — saved as `requirements.json`; relevant excerpts in `notes_*.json`.
- `GET https://make.fun/api/competitions/token-radar-01` — saved as `competition.json`. At fetch time: status open, reward $1,325, deadline 2026-12-14T10:00:00Z, submissionCount 73,172, entry fee $0.00.
- Bounty page `https://make.fun/bounty/token-radar-01` — same facts.
- Kit: `curl -sSL "https://make.fun/c/token-radar-01/kit"` — downloaded
  with no key, 9.1 MB, unpacked to `~/workspace/token-radar-01-kit/`.
  It contains the sealed snapshot, the starter, the vendor library and
  the CLI. The kit download needed no login and no API key.

## What was built

Work directory: `~/workspace/token-radar-01/` (a local git repo, one
commit, never pushed). Tracked files (15): `main.ts`, `lib/model.ts`,
`vendor/makefun-board.ts`, `dashboard/{index.html,app.css,app.js}`,
`screenshots/{1-board,2-detail,3-filtered}.png`, `input/snapshot.json`,
`scripts/validate.mjs`, `README.md`, `VALIDATION.md`, `LICENSE`,
`.gitignore`. Research notes (`skill.md`, `requirements.json`,
`competition.json`, `notes_*.json`) and generated output (`out/`) are in
the work directory but untracked by design.

- **Model (`lib/model.ts`, original code):** implied = TVL × category
  multiple (shrunk median market-cap / TVL of live protocols in the same
  snapshot, clamped 0.08–0.35) × growth × maturity × chain multipliers.
  Eligibility mirrors the house watchlist definition using only fields the
  snapshot carries. Board: 178 rows (40 watchlist + 138 other rankable
  pre-token protocols below the $50M floor). Every row: 6 farm steps
  (20–600 chars each) and risk notes derived from its own figures.
- **Vendor library:** `vendor/makefun-board.ts` copied unmodified from
  the kit; sha256 `9ca51b6e…0dc326e` matches the kit's `kit.json`.
  Snapshot sha256 `42a71213…9184393` also matches `kit.json`.
- **Dashboard:** 16,217 bytes total, no network requests
  (`grep -r "https://" dashboard/` returns nothing). Sortable/filterable
  board, detail view per protocol, live-token view, model sandbox.
- **Screenshots:** taken with real headless Chromium
  (`/opt/meta-chromium/chrome`, via CDP, `file://` URLs) from the actual
  built dashboard in `out/`: board (1440×900, 164 KiB), detail view of
  #1 Steakhouse Financial (140 KiB), filtered view Risk Curators, 33 of
  178 rows (166 KiB). All under the 512 KiB cap, long side 1440, short
  side 900. The one-shot `--screenshot` mode of this Chromium build
  exits without writing a file, so screenshots were driven over the
  DevTools protocol instead; the images were visually inspected and show
  the real board data. Note: the Chromium binary needs the Hatch WebGL
  domain-policy switches
  (`--hatch-webgl-allowed-domains-file` / `-sha256` with the system
  policy file at
  `/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt`);
  without them it refuses to start.

## Commands run and their results

- `node --version` → **v24.22.1** (requirement: 22.18 or later — met).
- `MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json`
  → exit 0. Output: `758 protocols, 40 on the watchlist, 178 rows
  scored`. Wrote `out/board.json` (283 KiB), `out/data.js`,
  `out/dashboard/` (3 files), `out/screenshots/` (3 images),
  `out/dossier.json` (643 KiB; dossier text 16,480 bytes, under the
  65,536 cap, so the whole dashboard source fits in it).
  - An earlier run exited 1 as designed, because `screenshots/` was
    still empty; it had already written `board.json`/`data.js`, which
    the screenshots were then taken from. A first model draft produced
    198 rows because it also ranked 20 above-floor protocols the house
    watchlist excludes; that was fixed (early rows only below the floor)
    and re-run.
- `node scripts/validate.mjs` → exit 0, **ALL PASS**: 178 rows, full
  watchlist coverage, no duplicate slugs, ranks exactly 1..178, sorted
  by implied value descending, all implied values positive integers,
  farm steps 3–12 per row of 20–600 chars, risk notes on every row,
  every row pre-token in the snapshot.
  - Held-out comps check (live protocols split by slug hash, train 67 /
    test 61, overall median multiple 0.2515): shrunk-category model
    median abs error **93.2%**, mean **686.0%**; flat 0.25 model median
    **90.9%**, mean **796.1%**. The model is a ranking prior, not a
    price forecast — stated in README.md and VALIDATION.md.
  - 20 above-floor protocols excluded (listed in VALIDATION.md),
    including Sentora Curator (TVL $2.76B).
- Determinism: `main.ts` run twice into `out/` and `/tmp/out2`,
  `diff -r` → **identical**.
- Dossier match: rebuilding `dossier.json` from `out/` with the vendor
  library using the gate's exact call
  (`buildDossier(out, { text_max_bytes: 65536 })`) → **byte-identical**
  (657,810 bytes) to the file `main.ts` wrote.
- Kit CLI (read-only, no key, no account):
  - `node cli/makefun.mjs --version` → `0.1.0 (kit level 184, build
    324ea185a476)`.
  - `node cli/makefun.mjs bundle --dry-run --repo <workdir>` → exit 0,
    nothing written. It found **3 Muse app session files** (the parent
    agent's session, one other session, and this build's subagent
    session) and 2 instruction files (`AGENTS.md`, the Muse app system
    prompt); system prompt listed as uploaded. It still needs, before a
    real bundle can be written: `--mcp` (or `--mcp none`), `--harness`,
    `--provider`, `--model`, `--effort` declarations; and **usage rows**,
    which are attached only when agent turns end — 0 usage rows were
    attached in this dry run, and the report says this entry would be
    rejected where transcripts are required until they are attached.
    The top-level agent must re-run the usage SELECT and bundle after
    this build's turn ends.
  - `check` was **not** run: it needs a transcripts bundle, which does
    not exist yet (see above). No `register`, `login`, `submit`, `claim`
    or keypair command was run at any point.

## Top 5 (implied value)

1. Steakhouse Financial — $837,199,563 (TVL $2,753,981,495)
2. Gauntlet — $498,615,753 (TVL $1,577,685,462)
3. Veda — $214,057,931 (TVL $1,563,415,482)
4. USDD — $175,469,963 (TVL $1,055,793,606)
5. Nonce Capital — $107,562,507 (TVL $513,783,671)

## What is still missing for submission

1. **GitHub owner / repository name** — create a public repo from this
   directory and push the single local commit. The repo must have been
   created after 2026-11-14 10:00 UTC (this local repo was created
   2026-12-10). Do not push to an account the user has not named.
2. **make.fun account + Solana wallet** — sign in / create a keypair and
   link the payout wallet. Not done here, by instruction.
3. **Transcript bundle** — re-run `bundle` from the top-level agent
   after this turn ends (usage rows), with the `--mcp` / `--harness` /
   `--provider` / `--model` / `--effort` declarations, then `check`,
   then submit. The bundle must cover the sessions that built the entry.
4. **User confirmation** — the user reviews the board/dashboard and
   confirms submission. Deadline: **2026-12-14 10:00 UTC (18:00 Beijing)**.
5. **Known weak spots (do not hide these):** the Risk Curators category
   multiple sits at the 0.35 cap, driven by a single live comp; the
   held-out error is ~93% median, so implied values are a ranking prior
   only; 73,172 submissions were already listed, so the chance of a paid
   place is low.

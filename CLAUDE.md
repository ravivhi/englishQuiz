# englishQuiz

A Hebrew English-practice app that is one page, `index.html`. It is live at ravivh.com/englishQuiz and served by GitHub Pages from `main`.

## Rules

- **Bump the cache version in `sw.js` on every change to the app** (`englishquiz-vNNN`, +1). Without this, phones keep showing the old version.
- **Never rename localStorage keys** (`englishquiz-*`). Renaming one wipes players' saved progress.
- **Never write to, sign in to, or query the real Firebase project** (ravivh-apps) without asking. The tests use a fake Firebase.
- **Editing `index.html`:** it mixes CRLF and LF line endings. Change only the lines you need, and never convert the whole file.
- **Testing (in `tests/`):** GitHub runs ALL the tests after every push, so before a push run only what the change needs:
  - a small change to one part: `node ocr-test.mjs core,<its tests>`, e.g. `core,pictures,shop` (~30s). `core` = main screen, back, saving, updates.
  - a change to shared code (points, saving, the main screen, the quiz itself, `sw.js` logic) or to many parts: `node run-parallel.mjs` (all fast tests, 4 at a time, ~2 min).
  - `run-parallel.mjs` takes the same selection (`fast`, `slow`, `all`, `core`, names joined with commas). Don't edit files while a test run is in progress.
- **Flaky tests:** `ice` (times out under load). Rerun it before blaming a change.
- **Auto-push:** every time you finish a request, run the tests that cover the change. If they pass, commit and push right away, without asking. If they fail, fix the problem first; never push red tests. Ask first only for something risky, like deleting data or a big rewrite.
- **Other sessions' commits:** if one has a problem, fix it in a new commit on top; never rewrite it.

## After every push: watch the GitHub checks

Every time you push to this repo, watch the GitHub Actions run for that commit. Do not skip this.

1. Find the run: `gh run list --repo ravivhi/englishQuiz --workflow tests.yml --commit $(git rev-parse HEAD)`. Always pass `--workflow tests.yml`: each push also starts a "Publish" run, and watching that one instead hides failed tests. If none is listed yet, wait a few seconds and retry.
2. Watch it in the background: `gh run watch <id> --exit-status`.
3. When it finishes, tell the user whether it passed or failed.
4. If it failed:
   - Read `gh run view <id> --log-failed`.
   - Fix the problem and run the tests locally.
   - Commit, push, and watch the new run too.
5. If no workflow ran for that commit, say so. The "All tests" workflow only runs when `index.html`, `sw.js`, `wordbank/**`, `tests/**` or the workflow file change.

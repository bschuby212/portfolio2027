# Quality checks

- `reports/`: the results. Start with `12-final-production-readiness.md`.
- `data/`: one record per check and pass, plus the inventories. `qa-checklist.json` puts the three passes side by side.
- `screenshots/`: the live Framer site and each pass.
- `scripts/`: the checks.

## Run them again

```bash
cd qa && npm install
```

```bash
npm test
```

A quick check of every page. For a full pass, from the project folder:

```bash
node qa/scripts/run.mjs pass4
```

Firefox and WebKit checks need `FIREFOX` and `GECKODRIVER` set to the two programs, and WebKitGTK with `xvfb`. Leave them out with `SKIP=engines`. Then rebuild the reports:

```bash
node qa/scripts/report.mjs
```

Judgements written by a person are in `data/review.json` and `data/defects.json`; everything else in the reports comes from the records.

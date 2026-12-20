# FrameDelta

**See the stutters that average FPS hides.** FrameDelta is a local-first A/B workbench for PC gaming benchmarks. It compares two per-frame CSV captures, shows when long frames happened, and generates a Markdown report you can paste into a tuning log or GitHub issue. No accounts, telemetry, runtime dependencies, or access to the game process.

A typical question: **did changing my CS2 graphics preset make the game feel smoother, or did the average FPS just go up?**

## Try it

With Node.js 22+:

```sh
npm start
# Visit http://127.0.0.1:8080
```

Use the **EN / RU** selector in the header to change the interface and browser reports. FrameDelta remembers your choice when local storage is available.

Choose **Load example captures** for a reproducible example, or import your own CSVs into A and B. The bundled examples are **synthetic**, not claims about any hardware or game. They illustrate a realistic trade-off: the candidate has a slightly slower typical frame but fewer long hitches. You can also use one capture on its own.

For a **single offline HTML file**, run `npm run build` and open `dist/FrameDelta.html`. This file can be copied to another machine and opened without Node or internet access. With GitHub Actions enabled, the workflow uploads it as an artifact along with a sample report.

For terminal or script users:

```sh
node scripts/compare.mjs examples/baseline.csv examples/candidate.csv --budget 33.333 --trim 1 > report.md
```

## Experiment lab

Use **Create experiment** to lock a frame budget and warm-up trim. Import each trial into A or B and save it into the experiment. The lab compares the **median and interquartile range across runs**. Each run has the same weight regardless of its frame count. An IQR is descriptive, not a significance test. **Load sample experiment** gives you four fictional trials per variant.

Projects save only per-run summaries, filenames and notes in browser storage, never raw captures. Use **Back up JSON** before clearing browser data or switching browsers; importing a backup merges copies rather than replacing your existing projects. Markdown reports keep an explicit label on synthetic runs.

![FrameDelta showing a synthetic desktop benchmark with two traces](docs/comparison.jpg)

## Batch reproducible trials from the terminal

Keep trial CSVs next to a version 1 JSON manifest, or in its subdirectories. See [the six-trial sample](examples/trials.json). Each trial has a group (`a` or `b`), a unique label within its group, and a relative CSV path. Set a single `budget_ms` and `trim_s` for the whole experiment. Use `"synthetic": true` on generated datasets.

```sh
node scripts/batch.mjs examples/trials.json > trials.md
node scripts/batch.mjs examples/trials.json --format json > workspace.json
```

Load the JSON result with **Import backup** in Experiment lab. The CLI writes validation and quality warnings to stderr, not into parseable output. It rejects duplicate captures, path traversal, and mixed process/swap-chain CSVs; it never includes raw frames in the workspace export.

## Bring a capture

FrameDelta reads CSV intervals in **milliseconds**, one frame per row. It recognizes PresentMon-style `MsBetweenPresents` and headers such as `frametime_ms`. Example:

```csv
frametime_ms
6.40
6.35
33.10
6.22
```

- Import the **same type of timing** from the **same tool** for both runs. Presentation interval isn't input latency, display latency, network jitter, or time spent on the GPU.
- Use one application and swap chain per file. When the relevant identifier columns exist, mixed captures are rejected rather than silently pooled.
- Capture the same replay, route or scene, with equal durations, stable temperatures and only one relevant setting changed. Warm up first or use the trim. Repeat at least three runs per setup and compare run-to-run variation before calling a winner.
- UTF-8, optional BOM, commas/semicolons/tabs, decimal commas in non-comma exports, and quoted fields are supported. Invalid rows are counted and skipped. Limit: 16 MiB and 500,000 rows per capture. No automatic unit inference.

## What the numbers mean

| Metric | Definition |
| --- | --- |
| Average FPS | 1000 × frame count ÷ sum of frame intervals in ms |
| 1% low FPS | 1000 ÷ arithmetic mean of the slowest `ceil(0.01 × N)` frame intervals |
| P50 / P95 / P99 | Percentiles of frame time, linearly interpolated between adjacent sorted values |
| Over budget | Share strictly above the chosen threshold; A/B difference is in **percentage points** |
| Timeline | Peak frame in each bucket, plotted at its original time; not an average or a smoothed trace |
| Distribution | Fraction of frames in fixed time bands, normalized to capture length |

Other tools can define “1% low” differently. The chart and summary describe these captures; they don't tell you what caused a spike or whether a difference is statistically significant. Very short captures make the slow tail unstable. Trim removes whole initial frames through the first frame reaching or crossing the requested elapsed time.

## Engineering notes

- **No framework:** semantic HTML, responsive CSS, SVG timeline, native progress bars.
- **Single analysis core:** browser and CLI share CSV parsing, metrics and export. The browser does not send captures to any service.
- **Reproducible:** deterministic fixtures, built-in Node tests, and CI for tests and offline builds.
- **Design choices:** no database, no sync, no saving raw captures; filenames and notes appear in exports, so review those before sharing. All examples and screenshots use fictional data.

```sh
npm test
npm run build
```

See [validation notes](docs/validation.md) for a manual browser checklist and [русскую инструкцию](docs/quickstart-ru.md) for a short Russian walkthrough.

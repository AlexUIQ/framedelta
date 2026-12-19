# Validation

1. In a desktop browser, add the synthetic demo. Expect 2,200 frames in each slot, two timelines, and 16 distribution bars. Candidate should show fewer over-budget frames, better 1% low and a worse median.
2. Change the frame budget and trim. Both analyses should recalculate. An excessive trim must show an error instead of a stale result. Export and verify the current threshold and notes.
3. Clear both slots. Add the provided CSVs independently; a B-only export must remain labeled Candidate. Try unsupported CSV (`fps\n200`): show an error and keep the last valid capture.
4. At 375 px wide, verify inputs stack and no page-wide horizontal scroll. Navigate by keyboard. Check that the labels and focus rings are visible.
5. Build and open the standalone HTML while disconnected. Load an example, import a file, and download the report. It must not issue an HTTP request.

6. In Experiment lab, load the sample (4 trials per group), create a fresh experiment, and save a real-format trial. Confirm synthetic and actual trials cannot be mixed in the same project. Export/import JSON, reload, and confirm the project count and values. Delete requires a second click.

## Known boundaries

- Display and headless browser tests do not establish accessibility conformance.
- The parser assumes ordinary one-line headers; quoted line breaks are supported in data, not in delimiter detection.
- The timeline compares one run per slot; Experiment lab aggregates summary metrics across trials, without retaining raw captures or inferring causality.
- The analyzer reports render/presentation intervals in the capture; it does not diagnose hardware or network traffic.

# ADR-0002: Use debounce-based auto-save instead of fixed-interval save

## Status

Accepted

## Context

The application needs to persist editor content automatically without explicit user action. Two common strategies exist:

1. **Fixed-interval save**: A timer fires every N seconds and writes the current content to disk regardless of whether changes occurred.
2. **Debounce-based save**: A timer resets on every content change and fires only after the user has stopped typing for N seconds.

Key considerations:

- The save target is the local filesystem via Tauri's fs plugin.
- Users type in bursts; content may remain unchanged for long periods.
- Unnecessary writes to disk should be minimized.
- Data loss window (time between last edit and save) should be kept small.

## Decision

Use debounce-based auto-save with a 1-second delay. Additionally, skip the save operation entirely if the content has not changed since the last successful save (tracked via a `lastSavedRef`).

## Consequences

### Positive

- Zero disk writes when the user is idle — no wasted I/O on unchanged content.
- Content is saved within 1 second of the user stopping input, providing a small data loss window.
- Simple implementation using `setTimeout` and a ref to track the last saved content.

### Negative

- If the user types continuously without pausing for 1 second, the save is deferred. In an extreme case (crash during continuous typing), up to ~1 second of edits plus the typing duration could be lost.
- The debounce timer resets on every keystroke, which means frequent small edits cause the save to be perpetually deferred until a pause.

### Alternatives considered

- **Hybrid approach** (debounce + max interval): Would cap the maximum time between saves but adds complexity. Not justified for a scratch pad application where data loss tolerance is higher.

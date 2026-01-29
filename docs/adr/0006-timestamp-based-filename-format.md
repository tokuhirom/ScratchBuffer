# ADR-0006: Use timestamp-based filenames for buffer persistence

## Status

Accepted

## Context

Each buffer needs a unique filename for persistence. Several naming strategies were considered:

1. **UUID-based**: e.g., `a3f8b2c1-...-.txt`. Guarantees uniqueness but is opaque — no information is conveyed by the filename.
2. **Incremental counter**: e.g., `buffer-001.txt`. Simple but requires tracking the counter state, and filenames do not convey creation time.
3. **Timestamp-based**: e.g., `2025-01-29T143052.txt`. Naturally unique (to the second), sortable, and human-readable.
4. **Content-hash-based**: e.g., `sha256-abcdef.txt`. Enables deduplication but makes updates complex (new hash = new file).

Key considerations:

- Buffers are displayed in a history list sorted by creation date.
- The filename itself serves as the primary identifier (no separate metadata database).
- Filename collisions should be practically impossible under normal use.

## Decision

Use the format `YYYY-MM-DDTHHMMSS.txt` generated from the local system clock at buffer creation time.

## Consequences

### Positive

- Filenames are lexicographically sortable, which matches chronological order. This simplifies the buffer list implementation — no separate metadata file or database is needed.
- Human-readable — a user browsing the filesystem can identify buffers by creation time.
- The creation timestamp can be parsed directly from the filename without filesystem metadata (which may not be reliable across platforms).

### Negative

- Uniqueness is guaranteed only to 1-second resolution. If two buffers are created within the same second, a collision occurs. This is acceptable for a single-user scratch pad where buffer creation is manual.
- Uses local time, not UTC. This means filenames are not globally unambiguous, but since the data is local-only, this is not a concern.
- The filename format (`T` separator, no colons in time) is slightly unconventional compared to ISO 8601, but colons are not allowed in filenames on Windows.

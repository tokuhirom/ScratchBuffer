# ADR-0003: Use BaseDirectory.AppData for buffer storage

## Status

Accepted

## Context

The application needs a persistent storage location for saved buffer files. Several options were considered:

1. **`BaseDirectory.AppData`**: Maps to `~/Library/Application Support/<bundle-id>/` on macOS, `%APPDATA%/<bundle-id>/` on Windows, and `~/.config/<bundle-id>/` on Linux. This is the standard location for application-managed data.
2. **`BaseDirectory.Document`**: Maps to the user's Documents folder. Visible and accessible to the user.
3. **`BaseDirectory.Home`** with a dotfile directory: e.g., `~/.scratchbuffer/`. Common in CLI tools but unconventional for GUI apps.
4. **User-selected directory**: Prompt the user to choose a directory. Flexible but adds friction.

Key considerations:

- Tauri v2's security model uses a capability-based permission system with scoped filesystem access. The scope must explicitly allow the chosen directory.
- Buffer files are application-internal data, not user documents intended for direct manipulation.
- The storage location should follow platform conventions.

## Decision

Use `BaseDirectory.AppData` with a `buffers/` subdirectory. The Tauri capability scope is configured to allow `$APPDATA/**`.

## Consequences

### Positive

- Follows platform conventions for application data storage on all supported OSes.
- Aligns with Tauri's security model — `$APPDATA` is a well-defined, scoped path that does not grant broad filesystem access.
- Buffer files are kept separate from user-facing documents, reducing accidental modification or deletion.
- No user interaction required to set up storage.

### Negative

- Users cannot easily browse or manage buffer files outside the application without knowing the platform-specific path.
- If the application identifier changes, the storage path changes and previously saved buffers become inaccessible.

### Notes

- On macOS, the concrete path is `~/Library/Application Support/com.scratchbuffer.app/buffers/`.
- The `ensureBufferDir()` function creates the directory on first use if it does not exist.

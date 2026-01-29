# ADR-0005: Override Cargo linker to /usr/bin/cc for Nix-managed macOS environments

## Status

Accepted

## Context

During the Rust build step (`cargo check`), the linker failed with `library not found for -liconv`. Investigation revealed:

- The development machine uses Nix to manage packages, which places GCC at `/etc/profiles/per-user/<user>/bin/cc`.
- Nix's GCC does not have access to macOS SDK system libraries (e.g., `libiconv`), which are located in the Xcode SDK at `/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/SDKs/MacOSX.sdk/usr/lib/`.
- Tauri's Rust dependencies (specifically `phf_macros` and `markup5ever`) require `libiconv` at link time.
- Setting `CC=/usr/bin/cc` as an environment variable was not sufficient because Rust's linker selection is separate from the C compiler variable.

## Decision

Add a `.cargo/config.toml` file in `src-tauri/` that explicitly sets the linker for `aarch64-apple-darwin` to `/usr/bin/cc` (the Xcode-provided Apple Clang):

```toml
[target.aarch64-apple-darwin]
linker = "/usr/bin/cc"
```

## Consequences

### Positive

- Resolves the `libiconv` link failure without requiring changes to the Nix configuration or global environment.
- The fix is local to the project and does not affect other Rust projects on the same machine.
- Works regardless of which shell session or environment variables are active.

### Negative

- The config is macOS/aarch64-specific. Contributors on other platforms will have this config ignored (not harmful, but not useful either).
- Hardcodes `/usr/bin/cc` as the linker path, which assumes Xcode Command Line Tools are installed at the standard location.
- This is a workaround for a Nix-specific environment issue, not a general solution. Developers not using Nix do not need this config.

### Notes

- This issue only affects the linking phase of proc-macro crates that depend on system libraries. Pure Rust crates compile without issue.
- If the project moves to a CI environment, this config may need to be adjusted or conditionally applied.

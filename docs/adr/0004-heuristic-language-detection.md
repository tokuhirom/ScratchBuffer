# ADR-0004: Use heuristic-based language detection instead of an external library

## Status

Accepted

## Context

The editor needs to detect the language of the buffer content to apply the appropriate CodeMirror syntax highlighting extension. The supported languages are limited to: JSON, YAML, Go, Markdown, and plain text.

Options considered:

1. **External detection library** (e.g., `highlight.js` auto-detection, `linguist`): General-purpose language detection that supports many languages.
2. **Custom heuristic detection**: A set of regex patterns and structural checks tailored to the four target languages.
3. **User-selected language**: A dropdown menu where the user manually selects the language.

Key considerations:

- Only 4 languages need to be detected — the problem space is small.
- Detection should run on every content change (debounced), so it must be fast.
- False positives between the target languages are unlikely due to their distinct syntactic structures.
- A scratch pad should minimize friction — automatic detection is preferable to manual selection.

## Decision

Use a custom heuristic detector implemented in `src/lib/languageDetector.ts` with the following detection order:

1. **JSON**: Content starts with `{` or `[` and passes `JSON.parse`, or has multiple `"key":` patterns.
2. **Go**: Presence of `package`, `func`, `type ... struct`, `import` keywords (2+ matches required).
3. **YAML**: Starts with `---`, or has multiple `key: value` lines.
4. **Markdown**: Has multiple heading, list, blockquote, or code block patterns.
5. **Fallback**: plain text.

Detection is debounced at 300ms via the `useLanguageDetection` hook.

## Consequences

### Positive

- No additional dependency — keeps the bundle size small.
- Fast execution — simple regex tests on the first 10-20 lines of content.
- Easy to understand, modify, and extend for additional languages.
- Detection order is intentional: JSON is checked first (most structurally distinct), Go before YAML (to avoid `key: value` false positives from Go struct literals).

### Negative

- Will not detect languages outside the supported set. Adding new languages requires manual implementation.
- Edge cases exist: e.g., a YAML file that happens to contain Go keywords could be misdetected if the Go check fires first. The 2-match threshold mitigates but does not eliminate this.
- Partial content (e.g., typing the first few characters) may not be detected until enough structural signals are present.

### Notes

- The 300ms debounce on detection prevents excessive re-computation during rapid typing while still feeling responsive.
- The detection runs on the raw content string, not on a parsed AST — this is intentional for performance.

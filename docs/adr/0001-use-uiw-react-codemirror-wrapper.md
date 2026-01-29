# ADR-0001: Use @uiw/react-codemirror as the CodeMirror React wrapper

## Status

Accepted

## Context

We need to integrate CodeMirror 6 into a React application as the core editor component. CodeMirror 6 is a low-level editor framework that does not provide React bindings out of the box. Integrating it directly requires manual management of React lifecycle events — specifically, synchronizing React state with the imperative CodeMirror `EditorView` API, handling component mount/unmount, and properly disposing of editor instances.

Two main approaches were considered:

1. **Direct integration**: Create a custom React wrapper around `@codemirror/view` using `useRef` and `useEffect`, manually managing the `EditorView` lifecycle.
2. **Use `@uiw/react-codemirror`**: A community-maintained React wrapper that handles lifecycle management, provides a declarative API (`value`, `onChange`, `extensions`), and supports dynamic extension swapping.

## Decision

Use `@uiw/react-codemirror` as the CodeMirror React wrapper.

## Consequences

### Positive

- Eliminates boilerplate for editor lifecycle management (mount, unmount, state synchronization).
- Provides a declarative React API that aligns with React conventions (`value`/`onChange` props).
- Dynamic extension swapping (for language mode changes) works via the `extensions` prop without manual `EditorView.dispatch` calls.
- Well-maintained package with active community support.

### Negative

- Adds a third-party dependency with its own release cycle, which may lag behind upstream CodeMirror updates.
- Limits fine-grained control over the `EditorView` configuration compared to a custom wrapper.
- If the library is abandoned, migration to a custom wrapper or alternative would be required.

### Neutral

- The ref-based escape hatch (`ReactCodeMirrorRef`) is available for cases where direct `EditorView` access is needed (e.g., programmatic focus).

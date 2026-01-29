import { useMemo, useRef, useEffect } from "react";
import CodeMirror, { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { yaml } from "@codemirror/lang-yaml";
import { markdown } from "@codemirror/lang-markdown";
import { go } from "@codemirror/lang-go";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { sql } from "@codemirror/lang-sql";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { xml } from "@codemirror/lang-xml";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { DetectedLanguage } from "../types";

interface EditorProps {
  content: string;
  language: DetectedLanguage;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}

export function Editor({ content, language, onChange, autoFocus }: EditorProps) {
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  const extensions = useMemo(() => {
    switch (language) {
      case "json":
        return [json()];
      case "yaml":
        return [yaml()];
      case "markdown":
        return [markdown()];
      case "go":
        return [go()];
      case "javascript":
        return [javascript()];
      case "typescript":
        return [javascript({ typescript: true })];
      case "python":
        return [python()];
      case "rust":
        return [rust()];
      case "sql":
        return [sql()];
      case "html":
        return [html()];
      case "css":
        return [css()];
      case "xml":
        return [xml()];
      default:
        return [];
    }
  }, [language]);

  useEffect(() => {
    if (autoFocus && editorRef.current?.view) {
      editorRef.current.view.focus();
    }
  }, [autoFocus]);

  return (
    <CodeMirror
      ref={editorRef}
      value={content}
      theme={vscodeDark}
      extensions={extensions}
      onChange={onChange}
      height="100%"
      autoFocus={autoFocus}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        indentOnInput: true,
        bracketMatching: true,
        closeBrackets: true,
        highlightActiveLine: true,
      }}
      className="editor"
    />
  );
}

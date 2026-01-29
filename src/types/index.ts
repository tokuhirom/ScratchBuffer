export type DetectedLanguage =
  | "json"
  | "yaml"
  | "markdown"
  | "go"
  | "plain"
  | "javascript"
  | "typescript"
  | "python"
  | "rust"
  | "sql"
  | "html"
  | "css"
  | "xml";

export interface BufferMeta {
  filename: string;
  preview: string;
  createdAt: string;
}

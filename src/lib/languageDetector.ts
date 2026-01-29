import { DetectedLanguage } from "../types";

export function detectLanguage(content: string): DetectedLanguage {
  const trimmed = content.trim();
  if (!trimmed) return "plain";

  if (isJson(trimmed)) return "json";
  if (isHtml(trimmed)) return "html";
  if (isXml(trimmed)) return "xml";
  if (isRust(trimmed)) return "rust";
  if (isGo(trimmed)) return "go";
  if (isTypeScript(trimmed)) return "typescript";
  if (isPython(trimmed)) return "python";
  if (isSql(trimmed)) return "sql";
  if (isCss(trimmed)) return "css";
  if (isJavaScript(trimmed)) return "javascript";
  if (isYaml(trimmed)) return "yaml";
  if (isMarkdown(trimmed)) return "markdown";

  return "plain";
}

function isJson(content: string): boolean {
  if (/^[\[{]/.test(content)) {
    try {
      JSON.parse(content);
      return true;
    } catch {
      // partial JSON
    }
  }
  const jsonKeyValuePattern = /^\s*"[^"]+"\s*:/m;
  const lines = content.split("\n").slice(0, 10);
  const matchCount = lines.filter((l) => jsonKeyValuePattern.test(l)).length;
  return matchCount >= 2;
}

function isYaml(content: string): boolean {
  const lines = content.split("\n");
  if (lines[0]?.trim() === "---") return true;

  const yamlKeyValue = /^[a-zA-Z_][a-zA-Z0-9_]*:\s+\S/;
  const matchCount = lines
    .slice(0, 15)
    .filter((l) => yamlKeyValue.test(l)).length;
  return matchCount >= 2;
}

function isGo(content: string): boolean {
  const goPatterns = [
    /^package\s+\w+/m,
    /^func\s+/m,
    /^type\s+\w+\s+struct/m,
    /^import\s+[("]/m,
    /^\s*fmt\.\w+/m,
  ];
  const matchCount = goPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 2;
}

function isMarkdown(content: string): boolean {
  const lines = content.split("\n");

  // Strong signals — 1 match is enough
  const strongPatterns = [
    /^#{1,6}\s/,      // heading
    /^```/,            // code block
    /\[.+\]\(.+\)/,   // link
  ];
  for (const line of lines.slice(0, 30)) {
    for (const p of strongPatterns) {
      if (p.test(line)) return true;
    }
  }

  // Weak signals — need 2+ matches
  const weakPatterns = [
    /^[-*+]\s/,        // unordered list
    /^\d+\.\s/,        // ordered list
    /^>\s/,            // blockquote
    /\*\*.+\*\*/,      // bold
    /__.+__/,          // bold (underscore)
    /`.+`/,            // inline code
  ];

  let score = 0;
  for (const line of lines.slice(0, 30)) {
    for (const p of weakPatterns) {
      if (p.test(line)) {
        score++;
        break;
      }
    }
  }
  return score >= 2;
}

function isTypeScript(content: string): boolean {
  const tsPatterns = [
    /:\s*(string|number|boolean|void|any|never|unknown)\b/,
    /^(export\s+)?(interface|type|enum)\s+\w+/m,
    /<[A-Z]\w*>/,
    /\bas\s+\w+/,
    /^import\s+.*\s+from\s+['"].*['"]/m,
  ];
  const matchCount = tsPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 2;
}

function isJavaScript(content: string): boolean {
  const jsPatterns = [
    /^(const|let|var)\s+\w+\s*=/m,
    /^(export\s+)?(function|class)\s+\w+/m,
    /^import\s+.*\s+from\s+['"].*['"]/m,
    /=>\s*[{(]/,
    /\bconsole\.\w+/,
    /\bdocument\.\w+/,
    /\bwindow\.\w+/,
    /\brequire\s*\(/,
    /\bmodule\.exports\b/,
  ];
  const matchCount = jsPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 2;
}

function isPython(content: string): boolean {
  const pyPatterns = [
    /^def\s+\w+\s*\(/m,
    /^class\s+\w+[\s:(]/m,
    /^import\s+\w+/m,
    /^from\s+\w+\s+import/m,
    /^\s*if\s+__name__\s*==\s*['"]__main__['"]/m,
    /^\s*print\s*\(/m,
    /^\s*self\.\w+/m,
    /^\s*elif\s+/m,
  ];
  const matchCount = pyPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 2;
}

function isRust(content: string): boolean {
  const rustPatterns = [
    /^(pub\s+)?fn\s+\w+/m,
    /^(pub\s+)?struct\s+\w+/m,
    /^(pub\s+)?enum\s+\w+/m,
    /^use\s+\w+(::\w+)*/m,
    /^(pub\s+)?mod\s+\w+/m,
    /\blet\s+mut\s+/,
    /\bimpl\s+\w+/,
    /\b(Vec|Option|Result|String|Box)<\w+>/,
    /->.*\{/,
    /println!\(/,
  ];
  const matchCount = rustPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 2;
}

function isSql(content: string): boolean {
  const sqlPatterns = [
    /\bSELECT\b/i,
    /\bFROM\b/i,
    /\bWHERE\b/i,
    /\bINSERT\s+INTO\b/i,
    /\bCREATE\s+TABLE\b/i,
    /\bALTER\s+TABLE\b/i,
    /\bDROP\s+TABLE\b/i,
    /\bJOIN\b/i,
    /\bGROUP\s+BY\b/i,
    /\bORDER\s+BY\b/i,
  ];
  const matchCount = sqlPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 3;
}

function isHtml(content: string): boolean {
  if (/^\s*<!DOCTYPE\s+html/i.test(content)) return true;
  if (/^\s*<html[\s>]/i.test(content)) return true;

  const htmlTags = /<\/?(?:div|span|head|body|p|a|h[1-6]|ul|ol|li|table|form|input|button|script|style|link|meta)\b/i;
  const lines = content.split("\n").slice(0, 20);
  const matchCount = lines.filter((l) => htmlTags.test(l)).length;
  return matchCount >= 2;
}

function isCss(content: string): boolean {
  const cssPatterns = [
    /^\s*[.#@]\w[\w-]*\s*\{/m,
    /\b(margin|padding|display|color|background|font-size|border|width|height)\s*:/,
    /^\s*@(media|import|keyframes|font-face)\b/m,
    /^\s*\w[\w-]*\s*\{/m,
  ];
  const matchCount = cssPatterns.filter((p) => p.test(content)).length;
  return matchCount >= 2;
}

function isXml(content: string): boolean {
  if (/^\s*<\?xml\b/.test(content)) return true;

  const xmlPattern = /<\w[\w-]*(\s+\w[\w-]*="[^"]*")*\s*\/?>/;
  const closingTag = /<\/\w[\w-]*>/;
  return xmlPattern.test(content) && closingTag.test(content);
}

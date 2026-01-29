import { useEffect, useRef } from "react";
import { saveBuffer } from "../lib/fileSystem";

export function useAutoSave(
  filename: string | null,
  content: string,
  enabled: boolean,
) {
  const lastSavedRef = useRef<string>("");
  const filenameRef = useRef(filename);
  const contentRef = useRef(content);

  filenameRef.current = filename;
  contentRef.current = content;

  useEffect(() => {
    if (!enabled || !filenameRef.current) return;

    const timer = setTimeout(async () => {
      const currentContent = contentRef.current;
      const currentFilename = filenameRef.current;
      if (!currentFilename) return;
      if (currentContent === lastSavedRef.current) return;

      try {
        await saveBuffer(currentFilename, currentContent);
        lastSavedRef.current = currentContent;
      } catch (err) {
        console.error("Auto-save failed:", err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [filename, content, enabled]);
}

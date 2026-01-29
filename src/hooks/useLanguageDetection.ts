import { useEffect, useRef, useState } from "react";
import { DetectedLanguage } from "../types";
import { detectLanguage } from "../lib/languageDetector";

export function useLanguageDetection(content: string): DetectedLanguage {
  const [language, setLanguage] = useState<DetectedLanguage>("plain");
  const contentRef = useRef(content);
  contentRef.current = content;

  // Detect once on first non-empty input
  const hasDetectedOnce = useRef(false);
  useEffect(() => {
    if (!hasDetectedOnce.current && content.trim()) {
      hasDetectedOnce.current = true;
      setLanguage(detectLanguage(content));
    }
  }, [content]);

  // Re-detect every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const detected = detectLanguage(contentRef.current);
      setLanguage(detected);
    }, 10_000);
    return () => clearInterval(interval);
  }, []);

  return language;
}

import { useState, useCallback, useEffect } from "react";
import { Editor } from "./components/Editor";
import { Toolbar } from "./components/Toolbar";
import { BufferList } from "./components/BufferList";
import { useLanguageDetection } from "./hooks/useLanguageDetection";
import { useAutoSave } from "./hooks/useAutoSave";
import { generateFilename, loadBuffer } from "./lib/fileSystem";
import "./App.css";

function App() {
  const [content, setContent] = useState("");
  const [filename, setFilename] = useState<string | null>(generateFilename());
  const [showingHistory, setShowingHistory] = useState(false);
  const language = useLanguageDetection(content);

  useAutoSave(filename, content, true);

  const handleNewBuffer = useCallback(() => {
    setContent("");
    setFilename(generateFilename());
    setShowingHistory(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === "n") {
        e.preventDefault();
        handleNewBuffer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNewBuffer]);

  const handleToggleHistory = useCallback(() => {
    setShowingHistory((prev) => !prev);
  }, []);

  const handleSelectBuffer = useCallback(async (selectedFilename: string) => {
    try {
      const loaded = await loadBuffer(selectedFilename);
      setContent(loaded);
      setFilename(selectedFilename);
      setShowingHistory(false);
    } catch (err) {
      console.error("Failed to load buffer:", err);
    }
  }, []);

  const handleContentChange = useCallback((value: string) => {
    setContent(value);
  }, []);

  return (
    <div className="app">
      <Toolbar
        language={language}
        onNewBuffer={handleNewBuffer}
        onToggleHistory={handleToggleHistory}
        showingHistory={showingHistory}
      />
      <div className="main-content">
        {showingHistory ? (
          <BufferList onSelect={handleSelectBuffer} />
        ) : (
          <Editor
            content={content}
            language={language}
            onChange={handleContentChange}
            autoFocus
          />
        )}
      </div>
    </div>
  );
}

export default App;

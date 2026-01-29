import { DetectedLanguage } from "../types";

interface ToolbarProps {
  language: DetectedLanguage;
  onNewBuffer: () => void;
  onToggleHistory: () => void;
  showingHistory: boolean;
}

export function Toolbar({
  language,
  onNewBuffer,
  onToggleHistory,
  showingHistory,
}: ToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <button className="toolbar-btn" onClick={onNewBuffer}>
          New Buffer
        </button>
        <button className="toolbar-btn" onClick={onToggleHistory}>
          {showingHistory ? "Editor" : "History"}
        </button>
      </div>
      <div className="toolbar-right">
        <span className="language-badge">{language}</span>
      </div>
    </div>
  );
}

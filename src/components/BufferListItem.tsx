import { BufferMeta } from "../types";

interface BufferListItemProps {
  buffer: BufferMeta;
  onClick: () => void;
}

export function BufferListItem({ buffer, onClick }: BufferListItemProps) {
  return (
    <div className="buffer-list-item" onClick={onClick}>
      <div className="buffer-date">{buffer.createdAt}</div>
      <pre className="buffer-preview">{buffer.preview || "(empty)"}</pre>
    </div>
  );
}

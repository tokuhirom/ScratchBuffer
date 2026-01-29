import { useEffect, useState } from "react";
import { BufferMeta } from "../types";
import { listBuffers } from "../lib/fileSystem";
import { BufferListItem } from "./BufferListItem";

interface BufferListProps {
  onSelect: (filename: string) => void;
}

export function BufferList({ onSelect }: BufferListProps) {
  const [buffers, setBuffers] = useState<BufferMeta[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listBuffers()
      .then(setBuffers)
      .catch((err) => setError(String(err)));
  }, []);

  if (error) {
    return <div className="buffer-list-error">Failed to load buffers: {error}</div>;
  }

  if (buffers.length === 0) {
    return <div className="buffer-list-empty">No saved buffers yet.</div>;
  }

  return (
    <div className="buffer-list">
      {buffers.map((buf) => (
        <BufferListItem
          key={buf.filename}
          buffer={buf}
          onClick={() => onSelect(buf.filename)}
        />
      ))}
    </div>
  );
}

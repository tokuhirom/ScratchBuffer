import {
  mkdir,
  readDir,
  readTextFile,
  writeTextFile,
  exists,
  BaseDirectory,
} from "@tauri-apps/plugin-fs";
import { BufferMeta } from "../types";

const BUFFER_DIR = "buffers";

export async function ensureBufferDir(): Promise<void> {
  const dirExists = await exists(BUFFER_DIR, {
    baseDir: BaseDirectory.AppData,
  });
  if (!dirExists) {
    await mkdir(BUFFER_DIR, {
      baseDir: BaseDirectory.AppData,
      recursive: true,
    });
  }
}

export function generateFilename(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.txt`;
}

export async function saveBuffer(
  filename: string,
  content: string,
): Promise<void> {
  await ensureBufferDir();
  await writeTextFile(`${BUFFER_DIR}/${filename}`, content, {
    baseDir: BaseDirectory.AppData,
  });
}

export async function loadBuffer(filename: string): Promise<string> {
  return readTextFile(`${BUFFER_DIR}/${filename}`, {
    baseDir: BaseDirectory.AppData,
  });
}

export async function listBuffers(): Promise<BufferMeta[]> {
  await ensureBufferDir();
  const entries = await readDir(BUFFER_DIR, {
    baseDir: BaseDirectory.AppData,
  });

  const buffers: BufferMeta[] = [];
  for (const entry of entries) {
    if (!entry.name || entry.isDirectory) continue;
    const filename = entry.name;
    try {
      const content = await readTextFile(`${BUFFER_DIR}/${filename}`, {
        baseDir: BaseDirectory.AppData,
      });
      const lines = content.split("\n");
      const preview = lines.slice(0, 3).join("\n");
      const createdAt = parseFilenameDate(filename);
      buffers.push({ filename, preview, createdAt });
    } catch {
      // skip unreadable files
    }
  }

  // Sort by date descending (newest first)
  buffers.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return buffers;
}

function parseFilenameDate(filename: string): string {
  // filename: 2025-01-29T143052.txt -> 2025-01-29 14:30:52
  const match = filename.match(
    /^(\d{4}-\d{2}-\d{2})T(\d{2})(\d{2})(\d{2})\.txt$/,
  );
  if (match) {
    return `${match[1]} ${match[2]}:${match[3]}:${match[4]}`;
  }
  return filename;
}

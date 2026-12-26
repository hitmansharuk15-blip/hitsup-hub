import fs from "fs";
import path from "path";

type CacheEntry = { mtimeMs: number; data: unknown };
const g = globalThis as unknown as { __hitsupJsonCache?: Map<string, CacheEntry> };
const cache = (g.__hitsupJsonCache ??= new Map<string, CacheEntry>());

export function readJsonCached<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const stat = fs.statSync(filePath);
    const hit = cache.get(filePath);
    if (hit && hit.mtimeMs === stat.mtimeMs) return hit.data as T;
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as T;
    cache.set(filePath, { mtimeMs: stat.mtimeMs, data: parsed });
    return parsed;
  } catch {
    return fallback;
  }
}

export function writeJsonCached(filePath: string, data: unknown) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
  try {
    const stat = fs.statSync(filePath);
    cache.set(filePath, { mtimeMs: stat.mtimeMs, data });
  } catch {
    cache.delete(filePath);
  }
}

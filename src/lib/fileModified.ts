import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const gitModifiedCache = new Map<string, Date | null>();

function toValidDate(value?: string | Date | null) {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

export function getGitLastModified(filePath: string) {
  const absolutePath = path.resolve(filePath);

  if (gitModifiedCache.has(absolutePath)) {
    return gitModifiedCache.get(absolutePath) ?? null;
  }

  try {
    const relativePath = path.relative(process.cwd(), absolutePath);
    const output = execFileSync(
      'git',
      ['log', '-1', '--format=%cI', '--', relativePath],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }
    ).trim();
    const modifiedAt = toValidDate(output);

    gitModifiedCache.set(absolutePath, modifiedAt);
    return modifiedAt;
  } catch {
    gitModifiedCache.set(absolutePath, null);
    return null;
  }
}

export function getFileLastModified(
  filePath: string,
  fallback?: string | Date | null
) {
  const candidates: Date[] = [];
  const gitModified = getGitLastModified(filePath);
  const fallbackDate = toValidDate(fallback);

  if (gitModified) {
    candidates.push(gitModified);
  }

  try {
    candidates.push(fs.statSync(filePath).mtime);
  } catch {
    // Missing files are handled by the caller's fallback date.
  }

  if (fallbackDate) {
    candidates.push(fallbackDate);
  }

  if (candidates.length === 0) {
    return new Date(0);
  }

  return new Date(Math.max(...candidates.map((date) => date.getTime())));
}

export function getNewestLastModified(
  filePaths: string[],
  fallback?: string | Date | null
) {
  const candidates = filePaths.map((filePath) =>
    getFileLastModified(filePath, fallback)
  );
  const fallbackDate = toValidDate(fallback);

  if (fallbackDate) {
    candidates.push(fallbackDate);
  }

  if (candidates.length === 0) {
    return new Date(0);
  }

  return new Date(Math.max(...candidates.map((date) => date.getTime())));
}

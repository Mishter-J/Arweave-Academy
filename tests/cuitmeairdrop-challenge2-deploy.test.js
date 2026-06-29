import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// ---------------------------------------------------------------------------
// Tests for the getAllFiles utility from
// submissions/cuitmeairdrop/challenge2/deploy-website.mjs
//
// The function recursively collects all file paths under a directory.
// ---------------------------------------------------------------------------

// Reproduced verbatim from deploy-website.mjs
function getAllFiles(dir, allFiles = []) {
  fs.readdirSync(dir).forEach((file) => {
    const filePath = path.join(dir, file);
    if (!fs.statSync(filePath).isDirectory()) return allFiles.push(filePath);
    allFiles = getAllFiles(filePath, allFiles);
  });
  return allFiles;
}

describe('getAllFiles (deploy-website utility)', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'getAllFiles-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns an empty array for an empty directory', () => {
    expect(getAllFiles(tmpDir)).toEqual([]);
  });

  it('lists files in a flat directory', () => {
    fs.writeFileSync(path.join(tmpDir, 'a.txt'), 'a');
    fs.writeFileSync(path.join(tmpDir, 'b.txt'), 'b');
    const result = getAllFiles(tmpDir);
    expect(result).toHaveLength(2);
    expect(result.map((f) => path.basename(f)).sort()).toEqual(['a.txt', 'b.txt']);
  });

  it('recursively finds files in nested directories', () => {
    const sub = path.join(tmpDir, 'sub');
    fs.mkdirSync(sub);
    fs.writeFileSync(path.join(tmpDir, 'root.txt'), 'r');
    fs.writeFileSync(path.join(sub, 'nested.txt'), 'n');

    const result = getAllFiles(tmpDir);
    expect(result).toHaveLength(2);
    const names = result.map((f) => path.basename(f)).sort();
    expect(names).toEqual(['nested.txt', 'root.txt']);
  });

  it('handles deeply nested structures', () => {
    let current = tmpDir;
    for (let i = 0; i < 5; i++) {
      current = path.join(current, `level${i}`);
      fs.mkdirSync(current);
    }
    fs.writeFileSync(path.join(current, 'deep.txt'), 'deep');
    const result = getAllFiles(tmpDir);
    expect(result).toHaveLength(1);
    expect(path.basename(result[0])).toBe('deep.txt');
  });

  it('does not include directories in the output', () => {
    fs.mkdirSync(path.join(tmpDir, 'emptyDir'));
    fs.writeFileSync(path.join(tmpDir, 'file.txt'), 'f');
    const result = getAllFiles(tmpDir);
    expect(result).toHaveLength(1);
    expect(path.basename(result[0])).toBe('file.txt');
  });

  it('returns full paths', () => {
    fs.writeFileSync(path.join(tmpDir, 'file.txt'), 'f');
    const result = getAllFiles(tmpDir);
    expect(path.isAbsolute(result[0])).toBe(true);
    expect(result[0]).toBe(path.join(tmpDir, 'file.txt'));
  });
});

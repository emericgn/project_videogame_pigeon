import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const tempDirs: string[] = [];
const scriptPath = join(
  process.cwd(),
  'scripts',
  'check-performance-budgets.mjs',
);

describe('performance budget checker', () => {
  afterEach(() => {
    for (const tempDir of tempDirs.splice(0)) {
      rmSync(tempDir, { force: true, recursive: true });
    }
  });

  it('passes a small production output directory', () => {
    const distDir = createDistFixture({
      cssBytes: 512,
      jsBytes: 32 * 1024,
      sourceMapBytes: 16 * 1024,
    });

    const result = runBudgetCheck(distDir);

    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout).toContain('PASS runtime payload');
    expect(result.stdout).toContain('PASS runtime assets');
    expect(result.stdout).toContain('PASS estimated initial load');
  });

  it('fails when runtime output exceeds size budgets', () => {
    const distDir = createDistFixture({
      cssBytes: 512,
      jsBytes: 2.25 * 1024 * 1024,
      sourceMapBytes: 16 * 1024,
    });

    const result = runBudgetCheck(distDir);

    expect(result.status).toBe(1);
    expect(result.stdout).toContain('FAIL runtime payload');
    expect(result.stdout).toContain('FAIL runtime assets');
    expect(result.stdout).toContain('FAIL largest runtime file');
  });

  it('reports a missing production output directory as a setup error', () => {
    const result = runBudgetCheck(join(tmpdir(), 'missing-pigeon-dist'));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Production output directory not found');
  });
});

function createDistFixture({
  cssBytes,
  jsBytes,
  sourceMapBytes,
}: {
  cssBytes: number;
  jsBytes: number;
  sourceMapBytes: number;
}): string {
  const distDir = mkdtempSync(join(tmpdir(), 'pigeon-budget-'));
  const assetsDir = join(distDir, 'assets');
  tempDirs.push(distDir);

  mkdirSync(assetsDir);
  writeFileSync(
    join(distDir, 'index.html'),
    '<!doctype html><div id="game"></div><script src="/assets/index.js"></script>',
  );
  writeFileSync(join(assetsDir, 'index.css'), 'a'.repeat(cssBytes));
  writeFileSync(join(assetsDir, 'index.js'), 'a'.repeat(jsBytes));
  writeFileSync(join(assetsDir, 'index.js.map'), 'a'.repeat(sourceMapBytes));

  return distDir;
}

function runBudgetCheck(distDir: string): {
  status: number | null;
  stderr: string;
  stdout: string;
} {
  const result = spawnSync(
    process.execPath,
    [scriptPath, '--dist', distDir],
    {
      encoding: 'utf8',
    },
  );

  return {
    status: result.status,
    stderr: result.stderr,
    stdout: result.stdout,
  };
}

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

describe('game config', () => {
  it('uses a crisp pixel-art renderer configuration', () => {
    const source = readFileSync(
      fileURLToPath(new URL('../../src/runtime/gameConfig.ts', import.meta.url)),
      'utf8',
    );

    expect(source).toContain('pixelArt: true');
  });
});

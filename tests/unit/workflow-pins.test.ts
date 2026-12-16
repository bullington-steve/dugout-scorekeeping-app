/*
 * Build tools are pinned (Dec 15, hardening): every action a workflow uses names a full
 * 40-character commit, and every container image names its @sha256 digest, so a moved
 * tag can't change what builds and publishes the app. The frame guard is the first
 * import of each page, so nothing starts before it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../..', import.meta.url).pathname;
const dir = `${root}.github/workflows`;

/** Every `uses:` or `image:` line in a workflow that isn't pinned. */
export function unpinned(yaml: string): string[] {
  const bad: string[] = [];
  for (const line of yaml.split('\n')) {
    const code = line.replace(/\s#.*$/, '');
    const uses = code.match(/^\s*(?:-\s*)?uses:\s*(\S+)/);
    if (uses && !uses[1]!.startsWith('./') && !/@[0-9a-f]{40}$/.test(uses[1]!)) bad.push(line.trim());
    const image = code.match(/^\s*(?:-\s*)?image:\s*(\S+)/);
    if (image && !/@sha256:[0-9a-f]{64}$/.test(image[1]!)) bad.push(line.trim());
    const container = code.match(/^\s*(?:-\s*)?container:\s*(\S+)/);
    if (container && !/@sha256:[0-9a-f]{64}$/.test(container[1]!)) bad.push(line.trim());
  }
  return bad;
}

describe('workflows pin every tool', () => {
  const files = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f));
  it('has workflows to check', () => expect(files.length).toBeGreaterThan(0));
  for (const f of files) {
    it(`${f}: every uses: names a commit and every image a digest`, () => {
      expect(unpinned(readFileSync(`${dir}/${f}`, 'utf8'))).toEqual([]);
    });
  }

  it('bites: tags, short commits, and tag-only images are caught', () => {
    expect(unpinned('      - uses: actions/checkout@v7')).toHaveLength(1);
    expect(unpinned('        uses: actions/deploy-pages@v5 # v5.0.1')).toHaveLength(1);
    expect(unpinned('      - uses: actions/checkout@3d3c42e')).toHaveLength(1);
    expect(unpinned('      image: mcr.microsoft.com/playwright:v1.63.0-noble')).toHaveLength(1);
    expect(unpinned('    container: mcr.microsoft.com/playwright:v1.63.0-noble')).toHaveLength(1);
    expect(unpinned('      image: mcr.microsoft.com/playwright:v1.63.0-noble@sha256:abc')).toHaveLength(1);
  });

  it('passes pinned lines and the comment after them', () => {
    expect(unpinned('      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1')).toEqual([]);
    expect(unpinned(`      image: mcr.microsoft.com/playwright:v1.63.0-noble@sha256:${'e'.repeat(64)}`)).toEqual([]);
    expect(unpinned('    container:\n      image: x@sha256:' + 'a'.repeat(64))).toEqual([]);
  });
});

describe('the frame guard comes first', () => {
  const firstImport = (src: string) => src.match(/^import\s+[^;]*?['"]([^'"]+)['"]/m)?.[1];
  for (const entry of ['src/main.ts', 'src/sounds-page.ts']) {
    it(`${entry} imports ./frame-guard.ts before anything else`, () => {
      expect(firstImport(readFileSync(`${root}${entry}`, 'utf8'))).toBe('./frame-guard.ts');
    });
  }
  it('bites', () => {
    expect(firstImport("import './styles/tokens.css';\nimport './frame-guard.ts';")).not.toBe('./frame-guard.ts');
  });
});

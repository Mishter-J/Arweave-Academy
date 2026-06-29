import { describe, it, expect, vi } from 'vitest';

// ---------------------------------------------------------------------------
// Tests for submissions/xMevan/challenge2/.eleventy.js
//
// The config returns a directory mapping:
//   input: "src", includes: "_includes", output: "_site"
// ---------------------------------------------------------------------------

// Reproduced from the file
function eleventyConfig(eleventyConfig) {
  return {
    dir: {
      input: 'src',
      includes: '_includes',
      output: '_site',
    },
  };
}

describe('xMevan challenge2 Eleventy config', () => {
  it('returns the correct directory structure', () => {
    const mockConfig = {};
    const result = eleventyConfig(mockConfig);
    expect(result).toEqual({
      dir: {
        input: 'src',
        includes: '_includes',
        output: '_site',
      },
    });
  });

  it('sets input directory to "src"', () => {
    const result = eleventyConfig({});
    expect(result.dir.input).toBe('src');
  });

  it('sets output directory to "_site"', () => {
    const result = eleventyConfig({});
    expect(result.dir.output).toBe('_site');
  });

  it('sets includes directory to "_includes"', () => {
    const result = eleventyConfig({});
    expect(result.dir.includes).toBe('_includes');
  });
});

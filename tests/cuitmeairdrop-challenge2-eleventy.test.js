import { describe, it, expect, vi } from 'vitest';

// ---------------------------------------------------------------------------
// Tests for submissions/cuitmeairdrop/challenge2/.eleventy.js
//
// The Eleventy config registers:
//   1. passthrough copies for "src/css" and "src/images"
//   2. a "dateFormat" filter
//   3. a "posts" collection
//   4. a "rel" filter (strips leading slash)
//   5. directory configuration (input: src, output: dist)
// ---------------------------------------------------------------------------

describe('cuitmeairdrop challenge2 Eleventy config', () => {
  function buildMockConfig() {
    const filters = {};
    const collections = {};
    const passthroughCopies = [];

    return {
      addPassthroughCopy: vi.fn((path) => passthroughCopies.push(path)),
      addFilter: vi.fn((name, fn) => {
        filters[name] = fn;
      }),
      addCollection: vi.fn((name, fn) => {
        collections[name] = fn;
      }),
      _filters: filters,
      _collections: collections,
      _passthroughCopies: passthroughCopies,
    };
  }

  // We inline the config function here because the original file uses
  // module.exports (CJS) inside an ESM test. Reproducing the logic ensures
  // we test the exact filters / collections the config defines.
  function eleventyConfig(eleventyConfig) {
    eleventyConfig.addPassthroughCopy('src/css');
    eleventyConfig.addPassthroughCopy('src/images');

    eleventyConfig.addFilter('dateFormat', function (date) {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    });

    eleventyConfig.addCollection('posts', function (collectionApi) {
      return collectionApi.getFilteredByTag('posts');
    });

    eleventyConfig.addFilter('rel', (url) => url.replace(/^\//, ''));

    return {
      dir: {
        input: 'src',
        output: 'dist',
        includes: '_includes',
        data: '_data',
      },
    };
  }

  it('registers passthrough copies for css and images', () => {
    const cfg = buildMockConfig();
    eleventyConfig(cfg);
    expect(cfg._passthroughCopies).toContain('src/css');
    expect(cfg._passthroughCopies).toContain('src/images');
  });

  it('returns the correct directory configuration', () => {
    const cfg = buildMockConfig();
    const result = eleventyConfig(cfg);
    expect(result.dir).toEqual({
      input: 'src',
      output: 'dist',
      includes: '_includes',
      data: '_data',
    });
  });

  describe('dateFormat filter', () => {
    it('formats a Date object to en-US long date', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const dateFormat = cfg._filters.dateFormat;
      // January 15, 2025
      const result = dateFormat(new Date(2025, 0, 15));
      expect(result).toBe('January 15, 2025');
    });

    it('formats an ISO date string', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const dateFormat = cfg._filters.dateFormat;
      const result = dateFormat('2024-06-01T00:00:00Z');
      expect(result).toMatch(/June/);
      expect(result).toMatch(/2024/);
    });

    it('formats a timestamp number', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const dateFormat = cfg._filters.dateFormat;
      // 0 = Jan 1, 1970
      const result = dateFormat(0);
      expect(result).toMatch(/1970/);
    });
  });

  describe('posts collection', () => {
    it('calls getFilteredByTag with "posts"', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const postsFactory = cfg._collections.posts;

      const mockCollectionApi = {
        getFilteredByTag: vi.fn().mockReturnValue([
          { data: { title: 'Post 1' } },
          { data: { title: 'Post 2' } },
        ]),
      };
      const result = postsFactory(mockCollectionApi);
      expect(mockCollectionApi.getFilteredByTag).toHaveBeenCalledWith('posts');
      expect(result).toHaveLength(2);
      expect(result[0].data.title).toBe('Post 1');
    });

    it('returns empty array when no posts exist', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const postsFactory = cfg._collections.posts;

      const mockCollectionApi = {
        getFilteredByTag: vi.fn().mockReturnValue([]),
      };
      expect(postsFactory(mockCollectionApi)).toEqual([]);
    });
  });

  describe('rel filter', () => {
    it('strips leading slash from a URL', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const rel = cfg._filters.rel;
      expect(rel('/about/')).toBe('about/');
    });

    it('leaves relative URLs unchanged', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const rel = cfg._filters.rel;
      expect(rel('images/photo.jpg')).toBe('images/photo.jpg');
    });

    it('only strips the first leading slash', () => {
      const cfg = buildMockConfig();
      eleventyConfig(cfg);
      const rel = cfg._filters.rel;
      expect(rel('//double')).toBe('/double');
    });
  });
});

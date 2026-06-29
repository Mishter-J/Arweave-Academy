/**
 * Shared Eleventy (11ty) configuration for Arweave Academy challenge 2
 * submissions.
 *
 * Provides the common directory layout, a dateFormat filter, and passthrough
 * copy rules that every SSG submission uses.
 *
 * Usage – in your submission's .eleventy.js:
 *
 *   const baseConfig = require("../../../shared/challenge2/eleventy.config.js");
 *
 *   module.exports = function (eleventyConfig) {
 *     const base = baseConfig(eleventyConfig);
 *
 *     // Add submission-specific overrides here, e.g.:
 *     // eleventyConfig.addPassthroughCopy("src/images");
 *
 *     return base;
 *   };
 */

module.exports = function (eleventyConfig) {
  // --- Passthrough copies (common assets) ---
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/styles.css");
  eleventyConfig.addPassthroughCopy("src/images");

  // --- Filters ---
  eleventyConfig.addFilter("dateFormat", function (date) {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  });

  eleventyConfig.addFilter("rel", function (url) {
    return url.replace(/^\//, "");
  });

  // --- Directory layout ---
  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
  };
};

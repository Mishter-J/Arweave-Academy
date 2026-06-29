const baseConfig = require("../../../shared/challenge2/eleventy.config.js");

module.exports = function (eleventyConfig) {
  const base = baseConfig(eleventyConfig);

  eleventyConfig.addPassthroughCopy("src/images");

  eleventyConfig.addCollection("posts", function (collectionApi) {
    return collectionApi.getFilteredByTag("posts");
  });

  return {
    dir: {
      input: "src",
      output: "dist",
      includes: "_includes",
      data: "_data",
    },
  };
};

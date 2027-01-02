const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");

module.exports = function(eleventyConfig) {
  // Pass through static assets and the static/ tree (slides, service worker)
  eleventyConfig.addPassthroughCopy("src/assets/");
  eleventyConfig.addPassthroughCopy({
    "static/slides": "slides",
    "static/service-worker.js": "service-worker.js"
  });
  
  // Create a collection for blog posts
  eleventyConfig.addCollection("blogPosts", function(collectionApi) {
    return collectionApi.getFilteredByTag("blog").reverse();
  });

  // Create a collection for stories
  eleventyConfig.addCollection("stories", function(collectionApi) {
    return collectionApi.getFilteredByTag("stories").reverse();
  });

  // Case studies, ordered by the `order` frontmatter field
  eleventyConfig.addCollection("caseStudies", function(collectionApi) {
    return collectionApi
      .getFilteredByTag("caseStudy")
      .sort((a, b) => (a.data.order || 0) - (b.data.order || 0));
  });
  
  // Add a date filter
  eleventyConfig.addFilter("date", function(value) {
    // If value is a string, convert it to a Date object
    if (typeof value === 'string') {
      value = new Date(value);
    }
    return value.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  });
  
  // Add a filter to remove "blog" tag
  eleventyConfig.addFilter("removeBlogTag", function(tags) {
    return tags.filter(tag => tag !== "blog");
  });

  // RFC 3339 date filter for RSS feed
  eleventyConfig.addFilter("dateToRfc3339", function(value) {
    if (typeof value === 'string') {
      value = new Date(value);
    }
    return value.toISOString();
  });

  // Configure markdown-it with anchor links on headings
  const md = markdownIt({ html: true, linkify: true, typographer: true })
    .use(markdownItAnchor, {
      permalink: false,
      level: [2, 3]
    });
  eleventyConfig.setLibrary("md", md);

  // Render a markdown string (used for the case study blocks)
  eleventyConfig.addFilter("markdownify", function(value) {
    return md.render(value || "");
  });
  
  // Configure input and output directories
  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      layouts: "_includes/layouts",
      data: "_data"
    },
    templateFormats: ["html", "md", "njk", "jpg", "css", "js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};

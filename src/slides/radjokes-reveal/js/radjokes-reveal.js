/* ==========================================================================
   radjokes-reveal.js
   --------------------------------------------------------------------------
   Two helpers shared by every deck built with the radjokes-reveal kit.

   1. BRAND FOOTER
      Adds <a class="brand-footer" href="https://cowabunga.dev"> to every
      slide, so each deck gets the brand mark without repeating markup.
      The look lives in css/radjokes-reveal.css (section 11).

   2. INLINE CODE COMMENT FRAGMENTS (optional)
      The reveal highlight plugin rewrites <pre><code> contents with
      highlight.js, so a fragment class written in the HTML source of a code
      block would be wiped out. This helper runs after highlighting and tags
      the .hljs-comment spans as fragments.

      Opt in per code block with a data attribute listing the fragment index
      for each comment, in line order:

        <pre><code class="language-javascript"
                       data-trim
                       data-comment-fragments="1,7,5,3">
          ...
        </code></pre>

      Indexes interleave with the console output fragments on the slide. If
      the attribute is present but empty, comments become fragments in plain
      source order.

   Load this file AFTER reveal.js and the plugins, and BEFORE
   Reveal.initialize(). Place the script tag at the end of <body>, after the
   .reveal div, so the slides exist when it runs.
   ========================================================================== */

(function () {
  "use strict";

  // 1. Brand footer ---------------------------------------------------------

  function addBrandFooters() {
    var slides = document.querySelector(".reveal .slides");
    if (!slides) return;

    slides.querySelectorAll("section").forEach(function (section) {
      // A "stack" section only wraps vertical slides. Skip it.
      if (section.querySelector(":scope > section")) return;
      // Skip anything inside speaker notes (a note may mention a section tag
      // in prose, and the browser parses that as a real element).
      if (section.closest("aside.notes, .notes")) return;
      if (section.querySelector(".brand-footer")) return;

      var link = document.createElement("a");
      link.className = "brand-footer";
      link.href = "https://cowabunga.dev";
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "cowabunga.dev";
      // Same data-id on every slide, so auto-animate treats the footer as one
      // stable element that does not fade or slide between pages.
      link.setAttribute("data-id", "brand-footer");
      section.appendChild(link);
    });
  }

  // 2. Inline code comment fragments ---------------------------------------

  function tagCommentFragments() {
    var blocks = document.querySelectorAll("pre code[data-comment-fragments]");
    if (!blocks.length) return;

    blocks.forEach(function (code) {
      if (code.dataset.commentsTagged) return;

      var raw = code.dataset.commentFragments.trim();
      var indexes = raw === "" ? [] : raw.split(",").map(function (n) {
        return parseInt(n, 10);
      });
      var comments = code.querySelectorAll(".hljs-comment");
      var count = indexes.length ? Math.min(indexes.length, comments.length) : comments.length;

      for (var i = 0; i < count; i++) {
        comments[i].classList.add("fragment");
        if (indexes.length) {
          comments[i].setAttribute("data-fragment-index", String(indexes[i]));
        }
      }
      code.dataset.commentsTagged = "yes";
    });

    if (window.Reveal && typeof window.Reveal.syncFragments === "function") {
      window.Reveal.syncFragments();
    }
  }

  // Boot --------------------------------------------------------------------

  function boot() {
    addBrandFooters();

    if (window.Reveal && typeof window.Reveal.on === "function") {
      // "ready" fires after the highlight plugin has rewritten the code
      // blocks, so this is the right moment to tag comments.
      window.Reveal.on("ready", tagCommentFragments);
      if (typeof window.Reveal.isReady === "function" && window.Reveal.isReady()) {
        tagCommentFragments();
      }
    } else {
      tagCommentFragments();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

# The Event Loop — a reveal.js deck with the radjokes look

A small talk about the JavaScript event loop, built with [reveal.js](https://revealjs.com) and styled with the CSS from the radjokes blog. Every file is local: no build step, no CDN, no Google Fonts request at runtime.

The deck is written to be read as much as presented. `index.html` is heavily commented, and the last section of slides explains the reveal.js features the deck itself uses.

## Run it

This deck now consumes the shared **radjokes-reveal** kit one folder up, so the server root must be the parent folder:

```sh
cd /home/sam/shared/personal-data
python3 -m http.server 8765
# then open http://localhost:8765/event-loop-presentation/
```

The old habit of serving from inside `event-loop-presentation/` no longer works, because the CSS, fonts, reveal.js copy and helper script are referenced as `../radjokes-reveal/...`. Opening `index.html` straight from disk (`file://`) still works, since the relative paths resolve on the filesystem.

Keys: arrows or space to advance, `Esc` for the slide overview, `S` for speaker notes, `F` for fullscreen.

## What is in the folder

```
personal-data/
├── radjokes-reveal/              # shared kit (theme, fonts, reveal.js, footer helper)
│   ├── css/radjokes-reveal.css
│   ├── ../radjokes-reveal/css/highlight-github.css
│   ├── fonts/
│   ├── vendor/reveal.js/
│   ├── js/radjokes-reveal.js
│   └── README.md                 # the kit tutorial
└── event-loop-presentation/
    ├── index.html                # the deck itself: slides + config, commented
    ├── package.json
    └── README.md                 # this file
```

The CSS, fonts, vendored reveal.js and the small helper script were moved to `radjokes-reveal/` when the kit was extracted, and are loaded as `../radjokes-reveal/...`. `node_modules/` and `package-lock.json` are leftovers from the original `npm install reveal.js` and are not referenced by the deck.

## How reveal.js works

reveal.js is a static HTML presentation framework. There is no templating layer and no compiler. One HTML file holds every slide.

### 1. The shell

```html
<link rel="stylesheet" href="../radjokes-reveal/vendor/reveal.js/dist/reset.css" />
<link rel="stylesheet" href="../radjokes-reveal/vendor/reveal.js/dist/reveal.css" />
<link rel="stylesheet" href="../radjokes-reveal/css/highlight-github.css" />
<link rel="stylesheet" href="../radjokes-reveal/css/radjokes-reveal.css" />

<div class="reveal">
  <div class="slides">
    <!-- sections go here -->
  </div>
</div>

<script src="../radjokes-reveal/vendor/reveal.js/dist/reveal.js"></script>
<script src="../radjokes-reveal/vendor/reveal.js/plugin/notes/notes.js"></script>
<script src="../radjokes-reveal/vendor/reveal.js/plugin/highlight/highlight.js"></script>
<script>
  Reveal.initialize({ /* options */ });
</script>
```

Order matters:

- `reset.css` normalises browser defaults.
- `reveal.css` is layout and behaviour only: slide positioning, transforms, fragments, controls, progress bar. It has very little typography of its own.
- Your theme loads **last** so it overrides reveal's defaults.
- Scripts load core first, then plugins (each defines a global like `RevealNotes`), then `Reveal.initialize()` with the plugins listed.

### 2. Slides are `<section>` elements

```html
<section>
  <h2>One slide</h2>
  <p>Content.</p>
</section>
```

Top-level `<section>`s are horizontal slides. Put `<section>`s inside a `<section>` and you get a vertical stack — the last three slides in this deck ("How This Deck Is Built") are nested that way.

### 3. The virtual canvas

`Reveal.initialize({ width: 960, height: 700 })` sets a fixed design canvas. reveal.js scales that canvas to fit the window, so all slide CSS is written against 960×700 and looks identical on a laptop, projector, or phone. `margin: 0.06` leaves 6% breathing room.

### 4. Fragments

Add `class="fragment"` to any element and reveal.js hides it until the next advance, toggling a `.visible` class. Use `data-fragment-index="0"` to force a specific reveal order (used on the console output of slide 3).

### 5. Auto-animate (the diagram slides)

The event-loop diagram is native HTML boxes and `.token` spans, not an image. Consecutive slides that both carry `data-auto-animate` (and share `data-auto-animate-id`) are compared element by element. Any element with the same `data-id` in both slides is matched, and reveal.js tweens its position and size between the two layouts; unmatched elements fade.

In `index.html`, slides 4–6 repeat the same four boxes (`box-stack`, `box-webapis`, `box-micro`, `box-task`) and the same tokens (`tok-script`, `tok-then`, `tok-timer`). Only the token's parent box changes. That is the whole trick:

```html
<span class="token" data-id="tok-then">.then → log("3")</span>
```

Keep the `data-id` on the element you want to move. If you change or remove it in one slide, that token fades out/in instead of tweening — which is exercise 3 below.

### 6. Speaker notes

```html
<aside class="notes">
  <p>Only you see this, in the speaker view (press S).</p>
</aside>
```

### 7. Configuration used here

```js
Reveal.initialize({
  width: 960,
  height: 700,
  margin: 0.06,
  transition: "slide",      // try "fade" or "none"
  hash: true,               // URL follows the slide, e.g. #/3
  slideNumber: "c/t",       // "3/12" in the corner
  center: false,
  autoAnimateDuration: 0.7, // seconds per diagram tween
  plugins: [RevealNotes, RevealHighlight]
});
```

## Syntax highlighting

Code blocks are highlighted by the reveal.js highlight plugin (`../radjokes-reveal/vendor/reveal.js/plugin/highlight/highlight.js`), which bundles highlight.js. It finds every `<pre><code class="language-...">` and wraps the tokens in `hljs-*` classes. No build step, works from `file://`.

The token colours come from `../radjokes-reveal/css/highlight-github.css`, the highlight.js 11.11.1 GitHub light theme copied from cdnjs. It is linked after `reveal.css` and before `../radjokes-reveal/css/radjokes-reveal.css`. That order is the whole cascade:

1. `highlight-github.css` colours the tokens and sets the base text colour.
2. `radjokes-reveal.css` loads last and overrides only the frame: 2px black border, hard offset shadow, white background, padding, monospace font, `white-space: pre-wrap`. It has no token colour rules, so the theme palette shows through. Its `.reveal pre code` rule also neutralises the theme's own padding and background.

To swap the theme, drop another highlight.js stylesheet into `../radjokes-reveal/css/` and point the `<link>` at it. `node_modules/reveal.js/plugin/highlight/` already has `monokai.css` and `zenburn.css`, both dark, which fight the white card unless you also change the card background. Any light theme from the highlight.js distribution works. Keep the link before `radjokes-reveal.css`.

Why not Shiki or a newer highlighter? Shiki produces the most accurate colours, but it needs a Node build step or a runtime WASM load, and the deck is deliberately a single static HTML file that opens offline with no build. The Reveal highlight plugin is the right size for this deck. If the deck ever gains a build step, Shiki becomes a reasonable upgrade.

The snippet on slide 3 is the only `<pre><code>` block. It uses `class="language-javascript"` and `data-trim`. No line numbers are set; add `data-line-numbers` to the `<code>` element if you want them, and check the wrap on a narrow window.

## Porting the radjokes CSS to reveal.js

The radjokes stylesheet has two files (`styles.css` base, `blog.css` blog). The deck uses neither directly; `../radjokes-reveal/css/radjokes-reveal.css` ports the parts that make the blog recognisable and comments each block with its origin.

| radjokes (blog) | reveal.js deck | why it changed |
| --- | --- | --- |
| `body` font/line-height/colour | `.reveal-viewport`, `.reveal` | reveal's root wrapper is `.reveal`, not `body` |
| `h1`–`h6` Space Mono 700 | `.reveal h1`–`.reveal h6` | sizes reduced because slides are one screen, not a scrolling page |
| `.container` (2px border, `10px 10px 0 #000` shadow) | `.card`, `.loop-box`, `pre` | same hard-offset card language, used for slide content blocks |
| `.callout` | `.callout` | direct port |
| `.blog-post-tags` / `.tag` | `.tags` / `.tag` | direct port |
| `.blog-content blockquote` | `.reveal blockquote` | same left rule, grey fill, oversized quote mark |
| `.blog-content a` | `.reveal a` | dotted underline, solid on hover |
| `.back-link` | `.pill-link` | same boxed button, used for the README link on the last slide |
| `.jokes:hover` rainbow text | `.rainbow-hover` | kept as a small accent on the closing slide |
| Google Fonts `<link>` | `@font-face` + local woff2 | self-hosted, no network at runtime |
| Prism | highlight plugin + `hljs-*` rules | reveal's built-in highlighter, colours from the GitHub light theme, frame restyled to match radjokes |

Two reveal-specific rules matter most:

1. **`.reveal` prefix.** reveal.css sets defaults like centred text and its own font size. Our selectors start with `.reveal` and the theme loads last, so they win at equal specificity.
2. **`.reveal .slides { text-align: left }`.** reveal centres slide text by default; the blog is left-aligned, so one rule undoes the default everywhere.

## Fonts and licences

All fonts are self-hosted in `fonts/` and declared with `@font-face` in `../radjokes-reveal/css/radjokes-reveal.css`. No `fonts.googleapis.com` request is made at runtime.

| Family | Weight | File | Source | Licence |
| --- | --- | --- | --- | --- |
| IBM Plex Mono | 400 (latin subset) | `ibm-plex-mono-400-latin.woff2` | Google Fonts / [google/fonts `ofl/ibmplexmono`](https://github.com/google/fonts/tree/main/ofl/ibmplexmono) | SIL Open Font License 1.1 (`fonts/OFL-IBM-Plex-Mono.txt`) |
| Space Mono | 400 (latin subset) | `space-mono-400-latin.woff2` | Google Fonts / [google/fonts `ofl/spacemono`](https://github.com/google/fonts/tree/main/ofl/spacemono) | SIL Open Font License 1.1 (`fonts/OFL-Space-Mono.txt`) |
| Space Mono | 700 (latin subset) | `space-mono-700-latin.woff2` | Google Fonts / [google/fonts `ofl/spacemono`](https://github.com/google/fonts/tree/main/ofl/spacemono) | SIL Open Font License 1.1 (`fonts/OFL-Space-Mono.txt`) |

The woff2 files were downloaded from `fonts.gstatic.com` using the latin-subset URLs in Google Fonts' CSS for `IBM Plex Mono:wght@400` and `Space Mono:wght@400;700`. The licence texts are the verbatim `OFL.txt` files from the google/fonts repository.

reveal.js 5.2.1 is MIT licensed, copyright Hakim El Hattab.

## The radjokes-reveal kit and the brand footer

The reusable pieces live in `../radjokes-reveal/`: the theme (`css/radjokes-reveal.css`), the highlight theme, the fonts, vendored reveal.js 5.2.1, and `js/radjokes-reveal.js`. That helper injects a small `cowabunga.dev` link (to https://cowabunga.dev) in the bottom-right corner of every slide and tags the inline comments on slide 3 as fragments. The CSS moves the slide number to the bottom left so the footer never overlaps it. `../radjokes-reveal/README.md` is the full tutorial for starting a new deck with the kit.

## Exercises

Edit `index.html` with the deck open in a browser and reload after each change (serve from `personal-data/` as shown above and just refresh).

1. **Add a slide.** Put a new `<section>` between the title slide and "The one rule". Give it one sentence you want to say first. Move to it with the arrow keys.
2. **Reorder the output.** On the "What does this print?" slide, the four output fragments have `data-fragment-index="0"` to `"3"`. Swap two indexes and watch the reveal order change. Then remove the indexes entirely and notice it falls back to source order.
3. **Break the tween on purpose.** On diagram slide 2 ("Microtasks first"), rename `data-id="tok-then"` to `data-id="tok-then-b"`. Reload, advance from slide 1 to slide 2: the token now fades in in the Call Stack instead of sliding from the Microtask Queue. Restore the id to bring the tween back.
4. **Restyle a heading.** In `../radjokes-reveal/css/radjokes-reveal.css`, change `.reveal h2` font size or the `.tag` background. Reload and see it everywhere at once, because the theme is the single source of visual truth.
5. **Change the transition.** In `Reveal.initialize`, set `transition: "fade"`. Compare it with `"slide"`.
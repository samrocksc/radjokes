# radjokes-reveal

A small reusable kit for reveal.js presentations with the radjokes look. It holds the theme CSS, the highlight.js colours, the self-hosted fonts, a vendored copy of reveal.js 5.2.1 with the two plugins we use, and one small helper script that adds the `cowabunga.dev` brand footer to every slide.

No build step, no CDN, no Google Fonts request. Every file is local, so a deck works offline and from `file://`.

## What is in the kit

```
radjokes-reveal/
├── css/
│   ├── radjokes-reveal.css       # the theme: fonts, type, cards, code frame, footer
│   └── highlight-github.css      # highlight.js 11.11.1 GitHub light token colours
├── fonts/
│   ├── ibm-plex-mono-400-latin.woff2
│   ├── space-mono-400-latin.woff2
│   ├── space-mono-700-latin.woff2
│   ├── OFL-IBM-Plex-Mono.txt
│   └── OFL-Space-Mono.txt
├── js/
│   └── radjokes-reveal.js        # brand footer injection + comment fragments
├── template/
│   └── index.html                # minimum working deck, copy this to start
├── vendor/reveal.js/             # reveal.js 5.2.1, copied from npm
│   ├── dist/                     # reset.css, reveal.css, reveal.js (+ stock themes)
│   └── plugin/
│       ├── notes/                # speaker view (S key)
│       └── highlight/            # syntax highlighting for <code>
├── package.json                  # notes the vendored reveal.js version and licences
├── LICENSE                       # MIT, plus third-party licence pointers
└── README.md                     # this file
```

## Start a new deck

Put the new deck in a folder beside this one:

```
personal-data/
├── radjokes-reveal/              # the kit, unchanged
└── my-new-deck/
    └── index.html                # copied from template/index.html
```

Inside the kit the template uses paths relative to the kit root (`../css/...`, `../js/...`, `../vendor/...`), so it runs as-is when the kit is served:

```sh
cd /home/sam/shared/personal-data
python3 -m http.server 8000
# open http://localhost:8000/radjokes-reveal/template/
```

To start a new deck, copy `template/` to a sibling of `radjokes-reveal/` and change every `../` prefix to `../radjokes-reveal/`. For example `../css/radjokes-reveal.css` becomes `../radjokes-reveal/css/radjokes-reveal.css`. Then serve from the parent:

```sh
cd /home/sam/shared/personal-data
python3 -m http.server 8000
# then open http://localhost:8000/my-new-deck/
```

Opening `index.html` straight from disk also works: the relative paths resolve on the filesystem the same way.

Keys: arrows or space to advance, `Esc` for the slide overview, `S` for the speaker view, `F` for fullscreen.

## Link and script order

Copy this shell and add `<section>`s between the `.slides` tags:

```html
<head>
  <link rel="stylesheet" href="../radjokes-reveal/vendor/reveal.js/dist/reset.css" />
  <link rel="stylesheet" href="../radjokes-reveal/vendor/reveal.js/dist/reveal.css" />
  <link rel="stylesheet" href="../radjokes-reveal/css/highlight-github.css" />
  <link rel="stylesheet" href="../radjokes-reveal/css/radjokes-reveal.css" />
</head>

<body>
  <div class="reveal">
    <div class="slides">
      <!-- sections go here -->
    </div>
  </div>

  <script src="../radjokes-reveal/vendor/reveal.js/dist/reveal.js"></script>
  <script src="../radjokes-reveal/vendor/reveal.js/plugin/notes/notes.js"></script>
  <script src="../radjokes-reveal/vendor/reveal.js/plugin/highlight/highlight.js"></script>
  <script src="../radjokes-reveal/js/radjokes-reveal.js"></script>
  <script>
    Reveal.initialize({ /* options */ });
  </script>
</body>
```

Why this order:

- `reset.css` normalises browser defaults.
- `reveal.css` is layout and behaviour only: slide positioning, transforms, fragments, controls, progress bar. It has very little typography of its own.
- `highlight-github.css` colours the `hljs-*` token classes.
- `radjokes-reveal.css` loads last so its frame rules win over reveal's defaults. It has no token colour rules, so the GitHub palette shows through.
- Scripts load core first, then plugins (each defines a global such as `RevealNotes`), then the kit helper (it adds the footer and tags code comments), then `Reveal.initialize()` with the plugins listed.

A good default configuration, used by the event loop deck and the template:

```js
Reveal.initialize({
  width: 960,
  height: 700,
  margin: 0.06,
  transition: "slide",
  hash: true,
  slideNumber: "c/t",
  center: false,
  autoAnimateDuration: 0.7,
  plugins: [RevealNotes, RevealHighlight]
});
```

`width` and `height` set a fixed virtual canvas. reveal.js scales that canvas to fit the window, so slide CSS written against 960x700 looks the same on a laptop, projector, or phone.

## Slides, fragments, notes

A slide is a `<section>`. Top-level sections are horizontal slides. A `<section>` containing more `<section>`s becomes a vertical stack.

Add `class="fragment"` to any element and reveal hides it until the next advance, then toggles a `.visible` class. Use `data-fragment-index="0"` to force a specific order (used on the output line of the event loop snippet slide).

Speaker notes go in `<aside class="notes">`. They are hidden on the slide and shown in the speaker view, opened with `S`.

## Auto-animate

Add `data-auto-animate` to consecutive slides and give matching elements the same `data-id`. reveal.js compares the two slides, matches elements by `data-id`, and tweens their position and size. Elements with no match simply fade in or out. Add `data-auto-animate-id` when two separate auto-animate sequences sit next to each other, so they do not run into one another.

```html
<section data-auto-animate data-auto-animate-id="loop">
  <div class="loop-box" data-id="box-stack">
    <span class="token" data-id="tok-then">.then -> log("3")</span>
  </div>
</section>
```

The `data-id` is the whole trick. If you rename or remove it on one slide, the element fades instead of sliding.

The brand footer element carries the same `data-id="brand-footer"` on every slide, so auto-animate treats it as one stable element and never tweens or fades it.

## Brand footer

Every slide gets a small `cowabunga.dev` link in the bottom right corner, linking to https://cowabunga.dev in a new tab. `js/radjokes-reveal.js` injects the anchor into each slide on load, and `css/radjokes-reveal.css` (section 11) styles it:

- black text, IBM Plex Mono, `0.42em`, no underline, 75 percent opacity that goes solid on hover
- `position: absolute`, `right: 30px`, `bottom: 14px` inside the slide
- sections have `min-height: 100%` so `bottom` lands at the bottom of the 960x700 canvas even on a slide with little content
- the slide number is moved to the bottom left so the two never overlap; the reveal controls sit mid-right and are untouched

You do not add the footer by hand. If you ever want to style a single slide differently, target `.reveal .brand-footer` in your own CSS after the kit stylesheet. To turn the footer off for a deck, skip the `radjokes-reveal.js` script tag, or delete the injected links.

The footer prints on every page of the PDF export because the anchors live inside each slide.

## Inline code comment fragments

`js/radjokes-reveal.js` also generalises the helper from the event loop deck. The highlight plugin rewrites `<pre><code>` contents with highlight.js after load, so a fragment class written directly on a comment in the HTML would be wiped out. Instead, opt in with a data attribute on the code block:

```html
<pre><code class="language-javascript" data-trim data-comment-fragments="1,7,5,3">
console.log("1");            // call stack
setTimeout(fn, 0);           // task queue
Promise.resolve().then(fn);  // microtask queue
console.log("4");            // call stack
</code></pre>
```

The list gives the fragment index for each comment, in line order. The helper waits for reveal's `ready` event (after highlighting), adds `class="fragment"` to each `.hljs-comment` span and sets its `data-fragment-index`, then calls `Reveal.syncFragments()`. Leave the attribute empty (`data-comment-fragments`) to make the comments plain fragments in source order. Without the attribute nothing happens.

## Syntax highlighting

The reveal highlight plugin (`vendor/reveal.js/plugin/highlight/highlight.js`) bundles highlight.js. It finds every `<pre><code class="language-...">` and wraps tokens in `hljs-*` classes. Token colours come from `css/highlight-github.css`, the highlight.js 11.11.1 GitHub light theme copied from cdnjs. `css/radjokes-reveal.css` overrides only the frame: 2px black border, hard offset shadow, white background, padding, monospace font, `white-space: pre-wrap`.

To swap the palette, drop another highlight.js stylesheet into `css/` and point the `<link>` at it, keeping it before `radjokes-reveal.css`. Any light theme works. The dark themes in `vendor/reveal.js/dist/theme/` style reveal themes, not code tokens, so do not use them for code.

## Print / PDF

Open the deck with `?print-pdf` in the URL, for example:

```
http://localhost:8000/my-new-deck/?print-pdf
```

reveal.js lays the slides out one per page and switches to print styles. In Chrome, print to PDF with background graphics enabled so the black borders and shadows show. The kit drops the hard shadows in `@media print`, keeps the footer on every page, and leaves auto-animate slides as separate pages. Use the same 960x700 canvas; reveal picks the page size from `width` and `height`.

## Starting the event loop deck

The event loop presentation lives beside the kit at `../event-loop-presentation`. It consumes this kit through `../radjokes-reveal/...` paths, so it is served from the parent folder:

```sh
cd /home/sam/shared/personal-data
python3 -m http.server 8765
# then open http://localhost:8765/event-loop-presentation/
```

## Fonts and licences

Fonts are self-hosted in `fonts/` and declared with `@font-face` in `css/radjokes-reveal.css`. The stylesheet URL is relative to `css/`, so `../fonts/` reaches the font files.

| Family | Weight | File | Licence |
| --- | --- | --- | --- |
| IBM Plex Mono | 400 (latin subset) | `ibm-plex-mono-400-latin.woff2` | SIL OFL 1.1 (`fonts/OFL-IBM-Plex-Mono.txt`) |
| Space Mono | 400 (latin subset) | `space-mono-400-latin.woff2` | SIL OFL 1.1 (`fonts/OFL-Space-Mono.txt`) |
| Space Mono | 700 (latin subset) | `space-mono-700-latin.woff2` | SIL OFL 1.1 (`fonts/OFL-Space-Mono.txt`) |

reveal.js 5.2.1 is MIT licensed, copyright Hakim El Hattab. The kit itself is MIT licensed, see `LICENSE`. The font licence texts sit beside the font files and must travel with them.

## History

`radjokes-theme.css`, `highlight-github.css`, `fonts/` and `vendor/` were moved here from `event-loop-presentation/` when the kit was first extracted. The theme was renamed to `radjokes-reveal.css` and gained the brand footer section (11). The stock reveal.js themes inside `vendor/reveal.js/dist/theme/` came along with the vendor copy; the deck only uses `reset.css`, `reveal.css`, `reveal.js`, `plugin/notes/notes.js` and `plugin/highlight/highlight.js`.
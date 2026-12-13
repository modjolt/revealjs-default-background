# hakimel/reveal.js: Give every reveal.js slide a default background from the .slides element

_In the author's words:_ A default background for every slide (reveal.js issue #1227 'Add support for a default background': 'It would be nice to have support for a default background', e.g. a data-background* attribute on the .slides element): data-background-* attributes on the .slides element act as the default background of every slide; a slide that sets its own background source (data-background, -color, -gradient, -image, -video or -iframe) keeps exactly its own background; vertical stacks and the background transitions keep working; decks without such attributes on .slides render exactly as before. Follows PR #2253 'Use .slides background attributes as defaults'.

## What it does

**Benefit:** in reveal.js, put a background **once** on the `.slides` element and every slide gets it, instead of repeating `data-background-*` on every `<section>`. A slide that has its own background keeps it.

```html
<div class="slides" data-background-image="template.svg" data-background-size="cover">
  <section>Gets the template</section>
  <section data-background-color="#ffffff">Keeps its own white background</section>
  <section>
    <section>Vertical slides get it too</section>
    <section data-background-transition="zoom">Default image, own transition</section>
  </section>
</div>
```

- Every `data-background-*` attribute reveal.js supports works as a default: `data-background`, `-color`, `-gradient`, `-image`, `-video` (with `-video-loop` and `-video-muted`), `-iframe`, `-size`, `-position`, `-repeat`, `-opacity` and `-transition`.
- A slide that sets a background **source** of its own (`data-background`, `-color`, `-gradient`, `-image`, `-video` or `-iframe`) keeps exactly its own background, as in stock reveal.js; no default is mixed in.
- A slide that sets only options (for example `data-background-transition` or `data-background-opacity`) gets the default background with its own options on top.
- Slides in a vertical stack get the default; the stack itself stays empty, as in stock.
- The light/dark text class (`has-dark-background` / `has-light-background`) follows the default colour. Slides that share the default count as the same background, so moving between them does not fade it out and in, and, as reveal.js already does for identical backgrounds, a default background video should carry on across slides (not covered by a check).
- Changing the attributes on `.slides` and calling `Reveal.sync()` updates the slides.
- A deck with no background attribute on `.slides` renders exactly as stock 6.0.2.

Answers [hakimel/reveal.js#1227 "Add support for a default background"](https://github.com/hakimel/reveal.js/issues/1227), the first of the two ways suggested there (an attribute on the slides container).

![Overview: the deck's default colour on every slide, the yellow slide keeps its own colour, vertical stack included](images/overview.png)

![A default background image from .slides on a normal slide](images/default-image.png)

![Overview of the image deck: the plain white slide has its own colour, so no default image](images/default-image-overview.png)

- **Verified on:** reveal.js **6.0.2** (commit `75dff6f515d2`, released 2026-09-10, the latest release), macOS (darwin-arm64), **Node 22.22.1** (`package.json` asks for Node 22.12 or newer). This changes your own copy of reveal.js (the full setup you build and run with `npm start`), not a reveal.js you load from a CDN or from npm in another project. After the change, `dist/reveal.js` must be rebuilt (`npm run build`, or the command ModJolt gives you, which builds it before starting the dev server).

**Checks** (headless Chrome against the built `reveal.js`, with the app's own `dist/reveal.css` and black theme, on small test decks):

- `slides-default-background` (proof, fails without the mod): a deck with `.slides data-background-color="#123456"` and three slides (slide 2 with its own `#abcdef`, slide 3 a vertical stack of two). Visiting each slide, the background at the corner of the window is the slide's background, visible, and its colour is `rgb(18, 52, 86)` on slides 1, 3.1 and 3.2 and `rgb(171, 205, 239)` on slide 2; `.reveal` gets `has-dark-background` and `has-light-background` to match; slides with the default share one background hash. A second deck with `.slides data-background-image` + `data-background-size="contain"`: the image is shown, at size contain, on slides 1, 3.1 and 3.2, and was really fetched; slide 2 (own colour) shows its colour and no image. No page errors. Without the mod it fails with `background colour: "rgba(0, 0, 0, 0)", expected "rgb(18, 52, 86)"`.
- `stock-unchanged` (guard): two decks with nothing on `.slides` (one with every kind of per-slide background: colour, image with size/position/repeat/opacity, the `data-background` shorthand as image and as colour, gradient, a repeated colour, a vertical stack with a zoom transition, an iframe, options-only slides; one with no backgrounds at all). Each slide is visited in turn; what is seen behind it, the `.reveal` classes, and the whole backgrounds and slides DOM equal stock 6.0.2 (38 snapshots in `checks/stock-backgrounds.json`, recorded from stock with `bg.mjs record`, recorded twice and identical).
- The app's own tests (`node scripts/test.js`: QUnit in headless Chrome over every `test/*.html`): untouched 6.0.2 passes all 415 tests in 17 files; with the mod all 435 pass. The mod adds `test/test-default-backgrounds.html` (20 assertions), which fails on untouched 6.0.2 (9 of 20 pass). `tsc --noEmit` is clean. These were run by the author outside ModJolt's sandbox: `modjolt test` could not run them, because inside the sandbox ModJolt's browser for checks refuses the flags Puppeteer starts Chrome with.

**Limits**

- Defaults apply only when `.slides` has a background source (one of `data-background`, `-color`, `-gradient`, `-image`, `-video`, `-iframe`); options alone on `.slides` (for example only `data-background-opacity`) do nothing. For a deck-wide transition, use the existing `backgroundTransition` option.
- A slide with any background source of its own does not inherit default options such as `data-background-size`.
- Not covered by a check: background videos and iframes as defaults (they use the same code path as images; the guard covers stock iframes), scroll view and PDF print view.
- `.slides` attributes are read when the backgrounds are created; after changing them, call `Reveal.sync()`.
- reveal.js ships a prebuilt `dist/reveal.js` that its pages load; the mod changes the source in `js/`, so the dist file must be rebuilt (see above). The command ModJolt gives you does this each time it starts and so rewrites `dist/reveal.js` and `dist/reveal.mjs` in its copy.

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export default-background --url <its GitHub address, pinned to a commit>`)._

## What changes

- `js/controllers/backgrounds.js`
- `js/controllers/slidecontent.js`
- `test/test-default-backgrounds.html`

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/hakimel/reveal.js.git |
| Base / mod version | 6.0.2 (`75dff6f515d2`) / mod `9a3218367520` |
| Last tested | VERIFIED on 6.0.2 · darwin-arm64 · Node 22.22.1 (`package.json` asks for 22.12 or newer) · 2026-12-12 |
| Behavioral checks | `slides-default-background` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | run by the author on 2026-12-12 outside the sandbox (`node scripts/test.js`, QUnit in headless Chrome): untouched 6.0.2 passes 415/415 tests, with the mod 435/435 (20 added); `modjolt test` itself could not run them (its sandboxed browser refuses Puppeteer's launch flags) |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep default-background as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update hakimel/reveal.js or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- reveal.js is made by Hakim El Hattab and the reveal.js contributors (MIT). The request is #1227 by berdario (2015), with 25 thumbs-up; its workaround (a script that sets `data-background-iframe` on every slide without one) inspired the "a slide's own background wins" rule.
- Prior work on the same request: [hakimel/reveal.js#2253](https://github.com/hakimel/reveal.js/pull/2253) "Use .slides background attributes as defaults." by virtosubogdan, open since 2018-10-07 and never reviewed (it no longer applies to the current code), is the upstream path; if it or another native default is merged, this mod can be retired. This mod follows its design (background attributes on `.slides` are the fallback for each slide, read where reveal.js reads the slide's own) and extends it from image/video/iframe to every background attribute, the light/dark class and vertical stacks. It differs in treating a slide's own background as a whole: #2253 falls back per attribute, so a slide with its own colour would still get the default image on top.
- Upstream: [hakimel/reveal.js](https://github.com/hakimel/reveal.js.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of hakimel/reveal.js and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the hakimel/reveal.js project. Made with ModJolt (this line may be removed; licence notices stay).

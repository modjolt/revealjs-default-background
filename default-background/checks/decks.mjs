// Test decks for bg.mjs (the inside of <div class="reveal">). Obvious demo content only.
const IMG = "/examples/assets/image1.png";
const IMG2 = "/examples/assets/image2.png";

export const DECKS = {
  // proof: a default colour on .slides; slide 2 has its own; slide 3 is a vertical stack
  colour: `<div class="slides" data-background-color="#123456">
  <section><h2>Default</h2><p>No background of its own</p></section>
  <section data-background-color="#abcdef"><h2>Own colour</h2></section>
  <section>
    <section><h2>Stack 3.1</h2></section>
    <section><h2>Stack 3.2</h2></section>
  </section>
</div>`,

  // proof: an image default on .slides; slide 2 has its own colour
  image: `<div class="slides" data-background-image="${IMG}" data-background-size="contain">
  <section><h2>Default image</h2></section>
  <section data-background-color="#ffcc00"><h2>Own colour</h2></section>
  <section>
    <section><h2>Stack 3.1</h2></section>
    <section><h2>Stack 3.2</h2></section>
  </section>
</div>`,

  // guard: nothing on .slides, every kind of per-slide background reveal.js supports (no video)
  stock: `<div class="slides">
  <section><h2>Plain</h2></section>
  <section data-background-color="#abcdef"><h2>Colour</h2></section>
  <section data-background-image="${IMG}" data-background-size="contain" data-background-position="top left" data-background-repeat="no-repeat" data-background-opacity="0.5"><h2>Image</h2></section>
  <section data-background="${IMG2}"><h2>Shorthand image</h2></section>
  <section data-background="#ff0000"><h2>Shorthand colour</h2></section>
  <section data-background-gradient="linear-gradient(to bottom, #283b95, #17b2c3)"><h2>Gradient</h2></section>
  <section data-background-color="#abcdef"><h2>Same colour again</h2></section>
  <section>
    <section><h2>Stack plain</h2></section>
    <section data-background-color="#222222" data-background-transition="zoom"><h2>Stack colour, zoom</h2></section>
    <section data-background-image="${IMG}"><h2>Stack image</h2></section>
  </section>
  <section data-background-iframe="/frame.html"><h2>Iframe</h2></section>
  <section data-background-transition="slide"><h2>Transition only</h2></section>
  <section data-background-opacity="0.3"><h2>Opacity only</h2></section>
</div>`,

  // guard: a deck with no backgrounds at all
  stockplain: `<div class="slides">
  <section><h2>One</h2></section>
  <section><section><h2>Two A</h2></section><section><h2>Two B</h2></section></section>
  <section><h2>Three</h2></section>
</div>`,
};

export const FRAME = `<!doctype html><html><body style="margin:0;background:#334455;color:#fff;font:40px sans-serif">Background page</body></html>`;

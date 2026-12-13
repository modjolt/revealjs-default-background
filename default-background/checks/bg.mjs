// Drives the built reveal.js (dist/reveal.js built into $MODJOLT_BUILD/app, with the app's own
// dist/reveal.css and black theme) in headless Chrome, with small test decks (decks.mjs), and reads
// what a person sees behind each slide.
//
//   node bg.mjs defaults   data-background-* on .slides is the background of every slide that has
//                          none of its own; a slide's own background wins; vertical stacks too   (proof)
//   node bg.mjs unchanged  a deck with nothing on .slides renders its backgrounds exactly as stock
//                          6.0.2 (stock-backgrounds.json)                                       (guard)
//   node bg.mjs record     writes stock-backgrounds.json (run on stock only)
//
// Needs the build in $MODJOLT_BUILD/app (the build command does that) and Google Chrome or
// Chromium given by CHROME (required; no fallback). Runs from the app's root.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DECKS, FRAME } from "./decks.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
if (!["defaults", "unchanged", "record"].includes(mode)) {
  console.error("usage: node bg.mjs defaults|unchanged|record");
  process.exit(2);
}
const APP = process.cwd();
const BUILD = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(BUILD, "reveal.js"))) {
  console.error(`no built reveal.js at ${BUILD} (run the build first)`);
  process.exit(2);
}
if (!fs.existsSync(path.join(APP, "dist", "reveal.css"))) {
  console.error(`run from the reveal.js root (no dist/reveal.css in ${APP})`);
  process.exit(2);
}
const BASELINE = path.join(HERE, "stock-backgrounds.json");

// Chrome comes only from $CHROME (the test environment's wrapper, which keeps Chrome off any
// keychain and gives it its own profile); there is no fallback to an installed browser.
const findChrome = () => {
  const c = process.env.CHROME;
  if (!c || !fs.existsSync(c)) { console.error("CHROME is not set to a Chrome/Chromium launcher; set CHROME"); process.exit(2); }
  return c;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = false;
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };

// ---- a tiny static server: the built reveal.js, the app's CSS and assets, the test decks ----
const page = (name) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${name}</title>
<link rel="stylesheet" href="/dist/reset.css"><link rel="stylesheet" href="/dist/reveal.css">
<link rel="stylesheet" href="/dist/theme/black.css"></head><body>
<div class="reveal">${DECKS[name]}</div>
<script src="/build/reveal.js"></script><script>
Reveal.initialize({ hash: false, history: false, controls: false, progress: false, center: true,
  transition: "none", backgroundTransition: "fade", width: 960, height: 700 })
  .then(() => { window.__ready = true; });
</script></body></html>`;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".eot": "application/vnd.ms-fontobject" };
const requests = [];
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  requests.push(p);
  const m = p.match(/^\/deck\/(\w+)\.html$/);
  if (m && DECKS[m[1]]) { res.writeHead(200, { "content-type": "text/html" }); return res.end(page(m[1])); }
  if (p === "/frame.html") { res.writeHead(200, { "content-type": "text/html" }); return res.end(FRAME); }
  let root = APP, rel = p;
  if (p === "/build/reveal.js") { root = BUILD; rel = "/reveal.js"; }
  else if (!/^\/(dist\/(reveal|reset)\.css|dist\/theme\/|examples\/assets\/)/.test(p)) { res.writeHead(404); return res.end(); }
  const file = path.join(root, path.normalize(rel));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "bg-chrome-"));
const chrome = spawn(findChrome(), [
  // --no-sandbox: the check already runs inside the operating-system sandbox
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
  "--disable-sync", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,900",
  `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 280_000);
chrome.on("exit", (code, sig) => { if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`); });

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  } else if (msg.method === "Runtime.exceptionThrown") {
    consoleErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 20_000);
  pending.set(id, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 30_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(100);
  }
  fail(`waited ${ms / 1000}s for ${what}`);
};
await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });

const load = async (name) => {
  await send("Page.navigate", { url: `${origin}/deck/${name}.html` });
  await waitFor(`window.__ready === true && document.readyState === "complete"`, `the ${name} deck to start`);
  await sleep(800);
};
// go to a slide and wait until its background is the present one and the fade is over
const go = async (h, v) => {
  await evaluate(`Reveal.slide(${h}, ${v ?? 0})`);
  await waitFor(`(() => { const b = Reveal.getSlideBackground(${h}, ${v ?? 0}); return b && b.classList.contains("present"); })()`, `slide ${h}/${v ?? 0}`);
  await sleep(900);
};

// What a person sees behind the slide: the topmost background at a corner of the window, its
// colour and image, and the light/dark class reveal.js puts on .reveal for the theme's text colour.
const seen = (h, v) => evaluate(`(() => {
  const bg = Reveal.getSlideBackground(${h}, ${v ?? 0});
  const hit = document.elementFromPoint(8, 8);
  const hitBg = hit && hit.closest(".slide-background");
  const cs = getComputedStyle(bg), content = bg.querySelector(".slide-background-content");
  const ccs = getComputedStyle(content);
  return {
    color: cs.backgroundColor, image: ccs.backgroundImage, size: ccs.backgroundSize,
    opacity: cs.opacity, visibility: cs.visibility, display: cs.display,
    onTop: hitBg === bg, hash: bg.getAttribute("data-background-hash"),
    contrast: ["has-dark-background", "has-light-background"].filter((c) => document.querySelector(".reveal").classList.contains(c)).join(" "),
  };
})()`);

const RGB = { default: "rgb(18, 52, 86)", own: "rgb(171, 205, 239)", ownImageDeck: "rgb(255, 204, 0)" };
if (mode === "defaults") {
  const bad = [];
  const expect = (what, got, want) => { if (got !== want) bad.push(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); };

  // Deck 1: .slides data-background-color="#123456"; slide 2 has its own colour; slide 3 is a vertical stack.
  await load("colour");
  const cases = [
    [0, 0, "slide 1 (no background of its own)", RGB.default, "has-dark-background"],
    [1, 0, "slide 2 (its own data-background-color)", RGB.own, "has-light-background"],
    [2, 0, "slide 3.1 (vertical stack)", RGB.default, "has-dark-background"],
    [2, 1, "slide 3.2 (vertical stack)", RGB.default, "has-dark-background"],
    [0, 0, "slide 1 again", RGB.default, "has-dark-background"],
  ];
  const hashes = {};
  for (const [h, v, what, want, contrast] of cases) {
    await go(h, v);
    const s = await seen(h, v);
    expect(`colour deck, ${what}: background colour`, s.color, want);
    expect(`colour deck, ${what}: background on top at the window corner`, s.onTop, true);
    expect(`colour deck, ${what}: background visible`, `${s.opacity}/${s.visibility}/${s.display}`, "1/visible/block");
    expect(`colour deck, ${what}: light/dark class on .reveal`, s.contrast, contrast);
    hashes[`${h}/${v}`] = s.hash;
  }
  // the backgrounds controller treats equal backgrounds as equal (no fade between slides with the default)
  if (!hashes["0/0"] || hashes["0/0"] !== hashes["2/0"] || hashes["2/0"] !== hashes["2/1"]) bad.push(`colour deck: slides using the default should share one background hash (got ${JSON.stringify(hashes)})`);
  if (hashes["1/0"] === hashes["0/0"]) bad.push("colour deck: slide 2 (own colour) has the same background hash as the default");

  // Deck 2: an image default (data-background-image + -size on .slides); one slide with its own colour.
  await load("image");
  const imgCases = [
    [0, 0, "slide 1 (no background of its own)", true, "rgba(0, 0, 0, 0)"],
    [1, 0, "slide 2 (its own data-background-color)", false, RGB.ownImageDeck],
    [2, 0, "slide 3.1 (vertical stack)", true, "rgba(0, 0, 0, 0)"],
    [2, 1, "slide 3.2 (vertical stack)", true, "rgba(0, 0, 0, 0)"],
  ];
  for (const [h, v, what, hasImage, color] of imgCases) {
    await go(h, v);
    const s = await seen(h, v);
    if (hasImage) {
      if (!/^url\(".*\/examples\/assets\/image1\.png"\)$/.test(s.image)) bad.push(`image deck, ${what}: background image ${JSON.stringify(s.image)}, expected examples/assets/image1.png`);
      expect(`image deck, ${what}: background size`, s.size, "contain");
    } else {
      expect(`image deck, ${what}: background image`, s.image, "none");
    }
    expect(`image deck, ${what}: background colour`, s.color, color);
    expect(`image deck, ${what}: background on top at the window corner`, s.onTop, true);
  }
  if (!requests.includes("/examples/assets/image1.png")) bad.push("image deck: the browser never fetched examples/assets/image1.png");
  if (consoleErrors.length) bad.push(`page errors: ${consoleErrors.join(" | ")}`);
  if (bad.length) fail(bad.join("\n"));
  console.log("ok: .slides data-background-color=#123456 colours slides 1, 3.1 and 3.2 (dark text class), slide 2 keeps its own #abcdef (light text class), default slides share one background hash; .slides data-background-image=image1.png + size contain shows on slides 1, 3.1, 3.2, slide 2 keeps its own colour without the image");
  cleanup(); process.exit(0);
}

// ---- guard: a deck with nothing on .slides, every slide visited in order ----------------
const snapshot = async () => {
  const out = {};
  for (const name of ["stock", "stockplain"]) {
    await load(name);
    const order = await evaluate(`Reveal.getHorizontalSlides().flatMap((s, h) => {
      const v = s.querySelectorAll(":scope > section"); return v.length ? [...v].map((_, i) => [h, i]) : [[h, 0]]; })`);
    for (const [h, v] of order) {
      await go(h, v);
      const s = await seen(h, v);
      out[`${name} ${h}/${v} seen`] = s;
      out[`${name} ${h}/${v} reveal class`] = await evaluate(`document.querySelector(".reveal").className`);
    }
    out[`${name} backgrounds`] = await evaluate(`document.querySelector(".reveal .backgrounds").outerHTML`);
    out[`${name} slides`] = await evaluate(`document.querySelector(".reveal .slides").outerHTML.replace(/ style="[^"]*"/g, "")`);
  }
  if (consoleErrors.length) fail(`page errors: ${consoleErrors.join(" | ")}`);
  return out;
};
const got = await snapshot();
const text = JSON.stringify(got, null, 1).split(origin).join("ORIGIN") + "\n";
if (mode === "record") {
  fs.writeFileSync(BASELINE, text);
  console.log(`recorded ${Object.keys(got).length} stock snapshots in ${BASELINE}`);
  cleanup(); process.exit(0);
}
const base = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
const now = JSON.parse(text);
const bad = [];
for (const [k, want] of Object.entries(base)) {
  const a = JSON.stringify(now[k]), b = JSON.stringify(want);
  if (a !== b) {
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    bad.push(`${k}: differs from stock at char ${i}: stock ${b.slice(Math.max(0, i - 60), i + 80)} vs now ${(a || "").slice(Math.max(0, i - 60), i + 80)}`);
  }
}
if (bad.length) fail(bad.join("\n"));
console.log(`ok: ${Object.keys(base).length} snapshots equal stock 6.0.2 (two decks with nothing on .slides: colour, image, shorthand, gradient, iframe, transition and vertical-stack backgrounds; what is seen at each slide, the .reveal classes, the backgrounds and slides DOM)`);
cleanup(); process.exit(0);

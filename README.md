# reveal.js: one default background for every slide

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the reveal.js project.

![reveal.js overview of a demo deck: every slide has the deck's default dark blue background except one slide with its own yellow colour, including both slides of a vertical stack](images/overview.png)

Set a background once on `.slides` in [reveal.js](https://github.com/hakimel/reveal.js) **6.0.2** and every slide gets it, instead of repeating `data-background-*` on each section. A slide with its own background still wins.

**Asked for in** [reveal.js #1227](https://github.com/hakimel/reveal.js/issues/1227) ([our answer](https://github.com/hakimel/reveal.js/issues/1227#issuecomment-7659888620)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. It also runs on Linux. Checked on Debian, in a virtual machine.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me hakimel/reveal.js with this exact mod: https://github.com/modjolt/revealjs-default-background/tree/4e6c3cc891eec5d57024b8873ec45ae3be43c334/default-background and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the reveal.js version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `4e6c3cc891eec5d57024b8873ec45ae3be43c334`.

## What it does and does not do

Any `data-background-*` on `.slides` (colour, image, gradient, video, iframe and their options) is the default for every slide, including vertical stacks. A slide with its own background source keeps exactly its own; slides that use the default share one background, so moving between them doesn't fade it out and back in. Checked in headless Chrome: the default colour is behind each slide, an override wins, an image default is fetched and shown, and the light/dark contrast class follows; a deck with nothing on `.slides` renders exactly as stock (38 snapshots against a recorded baseline). reveal.js's QUnit tests pass (435, with 20 new). `dist/reveal.js` must be rebuilt after the change; video and iframe defaults, scroll view and print view are not covered by a check. It answers [reveal.js#1227](https://github.com/hakimel/reveal.js/issues/1227); the upstream path is PR [#2253](https://github.com/hakimel/reveal.js/pull/2253) by virtosubogdan, whose design it follows.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. See Linux. |
| Linux | The app runs on Linux. | Debian 13 virtual machine. Code: reveal.js 6.0.2, mod tree `4e6c3cc891eec5d57024b8873ec45ae3be43c334`. Evidence: `default-background/images/overview.png` in that tree. Checks: `slides-default-background` and `stock-unchanged`. |

Checked with Node.js 22. Builds the app before its checks.

## Licence

Independent mod, not endorsed by the reveal.js project; the code change follows reveal.js's MIT licence ([UPSTREAM-LICENSE](default-background/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->

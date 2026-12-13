# reveal.js: one default background for every slide

> **Official ModJolt catalog mod.**

Set a background once on `.slides` in [reveal.js](https://github.com/hakimel/reveal.js) **6.0.2** and every slide gets it, instead of repeating `data-background-*` on each section. A slide with its own background still wins.

![reveal.js overview of a demo deck: every slide has the deck's default dark blue background except one slide with its own yellow colour, including both slides of a vertical stack](images/overview.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.3, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Supported, in ModJolt's Linux VM (opt-in) | Its checks drive a browser, which a Mac never starts for someone else's code. With ModJolt's Linux VM (install Lima with `brew install lima`, then run `modjolt vm setup` once: about 0.4 GB, about 3.5 minutes) the import verifies it there, after your approval on the Mac, and labels it VERIFIED (Linux VM on this Mac); verified this way by the maintainers on 2026-12-13. Without the VM the import stops after your approval. |
| Linux | Verified | In a Debian 13 virtual machine by the maintainers: not on real hardware, not in a desktop session. |

Build notes: Node.js 22. Builds the app before its checks.

Paste this into Claude Code on your Mac (after `brew install lima` and `modjolt vm setup`) or on Linux:

```text
Give me hakimel/reveal.js with this exact mod: https://github.com/modjolt/revealjs-default-background/tree/4e6c3cc891eec5d57024b8873ec45ae3be43c334/default-background and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.3 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 0157dd5af28eb511f6777d3ef3fb35b0e6e86d9928a8ddb3c059999b18410053. Use a fresh copy of the reveal.js version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `4e6c3cc891eec5d57024b8873ec45ae3be43c334`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), on a Mac Lima for its Linux VM, and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** Any `data-background-*` on `.slides` (colour, image, gradient, video, iframe and their options) is the default for every slide, including vertical stacks. A slide with its own background source keeps exactly its own; slides that use the default share one background, so moving between them doesn't fade it out and back in. Checked in headless Chrome: the default colour is behind each slide, an override wins, an image default is fetched and shown, and the light/dark contrast class follows; a deck with nothing on `.slides` renders exactly as stock (38 snapshots against a recorded baseline). reveal.js's QUnit tests pass (435, with 20 new). `dist/reveal.js` must be rebuilt after the change; video and iframe defaults, scroll view and print view are not covered by a check. It answers [reveal.js#1227](https://github.com/hakimel/reveal.js/issues/1227); the upstream path is PR [#2253](https://github.com/hakimel/reveal.js/pull/2253) by virtosubogdan, whose design it follows.

**[What it changes, its checks and evidence →](default-background/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/revealjs-default-background%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the reveal.js project; the code change follows reveal.js's MIT licence ([UPSTREAM-LICENSE](default-background/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of reveal.js, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*

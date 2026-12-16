# Report: pin the build tools and block framing

**Order:** [orders/2026-12-15-pin-tools-and-block-framing.md](../orders/2026-12-15-pin-tools-and-block-framing.md)
**Version:** 2026.12.16-1, commit `c1a8eb0` on `main` (plus `00f781b`, a docs-only BACKLOG line from the handheld order)
**Live:** yes. GitHub's run on `00f781b` passed every job (unit tests and build, Chromium, WebKit, Publish to GitHub Pages), and the live site serves 2026.12.16-1 with the frame guard in it.

## Pinned tools

Each pin is the commit the tag pointed to on Dec 16; nothing was upgraded.

| Tool | Was | Now |
| --- | --- | --- |
| actions/checkout | `@v7` | `@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1` |
| actions/setup-node | `@v7` | `@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0` |
| actions/upload-pages-artifact | `@v5` | `@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5.0.0` |
| actions/deploy-pages | `@v5` | `@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1` |
| Playwright image | `v1.63.0-noble` | `v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27` |

- The commits came from `git ls-remote` (the GitHub API isn't open to other repos from this session). They are lightweight tags, so no dereferencing was needed.
- The digest came from the registry's `docker-content-digest` header for the multi-platform index.
- The LESSONS 65 comment stays, with a line pointing to the new LESSONS 139: update the pin and its comment in the same commit as any upgrade.
- **Test:** `tests/unit/workflow-pins.test.ts` checks every workflow file. It fails on a `uses:` without a 40-character commit and on an `image:` or `container:` without `@sha256:`. Its must-fail samples are a tag-only `uses:`, a tag with a version comment, a short commit, a tag-only image, a tag-only `container:`, and a truncated digest; all six are caught.

## Frame guard

- `src/frame-guard.ts` is the first import of `src/main.ts` and of `src/sounds-page.ts` (the sound library); a unit test checks the order.
- When the page is framed, it tries `top.location`. If that's blocked, it shows "ScoreKept opens only on its own page." in the athletic face with an **Open ScoreKept** link (new tab, 44 points tall). Then it throws, which stops every later module: nothing is drawn, no saved data is read, and no service worker is registered.
- Everything stays inside the CSP: no inline script or style, and the line's styles are in `src/styles/frame-guard.css`.
- **Our own framing:** nothing of ours frames the app. There's no `iframe` anywhere in `src/`, `tools/` (including `tools/psd/`), `tests/`, or the HTML pages, and the mockup pages and the PSD exporter screenshot the app directly.
- **Tests:** `tests/e2e/framing.spec.ts`, in Chromium and WebKit:
  - a sandboxed cross-origin frame of the app, and one of `sounds.html`, shows the line and link, has no tab bar and no sound rows, and makes zero saved-data reads;
  - an unsandboxed cross-origin frame either gives up the window or refuses, and never runs the app inside the frame;
  - the app opened normally starts as before.
- **Must-fail:** with the guard import taken out of both entry files, all six framed tests failed (three per browser) and the normal-start test still passed. The run was done by hand before the release and is noted in the spec's header.
- **Judgment call:** Chromium won't let a page made up by a test frame localhost without the `local-network-access` permission, so the framing tests grant it in Chromium only (LESSONS 139).

## Tests

- Unit: 507 passed, 1 skipped.
- Browser: 679 passed, 1 skipped, Chromium and WebKit, locally.
- GitHub: green on the pinned tools, so the image digest and every action SHA resolve.

## Untouched, as the order said

The CSP hosts, the address, saved data (still schema 6, no new keys), and the private-repo question.

## Docs

- What's New: "Your Own Seat".
- Help, Privacy: one sentence about running only on its own page.
- README: the Privacy line and the pinned tools.
- MASTER_SPEC: Hardening, part two.
- BACKLOG: a Built line.
- LESSONS 139.
- A Decisions line in CLAUDE.md.

## Game day

What a teammate would notice: nothing. The app opens the same way it always has.

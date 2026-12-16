# Order: pin the build tools and block framing

**Status:** Done, Dec 16: 2026.12.16-1, commit `c1a8eb0`, live; [report](../reports/2026-12-15-pin-tools-and-block-framing.md). Was: Ready (Steve's yes, Dec 15, in the Head Architect chat: he picked "Pin build tools" and "Block framing" from the hardening list).
**Written by:** Head Architect, Dec 15.
**Saved data:** none. If any step would change what's saved, stop and list it in the report. **App version bump:** yes (step 2 changes the app), with README, Help if it mentions the change, and What's New per CLAUDE.md.

## Why

Steve wants ScoreKept hard to hack before strangers use it. The Dec 11 order covered the page itself (the Content Security Policy, text-only backups). The Head Architect re-scanned `main` at `a354f12` on Dec 15: the policy is on both pages, `src/` has no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, or `new Function`, `npm audit` finds 0 vulnerabilities, and the only webhook URLs in the repo are made-up test fixtures. Two gaps are left:

- **The deploy trusts moving labels.** `.github/workflows/test-and-deploy.yml` uses `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`, and the image `mcr.microsoft.com/playwright:v1.63.0-noble`. A tag can be moved to different code; if one of those projects were hijacked, the next deploy would ship it to every installed copy.
- **Any site can show ScoreKept inside its own page** (an iframe) and lay invisible buttons over it. GitHub Pages can't send the headers that stop this, and a `<meta>` policy ignores `frame-ancestors`, so the app has to check for itself.

## Steps

1. **Pin every build tool to an exact version.**
   - Each `uses:` line points at a full 40-character commit SHA, with the readable version kept in a comment (`uses: actions/checkout@<sha> # v7.x.y`). Take each SHA from the tag the workflow uses today; don't upgrade anything in this order.
   - The Playwright container image is pinned by digest (`mcr.microsoft.com/playwright:v1.63.0-noble@sha256:…`). Keep the LESSONS 65 comment and add that the digest changes whenever `@playwright/test` does.
   - Add a test (in `tests/unit/source-rules.test.ts` or beside it) that fails if any workflow file has a `uses:` without a 40-character SHA or a `container`/`image` without `@sha256:`. Per house rules, add must-fail tests: a sample line with only a tag, and an image with only a tag, both caught.
   - Add a short LESSONS entry: when a tool or Playwright is upgraded, update the SHA or digest and its comment in the same commit.
2. **Refuse to run inside another page.**
   - As the first thing the app's entry module does, before it draws anything or reads saved data: if `window.top !== window.self`, try to move the top window to the app's own address; if the browser blocks that, don't start the app. Show only a short plain line in the athletic face, in the house voice, with a link that opens ScoreKept in its own tab. Suggested words (the writer may polish): "ScoreKept opens only on its own page." Link: **Open ScoreKept**.
   - Do the same for `sounds.html`.
   - Keep it inside the existing Content Security Policy (no inline script or style). Check first that nothing of ours frames the app on purpose (mockup pages, `tools/psd/`, tests); list anything you find in the report before changing it.
   - Tests in Chromium and WebKit: a test page that puts the app in an iframe gets no app (no tab bar, no saved data read) and shows the line and link; the app opened normally, and as a Home Screen app, starts as before. Must-fail test: with the check removed, the framed test fails.
3. **Report** in `reports/2026-12-15-pin-tools-and-block-framing.md` on `handoff`, and set this order's Status to Done with the commit and version.

## Done means

- `grep -n "uses:\|image:" .github/workflows/*.yml` shows only SHAs and digests, the new test passes, and its must-fail cases fail.
- The deploy on GitHub still goes green end to end, and the site still loads.
- Framed, the app shows only the line and link; unframed, nothing changes. Both browsers green.
- Only Steve can confirm on his iPhone: the Home Screen app opens and works as before.
- What a teammate would notice on game day: nothing.

## Don't touch

The Content Security Policy's hosts, the address, saved data, and anything about making the repo private (Steve hasn't decided; it's on the board under Waiting on Steve).

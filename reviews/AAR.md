# After-action reports

Newest first. Facts, not analysis (practices/releasing.md step 10); the quarterly audit reads
these for patterns.

## 0.9.0 — 2026-12-31

- Went well: first release through the shared publish workflow; the Linux dry run reproduced the
  committed `dist/` byte for byte, and staging, the owner's approval and verification needed no
  agent in the loop. The pre-minor review's two majors were cleared by tests that fail when
  reverted, plus a driven check in Chrome.
- Didn't: the owner's checklist caught the iPhone scrub video blank, after the review and a
  clean-tree verification had passed. The cause was the CDN (Pages ignored Range requests),
  fixed in static-assets 4a54acc; the release waited two days for it.
- Surprised: desktop Safari 26.5 played and seeked a video from a host without Range support
  that iOS Safari wouldn't show. Removing two `bun.lock` entries made bun re-resolve the whole
  tree, which would have moved the bundled tosijs-ui from 1.16.32 to 1.21.2. The bundled tosijs
  1.10.9 sat inside tosijs's own npm upgrade notice.
- Friction: the Chrome window was throttled (rAF stopped), which made the engine look dead until
  the checks moved to a haltija window. The dev server stopped twice for reasons outside this
  repo (another repo's 43 GB process; an 8-hour idle timeout). `tosijs-tunnel` rejected the
  `--config` flag its own error message suggested (tosijs-ui #6095). Version number first
  proposed as 0.8.1, corrected to 0.9.0 on reading `[Unreleased]`.
- Cycle: none.

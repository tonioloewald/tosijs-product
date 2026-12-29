/*
Doc-site configuration for tosijs-product.

Consumed by `bin/site.ts` (the build entry) and fed into tosijs-ui/site's
`buildSite` / `devServer`. See `tosijs-ui/site/site-config.ts` for the full set
of options.
*/

import { defineSiteConfig } from "tosijs-ui/site";

const PROJECT = "tosijs-product";

export default defineSiteConfig({
  name: PROJECT,
  description: "Scroll-linked animation components for tosijs.",
  baseUrl: "https://product.tosijs.net",
  host: "github-pages",
  favicon: "/favicon.svg",

  // tosijs-ui's own doc site claims the 8787 default — use a distinct port so
  // both dev servers can run side by side.
  port: 8788,

  projectLinks: {
    tosijs: "https://tosijs.net",
    github: `https://github.com/tonioloewald/${PROJECT}`,
  },

  navbarLinks: [
    { href: "https://tosijs.net", label: "tosijs", icon: "tosi" },
    { href: "https://ui.tosijs.net", label: "tosijs-ui", icon: "tosiUi" },
    { href: "https://3d.tosijs.net", label: "tosijs-3d", icon: "tosiXr" },
    {
      href: `https://github.com/tonioloewald/${PROJECT}`,
      label: "github",
      icon: "github",
    },
    {
      href: `https://www.npmjs.com/package/${PROJECT}`,
      label: "npmjs",
      icon: "npm",
    },
  ],

  // The hydration bundle: registers tosi-product custom elements + exposes
  // them to live examples via the doc-system's `context` map.
  bundleEntry: "./demo/site.ts",

  // Doc sources. README is the home page (the cinematic landing); src/
  // is scanned for tosijs doc-comment blocks AND src/docs/ for extra .md pages.
  // (Don't include 'docs/' as a source — that's `outputDir`, wiped on every build.)
  docPaths: ["src", "README.md"],

  // Static files copied into the served web root (favicon, model files, etc.).
  // demo/assets/* lands at the web ROOT — reference media as `/agent-owl.mp4`,
  // `/macbook_neo.glb`, etc. (NOT `assets/...`). (`demo/static` doesn't exist.)
  staticDirs: ["demo/assets"],

  // Dev-server "Edit page source" — view/edit a page's whole Markdown source in
  // the browser, save back to the .md (rebuild + refresh), or Download it. The
  // Download affordance also works on the deployed site. Dev write-back is local
  // only (writes confined to the repo root). See tosijs-ui/site dev-server.
  editableSources: true,

  // Give the coding agent eyes+hands on the running dev page via haltija: the
  // dev server injects a localhost-gated loader into served HTML (never bundled,
  // never in the built output) so `hj` can drive https://localhost:8788.
  haltijaDev: true,

  // Remote access: `bunx tosijs-tunnel` publishes THIS dev server (not a static copy) at an
  // authenticated URL through the preview box, which only terminates TLS and routes. The
  // `.edit.` label is signage: a live workspace mirroring an uncommitted tree, so
  // `requireToken` keeps its default of true and even viewing needs a session. The ssh host
  // is deliberately NOT here: this repo is public, so it comes from PREVIEW_HOST
  // (~/local-secrets/tosijs-preview.env). The remote port is derived from `name` (9665),
  // clear of tosijs-ui 9787, tosijs-3d 9788 and ensemble 9789.
  preview: {
    tunnel: { url: "https://product.edit.dev.tosijs.net" },
  },

  // We do the library build (dist/index.js IIFE + dist/module.js ESM +
  // dist/*.d.ts) ourselves in bin/site.ts — see the note in that file about
  // why this can't just be `emitLibrary: true`.
  emitLibrary: false,
});

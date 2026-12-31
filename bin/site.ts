/*
Build entry — a thin wrapper over tosijs-ui/site's reusable build system.

The site (static pages, hydration bundle, llms.txt) is built by `buildSite`
from tosijs-ui/site. We ALSO produce the npm-publish artefacts in `dist/`
(ESM `module.js` + IIFE `index.js` + types) by re-running the previous
custom build inside `buildLibrary()` — `emitLibrary: true` in the site
config would run `tsc --declaration --outDir dist`, but we need a tighter
shape than tsc alone gives us (Bun-bundled ESM, IIFE for jsdelivr,
flattened .d.ts paths).

  bun bin/site.ts              # build, then start the dev server
  bun bin/site.ts --build      # build and exit (0/1)
*/

import { $ } from "bun";
import siteConfig from "../tosijs-product-site.config";
import { buildSite, devServer } from "tosijs-ui/site";
import { stopDevServer } from "./stop";

declare global {
  // bunlint
  var Bun: any;
}

async function buildLibrary() {
  /*
  Clean first. `files` ships `dist/*.d.ts` as a glob, and nothing here ever
  removed a declaration for a module that no longer exists — this repo has
  already renamed `tosi-code.ts` to `tosi-prism.ts` once, and a leftover
  `dist/tosi-code.d.ts` would be swept into the tarball and typecheck green
  against an export `dist/module.js` does not have.
  */
  await $`rm -rf dist`.nothrow();
  // Types: emit declarations only (the JS bundles come from Bun.build below).
  await $`bun tsc --declaration --emitDeclarationOnly --target es2022 --outDir dist`.nothrow();
  // tsc writes under dist/src/...; flatten EVERY module up to dist/ so the
  // relative specifiers inside index.d.ts (`export * from "./waypoints"`)
  // resolve. Flattening only index + tosi-product, as this used to, left the
  // other five re-export targets with no declaration file at all: a TypeScript
  // consumer importing anything but the theme API got an unresolved module.
  await $`sh -c 'mv dist/src/*.d.ts dist/'`.nothrow();
  await $`rm -rf dist/src dist/demo dist/bin dist/dev.d.ts`.nothrow();
  // Test files and the IIFE entry are compiled by the same tsc pass; neither is
  // public API, and `files: ["dist/*.d.ts"]` would otherwise ship both.
  await $`sh -c 'rm -f dist/*.test.d.ts dist/index-iife.d.ts'`.nothrow();

  // ESM bundle for `import x from 'tosijs-product'`. tosijs / tosijs-ui stay
  // external so we don't ship multiple copies.
  await Bun.build({
    entrypoints: ["./src/index.ts"],
    outdir: "dist",
    target: "browser",
    format: "esm",
    naming: "module.js",
    minify: true,
    external: ["tosijs", "tosijs-ui"],
  });

  // Self-contained IIFE for <script src=...> consumers (CDN). Bundles
  // tosijs and tosijs-ui so the page only needs one script tag.
  //
  // Minified deliberately: this bundles the whole tosijs-ui barrel. At 0.8.0,
  // unminified was 730kB raw / 174kB gzip against 487kB / 147kB shipped; 0.9.0
  // ships 567kB / 173kB (zlib, as release-doctor measures it).
  //
  // It used to be far worse — on 1.12 the barrel statically dragged CodeMirror in
  // and this file reached 5.38MB raw / 1.26MB gzip. tosijs-ui#133 split the
  // doc-system cluster out of the barrel, which took the editor with it: as of
  // 1.14.1 the bundle has ZERO CodeMirror and is 487kB raw / 142kB gzip. That is
  // also what tosijs-ui#120 asked for, so don't re-file it.
  //
  // This file is NOT what `import 'tosijs-product'` resolves to — see the exports
  // map in package.json, which points every module condition at dist/module.js.
  // Only an explicit <script src> or CDN URL reaches this file.
  await Bun.build({
    entrypoints: ["./src/index-iife.ts"],
    outdir: "dist",
    target: "browser",
    format: "iife",
    naming: "index.js",
    minify: true,
  });
}

/*
STOP THIS PROJECT'S dev server — by pid, from the lock it already writes.

The reflex is `pkill -f "bun bin/site.ts"`, and on this pipeline every project runs an
identical command line, so it kills every dev server on the machine. That is not
hypothetical: during one session here it killed another checkout's server three times
mid-measurement, and the victim's symptom — a live pid with no listener — is
indistinguishable from a genuine hang, so it costs a fresh diagnosis each time.

The lock names one pid, but a lock can outlive its process and pids get reused, so
bin/stop.ts confirms the pid is still our dev server before signalling it.
*/
if (process.argv.includes("--stop")) {
  process.exit(await stopDevServer("."));
}

/*
The committed dist/ must be reproducible by the publish workflow, which builds with
`.bun-version`, and Bun's bundler output differs between versions (tosijs-ui saw 1.4.0 and
1.4.2 build different bundles from one lockfile). So a `--build` on any other Bun refuses
here, at the desk, rather than at publish time. The dev server only warns.
*/
{
  const pinned = (
    await Bun.file(new URL("../.bun-version", import.meta.url)).text()
  ).trim();
  if (Bun.version !== pinned) {
    const message = `Bun ${Bun.version} is not the pinned ${pinned} (.bun-version): the build would differ from what CI reproduces.`;
    if (process.argv.includes("--build")) {
      console.error(
        `🛑 ${message} Run \`bun upgrade --version ${pinned}\`, or update .bun-version deliberately and rebuild.`,
      );
      process.exit(1);
    }
    console.warn(`⚠️  ${message}`);
  }
}

const buildAll = async () => {
  const ok = await buildSite(siteConfig);
  if (!ok) throw new Error("site build failed");
  await buildLibrary();
};

if (!(await buildSite(siteConfig))) process.exit(1);
await buildLibrary();

if (process.argv.includes("--build")) process.exit(0);

await devServer(siteConfig, { build: buildAll });

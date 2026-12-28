export declare const PRISM_VERSION = "1.30.0";
export declare const CDN = "https://cdn.jsdelivr.net/npm/prismjs@1.30.0";
/** sha384 for every URL this module can reach, keyed by path under `CDN`. */
export declare const SUBRESOURCE_INTEGRITY: Record<string, string>;
export declare const LANGUAGE_DEPS: Record<string, string[]>;
export declare const THEME_PATH = "themes/prism-tomorrow.min.css";
/**
 * The integrity hash for a path under `CDN`, or `null` — and `null` means DO NOT FETCH.
 * `Object.hasOwn` for the same reason as `resolveLoadSet`: `SUBRESOURCE_INTEGRITY["constructor"]`
 * is a function, and a truthiness test would hand it to `script.integrity`.
 */
export declare function integrityFor(path: string): string | null;
/**
 * The script paths `loadPrism(languages)` fetches, in load order: core, then each known
 * grammar after its prerequisites. Unknown languages are dropped silently.
 */
export declare function resolveLoadSet(languages: string[]): string[];

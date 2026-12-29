import { describe, expect, test } from "bun:test";
import { scrubNeedsBlob, scrubNeedsPrime } from "./tosi-product";

// A `currentTime` scrub silently freezes on hosts that ignore Range requests
// (Cloudflare Pages, hence cdn.tosijs.net): the browser reports the video as
// unseekable and drops every currentTime write. scrubNeedsBlob decides when the
// section should fetch the video into a (always seekable) blob URL instead.

const video = (
  ranges: Array<[number, number]>,
  {
    readyState = 4,
    duration = 8,
    currentSrc = "https://cdn.example/v.mp4",
    error = null as { code: number } | null,
  } = {},
) => ({
  readyState,
  duration,
  currentSrc,
  error,
  seekable: { length: ranges.length, end: (i: number) => ranges[i][1] },
});

describe("scrubNeedsBlob", () => {
  test("a host without Range support ([0, 0]) needs a blob", () => {
    expect(scrubNeedsBlob(video([[0, 0]]))).toBe(true);
  });

  test("no seekable ranges at all needs a blob", () => {
    expect(scrubNeedsBlob(video([]))).toBe(true);
  });

  test("a fully seekable video is left alone", () => {
    expect(scrubNeedsBlob(video([[0, 8]]))).toBe(false);
  });

  test("before metadata we can't tell, so wait", () => {
    expect(scrubNeedsBlob(video([[0, 0]], { readyState: 0 }))).toBe(false);
    expect(scrubNeedsBlob(video([[0, 0]], { duration: NaN }))).toBe(false);
  });

  test("a load that failed outright needs a blob, before any metadata", () => {
    // A browser that refuses media from a host without Range support errors out
    // and never reaches readyState 1, so waiting for metadata rescued nothing.
    expect(
      scrubNeedsBlob(
        video([], { readyState: 0, duration: NaN, error: { code: 4 } }),
      ),
    ).toBe(true);
    expect(
      scrubNeedsBlob(
        video([], {
          readyState: 0,
          duration: NaN,
          error: { code: 2 },
          currentSrc: "blob:x",
        }),
      ),
    ).toBe(false);
  });

  test("a blob: or data: source is never refetched", () => {
    expect(
      scrubNeedsBlob(video([[0, 0]], { currentSrc: "blob:https://x/1" })),
    ).toBe(false);
    expect(
      scrubNeedsBlob(video([[0, 0]], { currentSrc: "data:video/mp4;base64," })),
    ).toBe(false);
  });
});

// iOS Safari ignores preload, so a scrub video nothing has played stays blank;
// scrubNeedsPrime decides when the section plays and pauses it to load a frame.
describe("scrubNeedsPrime", () => {
  test("no frame yet and paused: prime it", () => {
    expect(scrubNeedsPrime({ readyState: 0, paused: true })).toBe(true);
    expect(scrubNeedsPrime({ readyState: 1, paused: true })).toBe(true);
  });

  test("a frame is there (desktop with preload), or it is playing: leave it", () => {
    expect(scrubNeedsPrime({ readyState: 2, paused: true })).toBe(false);
    expect(scrubNeedsPrime({ readyState: 4, paused: true })).toBe(false);
    expect(scrubNeedsPrime({ readyState: 0, paused: false })).toBe(false);
  });

  test("a failed load goes to the blob fallback, not to play()", () => {
    expect(
      scrubNeedsPrime({ readyState: 0, paused: true, error: { code: 4 } }),
    ).toBe(false);
  });
});

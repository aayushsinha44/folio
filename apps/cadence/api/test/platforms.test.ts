import { defaultCaption, isShort, videoProblem, withShortsTag, youtubeTagsLength } from "@cadence/shared";
import { expect, test } from "vitest";

const MB = 1024 ** 2;

test("Instagram takes videos of 3 seconds to 15 minutes and up to 300 MB", () => {
  expect(videoProblem("instagram", { size: 50 * MB, durationMs: 30_000 })).toBeUndefined();
  expect(videoProblem("instagram", { size: 301 * MB, durationMs: 30_000 })).toBe("Instagram takes videos of 300 MB or less.");
  expect(videoProblem("instagram", { size: MB, durationMs: 2_000 })).toBe("Instagram takes videos of 3 seconds or more.");
  expect(videoProblem("instagram", { size: MB, durationMs: 16 * 60_000 })).toBe("Instagram takes videos of 15 minutes or less.");
  expect(videoProblem("youtube", { size: 301 * MB, durationMs: 16 * 60_000 })).toBeUndefined();
});

test("a Short is upright or square, and up to 3 minutes", () => {
  expect(isShort({ durationMs: 60_000, width: 1080, height: 1920 })).toBe(true);
  expect(isShort({ durationMs: 200_000, width: 1080, height: 1920 })).toBe(false);
  expect(isShort({ durationMs: 60_000, width: 1920, height: 1080 })).toBe(false);
});

test("tags count as YouTube counts them", () => {
  expect(youtubeTagsLength(["ab", "cd"])).toBe(5);
  expect(youtubeTagsLength(["daily vlog"])).toBe(12);
  expect(youtubeTagsLength([])).toBe(0);
});

test("the default caption is the description, then the tags as hashtags", () => {
  expect(defaultCaption("In 30 seconds", ["morning", "daily vlog"])).toBe("In 30 seconds\n\n#morning #dailyvlog");
  expect(defaultCaption("", ["morning"])).toBe("#morning");
});

test("#Shorts is added to the description once", () => {
  expect(withShortsTag("Morning", "In 30 seconds")).toBe("In 30 seconds\n\n#Shorts");
  expect(withShortsTag("Morning", "")).toBe("#Shorts");
  expect(withShortsTag("Morning #shorts", "In 30 seconds")).toBe("In 30 seconds");
  expect(withShortsTag("Morning", "Fun #Shorts")).toBe("Fun #Shorts");
});

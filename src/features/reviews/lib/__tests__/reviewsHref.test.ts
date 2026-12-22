import { describe, expect, it } from "vitest";

import {
  buildReviewsHref,
  parsePositiveInt,
} from "@/features/reviews/lib/reviewsHref";

describe("buildReviewsHref", () => {
  it("drops the page for the first page, so switching branch resets paging", () => {
    expect(buildReviewsHref(3)).toBe("/reviews?branch=3");
    expect(buildReviewsHref(3, 1)).toBe("/reviews?branch=3");
  });

  it("carries the page for later pages", () => {
    expect(buildReviewsHref(3, 4)).toBe("/reviews?branch=3&page=4");
  });
});

describe("parsePositiveInt", () => {
  it("accepts only positive integers", () => {
    expect(parsePositiveInt("2")).toBe(2);
    expect(parsePositiveInt("0")).toBeNull();
    expect(parsePositiveInt("-1")).toBeNull();
    expect(parsePositiveInt("2abc")).toBeNull();
    expect(parsePositiveInt(undefined)).toBeNull();
  });
});

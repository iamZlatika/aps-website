import { describe, expect, it } from "vitest";

import {
  buildLeaveOrderReviewHref,
  buildLeaveReviewHref,
  buildReviewsCanonicalPath,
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

describe("buildLeaveReviewHref", () => {
  it("carries the active branch to the review form", () => {
    expect(buildLeaveReviewHref(3)).toBe("/reviews/new?branch=3");
  });

  it("round-trips through parsePositiveInt", () => {
    const branch = new URL(
      buildLeaveReviewHref(7),
      "http://x",
    ).searchParams.get("branch");
    expect(parsePositiveInt(branch ?? undefined)).toBe(7);
  });
});

describe("buildLeaveOrderReviewHref", () => {
  it("points to the form for that order", () => {
    expect(buildLeaveOrderReviewHref(12)).toBe("/reviews/new?order_id=12");
  });
});

describe("buildReviewsCanonicalPath", () => {
  const canonical = (params: { branch?: string; page?: string }) =>
    buildReviewsCanonicalPath(params, [2, 1]);

  it("gives other branches and later pages their own canonical", () => {
    expect(canonical({ branch: "1" })).toBe("/reviews?branch=1");
    expect(canonical({ branch: "1", page: "2" })).toBe(
      "/reviews?branch=1&page=2",
    );
    expect(canonical({ page: "2" })).toBe("/reviews?branch=2&page=2");
  });

  it("keeps one address for the default branch and unknown ones", () => {
    expect(canonical({})).toBe("/reviews");
    expect(canonical({ branch: "2" })).toBe("/reviews");
    expect(canonical({ branch: "999" })).toBe("/reviews");
    expect(buildReviewsCanonicalPath({ branch: "1" }, [])).toBe("/reviews");
  });
});

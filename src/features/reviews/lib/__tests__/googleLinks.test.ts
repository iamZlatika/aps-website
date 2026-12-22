import { describe, expect, it } from "vitest";

import { resolveGoogleReviewUrl } from "@/features/reviews/lib/googleLinks";

describe("resolveGoogleReviewUrl", () => {
  it("prefers the manual override over the place id", () => {
    expect(
      resolveGoogleReviewUrl({
        reviewUrl: "https://g.page/r/abc/review",
        googlePlaceId: "ChIJabc",
      }),
    ).toBe("https://g.page/r/abc/review");
  });

  it("builds an encoded link from the place id without an override", () => {
    expect(
      resolveGoogleReviewUrl({ reviewUrl: null, googlePlaceId: "a b&c" }),
    ).toBe("https://search.google.com/local/writereview?placeid=a%20b%26c");
  });

  it("yields nothing without either", () => {
    expect(
      resolveGoogleReviewUrl({ reviewUrl: "", googlePlaceId: null }),
    ).toBeNull();
    expect(
      resolveGoogleReviewUrl({ reviewUrl: undefined, googlePlaceId: "" }),
    ).toBeNull();
  });
});

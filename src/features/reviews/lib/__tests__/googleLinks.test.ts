import { describe, expect, it } from "vitest";

import {
  buildGoogleReviewsUrl,
  buildGoogleWriteReviewUrl,
  resolveGoogleLinks,
} from "@/features/reviews/lib/googleLinks";

describe("buildGoogleWriteReviewUrl", () => {
  it("builds google links from place id", () => {
    expect(buildGoogleWriteReviewUrl("ChIJabc")).toBe(
      "https://search.google.com/local/writereview?placeid=ChIJabc",
    );
  });

  it("url-encodes the place id", () => {
    expect(buildGoogleWriteReviewUrl("a b&c")).toBe(
      "https://search.google.com/local/writereview?placeid=a%20b%26c",
    );
  });

  it("returns null for a missing place id", () => {
    expect(buildGoogleWriteReviewUrl(null)).toBeNull();
    expect(buildGoogleWriteReviewUrl("")).toBeNull();
  });
});

describe("buildGoogleReviewsUrl", () => {
  it("builds the maps place url", () => {
    expect(buildGoogleReviewsUrl("ChIJabc")).toBe(
      "https://www.google.com/maps/place/?q=place_id:ChIJabc",
    );
  });

  it("url-encodes the place id", () => {
    expect(buildGoogleReviewsUrl("a b&c")).toBe(
      "https://www.google.com/maps/place/?q=place_id:a%20b%26c",
    );
  });

  it("returns null for a missing place id", () => {
    expect(buildGoogleReviewsUrl(null)).toBeNull();
    expect(buildGoogleReviewsUrl("")).toBeNull();
  });
});

describe("resolveGoogleLinks", () => {
  it("prefers the manual override over the place id", () => {
    expect(
      resolveGoogleLinks({
        reviewUrl: "https://g.page/r/abc/review",
        googlePlaceId: "ChIJabc",
      }),
    ).toEqual({
      viewUrl: "https://g.page/r/abc/review",
      writeUrl: "https://g.page/r/abc/review",
    });
  });

  it("falls back to the place id when there is no override", () => {
    expect(
      resolveGoogleLinks({ reviewUrl: null, googlePlaceId: "ChIJabc" }),
    ).toEqual({
      viewUrl: "https://www.google.com/maps/place/?q=place_id:ChIJabc",
      writeUrl: "https://search.google.com/local/writereview?placeid=ChIJabc",
    });
  });

  it("treats an empty override as unset and yields nothing without either", () => {
    expect(resolveGoogleLinks({ reviewUrl: "", googlePlaceId: null })).toEqual({
      viewUrl: null,
      writeUrl: null,
    });
  });
});

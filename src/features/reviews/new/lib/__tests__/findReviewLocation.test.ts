import { describe, expect, it } from "vitest";

import { findReviewLocationId } from "@/features/reviews/new/lib/findReviewLocation";
import { type LocationReviews } from "@/features/reviews/types";

const branch = (locationId: number, ids: number[]): LocationReviews => ({
  locationId,
  reviews: ids.map((id) => ({
    id,
    authorName: "Олена",
    authorBadge: "customer",
    rating: 5,
    text: "Дякую",
    publishedAt: "2026-12-22",
    device: null,
    reply: null,
  })),
  pagination: { page: 1, lastPage: 1, total: ids.length },
  summary: {
    average: 5,
    count: ids.length,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: ids.length },
  },
});

const submitted = { authorName: " Олена ", rating: 5, text: "Дякую\n" };

describe("findReviewLocationId", () => {
  it("finds the branch, ignoring outer spaces", () => {
    expect(
      findReviewLocationId([branch(2, []), branch(1, [7])], submitted),
    ).toBe(1);
  });

  it("takes the newest of identical reviews", () => {
    expect(
      findReviewLocationId([branch(2, [3]), branch(1, [9, 1])], submitted),
    ).toBe(1);
  });

  it("returns null when the review is not there", () => {
    expect(
      findReviewLocationId([branch(1, [7])], { ...submitted, rating: 4 }),
    ).toBeNull();
  });
});

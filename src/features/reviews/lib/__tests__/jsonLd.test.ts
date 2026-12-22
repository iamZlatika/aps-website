import { describe, expect, it } from "vitest";

import { buildReviewsJsonLd } from "@/features/reviews/lib/jsonLd";
import type { Review, ReviewsSummary } from "@/features/reviews/types";

function makeReview(overrides: Partial<Review> = {}): Review {
  return {
    id: 1,
    authorName: "Олена",
    authorBadge: "customer",
    rating: 5,
    text: "Все чудово",
    publishedAt: "2026-12-01T10:00:00+02:00",
    device: null,
    reply: null,
    ...overrides,
  };
}

function makeSummary(overrides: Partial<ReviewsSummary> = {}): ReviewsSummary {
  return {
    average: 0,
    count: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    ...overrides,
  };
}

describe("buildReviewsJsonLd", () => {
  it("builds aggregateRating only from rating-affecting reviews", () => {
    const result = buildReviewsJsonLd([
      {
        reviews: [
          makeReview({ id: 1, rating: 5 }),
          makeReview({ id: 2, rating: 4 }),
          makeReview({ id: 3, rating: 1, authorBadge: "visitor" }),
        ],
        summary: makeSummary({ average: 4.5, count: 2 }),
      },
    ]);

    expect(result?.["@type"]).toBe("ElectronicsStore");
    expect(result?.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: "4.5",
      reviewCount: 2,
    });
    expect(result?.review).toHaveLength(2);
  });

  it("combines branches into one weighted rating", () => {
    const result = buildReviewsJsonLd([
      {
        reviews: [makeReview({ id: 1 })],
        summary: makeSummary({ average: 5, count: 1 }),
      },
      {
        reviews: [makeReview({ id: 2, rating: 4 })],
        summary: makeSummary({ average: 4, count: 3 }),
      },
    ]);

    expect(result?.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: "4.3",
      reviewCount: 4,
    });
  });

  it("omits aggregateRating when nothing counts toward the rating", () => {
    const result = buildReviewsJsonLd([
      {
        reviews: [makeReview({ authorBadge: "visitor" })],
        summary: makeSummary({ average: 0, count: 0 }),
      },
      { reviews: [], summary: makeSummary() },
    ]);

    expect(result).toBeNull();
  });

  it("returns null when there are no reviews", () => {
    expect(
      buildReviewsJsonLd([{ reviews: [], summary: makeSummary() }]),
    ).toBeNull();
  });
});

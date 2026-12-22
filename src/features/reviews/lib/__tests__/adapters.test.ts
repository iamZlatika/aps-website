import { describe, expect, it } from "vitest";

import { type ReviewDto } from "@/features/reviews/api/dto";
import {
  mapReviewDtoToReview,
  mapReviewsResponseDto,
} from "@/features/reviews/lib/adapters";

const baseDto: ReviewDto = {
  id: 42,
  author_name: "Олена",
  author_badge: "regular_customer",
  rating: 5,
  text: "Поміняли екран за годину.",
  published_at: "2026-12-20T10:15:00.000000Z",
  device: null,
  reply: null,
};

describe("mapReviewDtoToReview", () => {
  it("maps plain fields to camelCase", () => {
    expect(mapReviewDtoToReview(baseDto)).toEqual({
      id: 42,
      authorName: "Олена",
      authorBadge: "regular_customer",
      rating: 5,
      text: "Поміняли екран за годину.",
      publishedAt: "2026-12-20T10:15:00.000000Z",
      device: null,
      reply: null,
    });
  });

  it("maps a review without device consent to device: null", () => {
    expect(mapReviewDtoToReview(baseDto).device).toBeNull();
  });

  it("maps a review with device consent to a camelCase device", () => {
    const review = mapReviewDtoToReview({
      ...baseDto,
      device: {
        device_type: "Смартфон",
        manufacturer: "Apple",
        device_model: "iPhone 13",
        issue_type: "Не вмикається",
      },
    });
    expect(review.device).toEqual({
      deviceType: "Смартфон",
      manufacturer: "Apple",
      deviceModel: "iPhone 13",
      issueType: "Не вмикається",
    });
  });

  it("maps a review without shop reply to reply: null", () => {
    expect(mapReviewDtoToReview(baseDto).reply).toBeNull();
  });

  it("maps shop reply into reply object", () => {
    const review = mapReviewDtoToReview({
      ...baseDto,
      reply: { text: "Дякуємо!", replied_at: "2026-12-21T09:00:00.000000Z" },
    });
    expect(review.reply).toEqual({
      text: "Дякуємо!",
      repliedAt: "2026-12-21T09:00:00.000000Z",
    });
  });
});

describe("mapReviewsResponseDto", () => {
  it("passes summary through untouched, without recomputing", () => {
    const summary = {
      average: 4.8,
      count: 37,
      distribution: { "1": 1, "2": 0, "3": 2, "4": 5, "5": 29 },
    };
    const result = mapReviewsResponseDto({
      data: [baseDto],
      meta: { current_page: 1, last_page: 4, total: 37 },
      summary,
    });
    expect(result.reviews).toHaveLength(1);
    expect(result.pagination).toEqual({ page: 1, lastPage: 4, total: 37 });
    expect(result.summary).toEqual({
      average: 4.8,
      count: 37,
      distribution: { 1: 1, 2: 0, 3: 2, 4: 5, 5: 29 },
    });
  });

  it("keeps summary independent of the visitor reviews in data", () => {
    const result = mapReviewsResponseDto({
      data: [baseDto, { ...baseDto, id: 43, author_badge: "visitor" }],
      meta: { current_page: 1, last_page: 1, total: 2 },
      summary: {
        average: 5,
        count: 1,
        distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 1 },
      },
    });
    expect(result.reviews).toHaveLength(2);
    expect(result.summary.count).toBe(1);
    expect(result.pagination.total).toBe(2);
  });
});

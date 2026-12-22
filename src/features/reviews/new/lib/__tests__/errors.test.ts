import { describe, expect, it } from "vitest";

import { getReviewErrorKey } from "@/features/reviews/new/lib/errors";
import { ApiError } from "@/shared/lib/errors/services";

describe("getReviewErrorKey", () => {
  it("maps each business 422 to its key", () => {
    expect(
      getReviewErrorKey(
        new ApiError(
          "A review for this order has already been submitted.",
          422,
        ),
      ),
    ).toBe("alreadyExists");
    expect(
      getReviewErrorKey(
        new ApiError("A review can only be left for a completed order.", 422),
      ),
    ).toBe("orderNotCompleted");
    expect(getReviewErrorKey(new ApiError("Order not found.", 422))).toBe(
      "pairNotMatched",
    );
  });

  it("maps a rate limit to tooManyRequests", () => {
    expect(getReviewErrorKey(new ApiError("Too Many Attempts.", 429))).toBe(
      "tooManyRequests",
    );
  });

  it("returns null for anything it does not know", () => {
    expect(getReviewErrorKey(new ApiError("Nope", 500))).toBeNull();
    expect(getReviewErrorKey(new ApiError("Other", 422))).toBeNull();
    expect(getReviewErrorKey(new Error("boom"))).toBeNull();
  });
});

import { describe, expect, it } from "vitest";

import { collectLoadedReviews } from "@/features/reviews/lib/service";
import { type LocationReviews } from "@/features/reviews/types";

const loaded: LocationReviews = {
  locationId: 1,
  reviews: [],
  pagination: { page: 1, lastPage: 1, total: 0 },
  summary: {
    average: 0,
    count: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  },
};
const error = new Error("timeout");

describe("collectLoadedReviews", () => {
  it("keeps the loaded branches when another one failed", () => {
    expect(
      collectLoadedReviews([
        { status: "rejected", reason: error },
        { status: "fulfilled", value: loaded },
      ]),
    ).toEqual([loaded]);
  });

  it("rethrows when every branch failed", () => {
    expect(() =>
      collectLoadedReviews([{ status: "rejected", reason: error }]),
    ).toThrow(error);
  });

  it("returns nothing when there are no branches", () => {
    expect(collectLoadedReviews([])).toEqual([]);
  });
});

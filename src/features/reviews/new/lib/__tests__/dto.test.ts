import { describe, expect, it } from "vitest";

import { ReviewOrderDtoSchema } from "@/features/reviews/new/api/dto";
import { mapReviewOrderDtoToReviewOrder } from "@/features/reviews/new/lib/adapters";

const dto = {
  order_number: "APS-2026-000123",
  location_id: 2,
  location_name: "Хортицький",
  device_type: "Смартфон",
  manufacturer: "Apple",
  device_model: "iPhone 13",
  issue_type: "Екран",
  has_review: false,
};

describe("ReviewOrderDtoSchema", () => {
  it("accepts an order that has no branch", () => {
    const parsed = ReviewOrderDtoSchema.safeParse({
      ...dto,
      location_id: null,
      location_name: null,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const order = mapReviewOrderDtoToReviewOrder(parsed.data);
      expect(order.locationId).toBeNull();
      expect(order.locationName).toBeNull();
    }
  });

  it("still accepts an order with a branch", () => {
    expect(ReviewOrderDtoSchema.safeParse(dto).success).toBe(true);
  });
});

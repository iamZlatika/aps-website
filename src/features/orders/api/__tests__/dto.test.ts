import { describe, expect, it } from "vitest";

import {
  OrderDetailDtoSchema,
  OrderListItemDtoSchema,
} from "@/features/orders/api/dto";

describe.each([
  ["list item", OrderListItemDtoSchema],
  ["detail", OrderDetailDtoSchema],
])("order %s review flags", (_name, schema) => {
  it.each(["can_review", "has_review"] as const)(
    "%s falls back to false when missing and keeps a sent value",
    (field) => {
      expect(schema.shape[field].parse(undefined)).toBe(false);
      expect(schema.shape[field].parse(true)).toBe(true);
    },
  );
});

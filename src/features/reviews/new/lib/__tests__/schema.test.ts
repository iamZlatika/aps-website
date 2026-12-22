import { describe, expect, it } from "vitest";

import {
  buildReviewPayload,
  createLookupSchema,
  createReviewSchema,
  REVIEW_AUTHOR_MAX,
  REVIEW_TEXT_MAX,
} from "@/features/reviews/new/lib/schema";

const valid = {
  authorName: "Олена",
  rating: 5,
  text: "Поміняли екран за годину.",
  locationId: null,
};

describe("createReviewSchema (with an order)", () => {
  const schema = createReviewSchema({ requiresLocation: false });

  it("accepts a complete review", () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });

  it("requires rating between 1 and 5", () => {
    for (const rating of [0, 6, -1, 3.5]) {
      expect(schema.safeParse({ ...valid, rating }).success).toBe(false);
    }
    for (const rating of [1, 2, 3, 4, 5]) {
      expect(schema.safeParse({ ...valid, rating }).success).toBe(true);
    }
  });

  it("defaults showsDevice to false when the customer did not tick it", () => {
    const result = schema.parse(valid);
    expect(result.showsDevice).toBe(false);
  });

  it("keeps showsDevice true only when explicitly given", () => {
    expect(schema.parse({ ...valid, showsDevice: true }).showsDevice).toBe(
      true,
    );
  });

  it("rejects empty or whitespace-only name and text", () => {
    expect(schema.safeParse({ ...valid, authorName: "   " }).success).toBe(
      false,
    );
    expect(schema.safeParse({ ...valid, text: "" }).success).toBe(false);
  });

  it("mirrors the backend length limits", () => {
    expect(
      schema.safeParse({
        ...valid,
        authorName: "a".repeat(REVIEW_AUTHOR_MAX),
      }).success,
    ).toBe(true);
    expect(
      schema.safeParse({
        ...valid,
        authorName: "a".repeat(REVIEW_AUTHOR_MAX + 1),
      }).success,
    ).toBe(false);
    expect(
      schema.safeParse({ ...valid, text: "a".repeat(REVIEW_TEXT_MAX) }).success,
    ).toBe(true);
    expect(
      schema.safeParse({ ...valid, text: "a".repeat(REVIEW_TEXT_MAX + 1) })
        .success,
    ).toBe(false);
  });

  it("does not ask for a location", () => {
    expect(schema.safeParse({ ...valid, locationId: null }).success).toBe(true);
  });
});

describe("createReviewSchema (without an order)", () => {
  const schema = createReviewSchema({ requiresLocation: true });

  it("requires location when there is no order", () => {
    const result = schema.safeParse({ ...valid, locationId: null });
    expect(result.success).toBe(false);
    expect(schema.safeParse({ ...valid, locationId: 2 }).success).toBe(true);
  });
});

describe("createLookupSchema", () => {
  const schema = createLookupSchema();

  it("requires order number and phone", () => {
    expect(
      schema.safeParse({ orderNumber: "APS-2026-000123", phone: "0671234567" })
        .success,
    ).toBe(true);
    expect(
      schema.safeParse({ orderNumber: "", phone: "0671234567" }).success,
    ).toBe(false);
    expect(
      schema.safeParse({ orderNumber: "APS-2026-000123", phone: "" }).success,
    ).toBe(false);
  });

  it("caps the phone at the 32 characters the backend accepts", () => {
    expect(
      schema.safeParse({ orderNumber: "APS-1", phone: "1".repeat(33) }).success,
    ).toBe(false);
  });
});

describe("buildReviewPayload", () => {
  const values = {
    authorName: " Олена ",
    rating: 4,
    text: " Дуже швидко. ",
    showsDevice: true,
    locationId: 2,
  };

  it("sends shows_device for the token path", () => {
    expect(buildReviewPayload({ kind: "token", token: "abc" }, values)).toEqual(
      {
        author_name: "Олена",
        rating: 4,
        text: "Дуже швидко.",
        shows_device: true,
      },
    );
  });

  it("adds order_number and phone for the lookup path", () => {
    expect(
      buildReviewPayload(
        { kind: "lookup", orderNumber: "APS-1", phone: "067" },
        values,
      ),
    ).toMatchObject({
      order_number: "APS-1",
      phone: "067",
      shows_device: true,
    });
  });

  it("adds order_id for the cabinet path", () => {
    expect(
      buildReviewPayload({ kind: "cabinet", orderId: 9 }, values),
    ).toMatchObject({ order_id: 9, shows_device: true });
  });

  it("never sends location_id on an order path unless asked to", () => {
    for (const source of [
      { kind: "token", token: "abc" },
      { kind: "lookup", orderNumber: "APS-1", phone: "067" },
      { kind: "cabinet", orderId: 9 },
    ] as const) {
      expect("location_id" in buildReviewPayload(source, values)).toBe(false);
    }
  });

  it("sends the chosen branch on an order path when it is the fallback", () => {
    expect(
      buildReviewPayload({ kind: "token", token: "abc" }, values, {
        sendLocation: true,
      }),
    ).toMatchObject({ location_id: 2, shows_device: true });
  });

  it("omits the fallback branch when none was chosen", () => {
    const payload = buildReviewPayload(
      { kind: "token", token: "abc" },
      { ...values, locationId: null },
      { sendLocation: true },
    );
    expect("location_id" in payload).toBe(false);
  });

  it("omits shows_device entirely on the order-less path", () => {
    const payload = buildReviewPayload({ kind: "street" }, values);
    expect(payload).toEqual({
      location_id: 2,
      author_name: "Олена",
      rating: 4,
      text: "Дуже швидко.",
    });
    expect("shows_device" in payload).toBe(false);
  });
});

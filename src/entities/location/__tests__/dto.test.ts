import { describe, expect, it } from "vitest";

import { LocationDtoSchema } from "@/entities/location/dto";

const googlePlaceId = LocationDtoSchema.shape.google_place_id;

describe("LocationDtoSchema google_place_id", () => {
  it("falls back to null when the backend does not send it yet", () => {
    expect(googlePlaceId.parse(undefined)).toBeNull();
  });

  it("keeps the value that was sent", () => {
    expect(googlePlaceId.parse("ChIJ123")).toBe("ChIJ123");
    expect(googlePlaceId.parse(null)).toBeNull();
  });
});

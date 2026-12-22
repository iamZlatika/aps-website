import { describe, expect, it } from "vitest";

import { serializeJsonLd } from "@/shared/lib/serializeJsonLd";

describe("serializeJsonLd", () => {
  it("does not let text close the script tag and keeps the data intact", () => {
    const jsonLd = { reviewBody: "</script><script>alert(1)</script><!--" };
    const serialized = serializeJsonLd(jsonLd);

    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(jsonLd);
  });
});

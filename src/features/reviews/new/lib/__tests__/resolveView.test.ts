import { describe, expect, it } from "vitest";

import {
  resolveView,
  type ViewState,
} from "@/features/reviews/new/lib/resolveView";

const base: ViewState = {
  thanks: null,
  hasToken: false,
  tokenStatus: "idle",
  tokenOrderHasReview: false,
  mode: "entry",
  hasActiveChoice: false,
  isAuthenticated: false,
  cabinetLoading: false,
  cabinetFailed: false,
  awaitingDeepLink: false,
};

const view = (patch: Partial<ViewState>) =>
  resolveView({ ...base, ...patch }).kind;

describe("resolveView", () => {
  it("shows the lookup form to an anonymous visitor by default", () => {
    expect(view({})).toBe("lookup");
  });

  it("thanks wins over everything else", () => {
    expect(
      view({ thanks: "published", hasToken: true, tokenStatus: "loading" }),
    ).toBe("thanks");
  });

  it("waits for the token order, then shows the form or the already-reviewed note", () => {
    expect(view({ hasToken: true, tokenStatus: "loading" })).toBe(
      "token-loading",
    );
    expect(view({ hasToken: true, tokenStatus: "ready" })).toBe("token-form");
    expect(
      view({ hasToken: true, tokenStatus: "ready", tokenOrderHasReview: true }),
    ).toBe("token-already");
  });

  it("falls through to the lookup form when the token is broken", () => {
    expect(view({ hasToken: true, tokenStatus: "error" })).toBe("lookup");
  });

  it("shows the street form in street mode, even with a chosen order", () => {
    expect(view({ mode: "street", hasActiveChoice: true })).toBe("street");
  });

  it("shows the review form once an order is chosen", () => {
    expect(view({ hasActiveChoice: true })).toBe("choice-form");
  });

  it("keeps showing the review form for a chosen order in lookup mode", () => {
    expect(view({ mode: "lookup", hasActiveChoice: true })).toBe("choice-form");
  });

  it("starts a signed-in customer in the cabinet picker", () => {
    expect(view({ isAuthenticated: true })).toBe("cabinet-picker");
  });

  it("lets a signed-in customer look up an order on another phone", () => {
    expect(view({ isAuthenticated: true, mode: "lookup" })).toBe("lookup");
  });

  it("falls back to the lookup form when the cabinet orders fail to load", () => {
    expect(view({ isAuthenticated: true, cabinetFailed: true })).toBe("lookup");
  });

  it("shows the loader while the cabinet orders load", () => {
    expect(view({ isAuthenticated: true, cabinetLoading: true })).toBe(
      "cabinet-loading",
    );
  });

  it("shows the loader while a deep link has not settled", () => {
    expect(view({ awaitingDeepLink: true })).toBe("cabinet-loading");
  });

  it("does not let a pending deep link hide thanks, token or a chosen order", () => {
    expect(view({ awaitingDeepLink: true, thanks: "pending" })).toBe("thanks");
    expect(view({ awaitingDeepLink: true, hasActiveChoice: true })).toBe(
      "choice-form",
    );
  });
});

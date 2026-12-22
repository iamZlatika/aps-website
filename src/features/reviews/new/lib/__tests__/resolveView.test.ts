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
  cabinetCount: 0,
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

  it("offers the cabinet picker to a signed-in customer with reviewable orders", () => {
    expect(view({ isAuthenticated: true, cabinetCount: 2 })).toBe(
      "cabinet-picker",
    );
  });

  it("skips the cabinet picker in lookup mode and without orders", () => {
    expect(
      view({ isAuthenticated: true, cabinetCount: 2, mode: "lookup" }),
    ).toBe("lookup");
    expect(view({ isAuthenticated: true, cabinetCount: 0 })).toBe("lookup");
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

import { type ThanksKind } from "@/features/reviews/new/ReviewThanks";

export type ViewMode = "entry" | "lookup" | "street";

export type ViewState = {
  thanks: ThanksKind | null;
  hasToken: boolean;
  tokenStatus: "idle" | "loading" | "ready" | "error";
  tokenOrderHasReview: boolean;
  mode: ViewMode;
  hasActiveChoice: boolean;
  isAuthenticated: boolean;
  cabinetLoading: boolean;
  /** The orders could not be loaded, e.g. the email is not confirmed yet. */
  cabinetFailed: boolean;
  awaitingDeepLink: boolean;
};

export type ResolvedView =
  | { kind: "thanks"; thanks: ThanksKind }
  | { kind: "token-loading" }
  | { kind: "token-already" }
  | { kind: "token-form" }
  | { kind: "street" }
  | { kind: "choice-form" }
  | { kind: "cabinet-picker" }
  | { kind: "cabinet-loading" }
  | { kind: "lookup" };

export function resolveView(state: ViewState): ResolvedView {
  if (state.thanks) return { kind: "thanks", thanks: state.thanks };

  if (state.hasToken) {
    if (state.tokenStatus === "loading") return { kind: "token-loading" };
    if (state.tokenStatus === "ready") {
      return state.tokenOrderHasReview
        ? { kind: "token-already" }
        : { kind: "token-form" };
    }
  }

  if (state.mode === "street") return { kind: "street" };
  if (state.hasActiveChoice) return { kind: "choice-form" };
  if (state.awaitingDeepLink) return { kind: "cabinet-loading" };

  // A signed-in customer starts from their own orders; the search by number and
  // phone is for an order on someone else's phone, or if the orders fail to load.
  const startsFromCabinet =
    state.isAuthenticated && !state.hasToken && !state.cabinetFailed;
  if (startsFromCabinet && state.mode === "entry") {
    return {
      kind: state.cabinetLoading ? "cabinet-loading" : "cabinet-picker",
    };
  }

  return { kind: "lookup" };
}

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
  cabinetCount: number;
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

  const inCabinetEntry =
    state.mode === "entry" && !state.hasToken && state.isAuthenticated;
  if (inCabinetEntry && state.cabinetCount > 0) {
    return { kind: "cabinet-picker" };
  }
  if (inCabinetEntry && state.cabinetLoading) {
    return { kind: "cabinet-loading" };
  }

  return { kind: "lookup" };
}

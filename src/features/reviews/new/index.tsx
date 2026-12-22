"use client";

import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";

import { useCustomerAuth } from "@/features/auth/hooks/useCustomerAuth";
import { type OrderListItem } from "@/features/orders/types";
import { CabinetOrderPicker } from "@/features/reviews/new/CabinetOrderPicker";
import {
  useReviewableOrders,
  useReviewOrder,
} from "@/features/reviews/new/hooks";
import {
  resolveView,
  type ViewMode,
} from "@/features/reviews/new/lib/resolveView";
import {
  type LookupFormValues,
  type ReviewFormValues,
  type ReviewSource,
} from "@/features/reviews/new/lib/schema";
import { OrderLookupForm } from "@/features/reviews/new/OrderLookupForm";
import { ReviewForm } from "@/features/reviews/new/ReviewForm";
import {
  ReviewThanks,
  type ThanksKind,
} from "@/features/reviews/new/ReviewThanks";
import { type ReviewOrder } from "@/features/reviews/new/types";
import { WebsiteLoader } from "@/widgets/site-shell/Loader";

type Chosen = {
  source: ReviewSource;
  label: string;
  device: string | null;
} | null;

type ActiveChoice = NonNullable<Chosen>;

const linkClass =
  "text-left text-[13.5px] text-ws-ink-soft underline underline-offset-2 hover:text-ws-ink";

const subscribeNoop = () => () => {};

const joinDevice = (parts: string[]) => parts.filter(Boolean).join(" ");

interface ReviewsNewPageProps {
  orderToken: string | null;
  preselectedOrderId: number | null;
  preselectedLocationId: number | null;
}

const ReviewsNewPage = ({
  orderToken,
  preselectedOrderId,
  preselectedLocationId,
}: ReviewsNewPageProps) => {
  const t = useTranslations("reviewForm");
  const { isAuthenticated } = useCustomerAuth();

  const orderQuery = useReviewOrder(orderToken);
  const cabinetQuery = useReviewableOrders(isAuthenticated && !orderToken);

  const [view, setView] = useState<ViewMode>("entry");
  const [draft, setDraft] = useState<ReviewFormValues | null>(null);
  const [chosen, setChosen] = useState<Chosen>(null);
  const [lookup, setLookup] = useState<LookupFormValues | null>(null);
  const [thanks, setThanks] = useState<ThanksKind | null>(null);
  const [preselectDismissed, setPreselectDismissed] = useState(false);

  const reset = (next: ViewMode) => {
    setChosen(null);
    setPreselectDismissed(true);
    setView(next);
  };

  const toCabinetChoice = (order: OrderListItem): Chosen => ({
    source: { kind: "cabinet", orderId: order.id },
    label: order.orderNumber,
    device: joinDevice([
      order.deviceType,
      order.manufacturer,
      order.deviceModel,
    ]),
  });

  const pickCabinetOrder = (order: OrderListItem) =>
    setChosen(toCabinetChoice(order));

  const preselected =
    !preselectDismissed && !orderToken && preselectedOrderId !== null
      ? cabinetQuery.data?.find((order) => order.id === preselectedOrderId)
      : undefined;
  const activeChoice =
    chosen ?? (preselected ? toCabinetChoice(preselected) : null);

  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const awaitingDeepLink =
    !orderToken &&
    preselectedOrderId !== null &&
    !preselectDismissed &&
    (!isHydrated || (isAuthenticated && cabinetQuery.isLoading));

  const renderSummary = (
    label: string,
    device: string | null,
    issue?: string,
  ) => (
    <div className="rounded-[14px] border border-ws-line bg-[rgba(255,255,255,0.02)] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-ws-ink-mute">
        {t("repaired")}
      </p>
      <p className="mt-2 text-[13px] font-semibold tabular-nums text-ws-ink">
        {t("repairedOrder", { number: label })}
      </p>
      {device && <p className="mt-1 text-sm text-ws-ink-soft">{device}</p>}
      {issue && <p className="mt-1 text-[13px] text-ws-ink-mute">{issue}</p>}
    </div>
  );

  const loader = (label: string) => (
    <div className="flex justify-center py-10" aria-label={label}>
      <WebsiteLoader />
    </div>
  );

  const backTo = (next: ViewMode, label: string) => (
    <button type="button" className={linkClass} onClick={() => reset(next)}>
      {label}
    </button>
  );

  const resolved = resolveView({
    thanks,
    hasToken: orderToken !== null,
    tokenStatus: orderQuery.isLoading
      ? "loading"
      : orderQuery.data
        ? "ready"
        : "error",
    tokenOrderHasReview: orderQuery.data?.hasReview ?? false,
    mode: view,
    hasActiveChoice: activeChoice !== null,
    isAuthenticated,
    cabinetLoading: cabinetQuery.isLoading,
    cabinetCount: cabinetQuery.data?.length ?? 0,
    awaitingDeepLink,
  });

  const renderContent = () => {
    switch (resolved.kind) {
      case "thanks":
        return <ReviewThanks kind={resolved.thanks} />;

      case "token-loading":
        return loader(t("loading"));

      case "token-already":
        return <ReviewThanks kind="already" />;

      case "token-form": {
        const order = orderQuery.data as ReviewOrder;
        return (
          <ReviewForm
            source={{ kind: "token", token: orderToken as string }}
            askLocation={order.locationId === null}
            summary={renderSummary(
              order.orderNumber,
              joinDevice([
                order.deviceType,
                order.manufacturer,
                order.deviceModel,
              ]),
              order.issueType,
            )}
            onSubmitted={setThanks}
          />
        );
      }

      case "street":
        return (
          <ReviewForm
            source={{ kind: "street" }}
            defaultValues={{
              ...(preselectedLocationId !== null && {
                locationId: preselectedLocationId,
              }),
              ...draft,
            }}
            onSubmitted={setThanks}
            footer={backTo("lookup", t("change.toLookup"))}
          />
        );

      case "choice-form":
        return (
          <ReviewForm
            source={(activeChoice as ActiveChoice).source}
            summary={renderSummary(
              (activeChoice as ActiveChoice).label,
              (activeChoice as ActiveChoice).device,
            )}
            defaultValues={draft ?? undefined}
            onSubmitted={setThanks}
            onPairMismatch={(values) => {
              setDraft(values);
              reset("lookup");
            }}
            footer={backTo("entry", t("change.toOrder"))}
          />
        );

      case "cabinet-picker":
        return (
          <div className="flex flex-col gap-5">
            <CabinetOrderPicker
              orders={cabinetQuery.data ?? []}
              onPick={pickCabinetOrder}
            />
            <button
              type="button"
              className={linkClass}
              onClick={() => setView("lookup")}
            >
              {t("cabinet.other")}
            </button>
            <button
              type="button"
              className={linkClass}
              onClick={() => setView("street")}
            >
              {t("lookup.aboutService")}
            </button>
          </div>
        );

      case "cabinet-loading":
        return loader(t("cabinet.loading"));

      case "lookup":
        return (
          <div className="flex flex-col gap-5">
            {orderToken && orderQuery.isError && (
              <p role="alert" className="text-sm text-ws-red-bright">
                {t("lookup.tokenInvalid")}
              </p>
            )}
            {isAuthenticated &&
              !orderToken &&
              cabinetQuery.data?.length === 0 && (
                <p className="text-sm text-ws-ink-soft">{t("cabinet.empty")}</p>
              )}
            <OrderLookupForm
              defaultValues={lookup ?? undefined}
              onSubmit={(values) => {
                setLookup(values);
                setChosen({
                  source: {
                    kind: "lookup",
                    orderNumber: values.orderNumber,
                    phone: values.phone,
                  },
                  label: values.orderNumber,
                  device: null,
                });
              }}
            />
            <button
              type="button"
              className={linkClass}
              onClick={() => setView("street")}
            >
              {t("lookup.aboutService")}
            </button>
          </div>
        );
    }
  };

  return (
    <section className="ws-section" aria-labelledby="review-new-heading">
      <div className="ws-wrap">
        <div className="mx-auto flex max-w-[640px] flex-col gap-8">
          <header>
            <p className="ws-section-eyebrow">{t("eyebrow")}</p>
            <h1 id="review-new-heading" className="ws-section-title">
              {t("heading")} <strong>{t("headingBold")}</strong>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ws-ink-soft">
              {t("intro")}
            </p>
          </header>
          {renderContent()}
        </div>
      </div>
    </section>
  );
};

export default ReviewsNewPage;

"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { CUSTOMER_ACCOUNT_LINKS } from "@/features/account/navigation";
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
import { useIsHydrated } from "@/shared/hooks/useIsHydrated";
import { cn } from "@/shared/lib/utils";
import { WebsiteLoader } from "@/widgets/site-shell/Loader";

type Chosen = {
  source: ReviewSource;
  label: string;
  device: string | null;
} | null;

type ActiveChoice = NonNullable<Chosen>;

const linkClass =
  "text-left text-[13.5px] text-ws-ink-soft underline underline-offset-2 hover:text-ws-ink";

const backLinkClass = cn(
  linkClass,
  "inline-flex items-center gap-1.5 self-start",
);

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
  const [reviewLocationId, setReviewLocationId] = useState<number | null>(null);
  const [preselectDismissed, setPreselectDismissed] = useState(false);

  const finish = (kind: ThanksKind, locationId: number | null = null) => {
    setReviewLocationId(locationId);
    setThanks(kind);
  };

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

  const isHydrated = useIsHydrated();
  const awaitingDeepLink =
    !orderToken &&
    preselectedOrderId !== null &&
    !preselectDismissed &&
    (!isHydrated || (isAuthenticated && cabinetQuery.isLoading));

  const loader = (label: string) => (
    <div className="flex justify-center py-10" aria-label={label}>
      <WebsiteLoader />
    </div>
  );

  const backIcon = (
    <ChevronLeft className="size-[15px] shrink-0" aria-hidden="true" />
  );

  const hasCabinet = isAuthenticated && !orderToken && !cabinetQuery.isError;
  const hasReviewableOrders = (cabinetQuery.data?.length ?? 0) > 0;

  const backTo = (next: ViewMode, label: string) => (
    <button type="button" className={backLinkClass} onClick={() => reset(next)}>
      {backIcon}
      {label}
    </button>
  );

  // Came straight from an order in the cabinet: "back" is the orders list.
  const choiceFooter =
    chosen === null ? (
      <Link href={CUSTOMER_ACCOUNT_LINKS.root()} className={backLinkClass}>
        {backIcon}
        {t("change.toCabinet")}
      </Link>
    ) : (
      backTo("entry", t("change.toOrder"))
    );

  const streetFooter = hasCabinet
    ? hasReviewableOrders && backTo("entry", t("change.toOrders"))
    : backTo("lookup", t("change.toLookup"));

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
    cabinetFailed: cabinetQuery.isError,
    awaitingDeepLink,
  });

  const renderContent = () => {
    switch (resolved.kind) {
      case "thanks":
        return (
          <ReviewThanks kind={resolved.thanks} locationId={reviewLocationId} />
        );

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
            summary={{
              label: order.orderNumber,
              device: joinDevice([
                order.deviceType,
                order.manufacturer,
                order.deviceModel,
              ]),
              issue: order.issueType,
            }}
            onSubmitted={finish}
          />
        );
      }

      case "street":
        return (
          <ReviewForm
            source={{ kind: "street" }}
            defaultValues={{
              ...draft,
              locationId: draft?.locationId ?? preselectedLocationId,
            }}
            onSubmitted={finish}
            footer={streetFooter}
          />
        );

      case "choice-form":
        return (
          <ReviewForm
            source={(activeChoice as ActiveChoice).source}
            summary={activeChoice as ActiveChoice}
            defaultValues={draft ?? undefined}
            onSubmitted={finish}
            onPairMismatch={(values) => {
              setDraft(values);
              reset("lookup");
            }}
            footer={choiceFooter}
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
              {t("cabinet.otherPhone")}
            </button>
            <button
              type="button"
              className={linkClass}
              onClick={() => setView("street")}
            >
              {t("cabinet.aboutService")}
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
            {hasCabinet ? (
              backTo("entry", t("change.toMyOrders"))
            ) : (
              <button
                type="button"
                className={linkClass}
                onClick={() => setView("street")}
              >
                {t("lookup.aboutService")}
              </button>
            )}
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

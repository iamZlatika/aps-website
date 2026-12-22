import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { type OrderDetail } from "@/features/orders/types";
import { buildLeaveOrderReviewHref } from "@/features/reviews/lib/reviewsHref";

interface OrderReviewActionProps {
  order: Pick<OrderDetail, "id" | "canReview" | "hasReview">;
}

/** Sits above the payments on mobile and below them in the desktop column. */
export const OrderReviewAction = ({ order }: OrderReviewActionProps) => {
  const t = useTranslations("cabinet");

  if (order.canReview) {
    return (
      <Link
        href={buildLeaveOrderReviewHref(order.id)}
        className="ws-btn ws-btn-primary w-full justify-center text-center no-underline min-[901px]:order-last"
      >
        {t("reviewLeave")}
      </Link>
    );
  }

  if (order.hasReview) {
    return (
      <p className="m-0 flex w-full items-center justify-center gap-2.5 rounded-full border border-ws-green/50 bg-ws-green/15 px-5 py-3.5 text-base font-semibold text-ws-ink min-[901px]:order-last">
        <CircleCheck
          className="size-[22px] shrink-0 text-ws-green"
          aria-hidden="true"
        />
        {t("reviewLeft")}
      </p>
    );
  }

  return null;
};

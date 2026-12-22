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
      <p className="m-0 text-center text-[13.5px] text-ws-ink-mute min-[901px]:order-last">
        {t("reviewLeft")}
      </p>
    );
  }

  return null;
};

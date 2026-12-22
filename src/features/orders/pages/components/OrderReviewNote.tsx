import Link from "next/link";
import { useTranslations } from "next-intl";

import { type OrderDetail } from "@/features/orders/types";

interface OrderReviewNoteProps {
  order: Pick<OrderDetail, "canReview" | "hasReview">;
}

export const OrderReviewNote = ({ order }: OrderReviewNoteProps) => {
  const t = useTranslations("cabinet");

  if (order.canReview) {
    return (
      <p className="m-0 text-[13.5px] text-ws-ink-soft">
        <Link
          href="/reviews/new"
          className="underline underline-offset-2 transition-colors duration-150 hover:text-ws-ember-bright"
        >
          {t("reviewLeave")}
        </Link>
      </p>
    );
  }

  if (order.hasReview) {
    return (
      <p className="m-0 text-[13.5px] text-ws-ink-mute">{t("reviewLeft")}</p>
    );
  }

  return null;
};

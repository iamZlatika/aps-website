import Link from "next/link";
import { useTranslations } from "next-intl";

import { buildReviewsHref } from "@/features/reviews/lib/reviewsHref";
import { WEBSITE_ROUTES } from "@/widgets/site-shell/routes";

export type ThanksKind = "published" | "pending" | "already";

interface ReviewThanksProps {
  kind: ThanksKind;
  /** The branch of the review, so the link opens the right tab. */
  locationId?: number | null;
}

export const ReviewThanks = ({ kind, locationId }: ReviewThanksProps) => {
  const t = useTranslations("reviewForm.thanks");

  const title =
    kind === "already"
      ? t("alreadyTitle")
      : kind === "pending"
        ? t("pendingTitle")
        : t("title");
  const text =
    kind === "already"
      ? t("alreadyText")
      : kind === "pending"
        ? t("pendingText")
        : t("text");

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-[18px] border border-ws-line bg-[rgba(255,255,255,0.02)] p-6"
    >
      <h2 className="text-[20px] font-semibold text-ws-ink">{title}</h2>
      <p className="text-sm leading-relaxed text-ws-ink-soft">{text}</p>
      <Link
        href={
          locationId ? buildReviewsHref(locationId) : WEBSITE_ROUTES.reviews
        }
        className="ws-btn ws-btn-primary mt-2 w-fit justify-center"
      >
        {t("toReviews")}
      </Link>
    </div>
  );
};

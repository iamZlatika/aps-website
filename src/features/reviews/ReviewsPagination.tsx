import Link from "next/link";
import { useTranslations } from "next-intl";

import { buildReviewsHref } from "@/features/reviews/lib/reviewsHref";
import { type ReviewsPagination as Pagination } from "@/features/reviews/types";

interface ReviewsPaginationProps {
  locationId: number;
  pagination: Pagination;
}

const linkClass =
  "rounded-[10px] border border-ws-line px-4 py-2 text-sm font-semibold text-ws-ink-soft no-underline transition-colors hover:text-ws-ink";

export const ReviewsPagination = ({
  locationId,
  pagination,
}: ReviewsPaginationProps) => {
  const t = useTranslations();
  const { page, lastPage } = pagination;

  if (lastPage <= 1) return null;

  return (
    <nav
      aria-label={t("reviews.paginationLabel")}
      className="mt-6 flex items-center justify-between gap-3"
    >
      {page > 1 ? (
        <Link
          rel="prev"
          href={buildReviewsHref(locationId, page - 1)}
          className={linkClass}
        >
          {t("reviews.prevPage")}
        </Link>
      ) : (
        <span />
      )}
      <span className="text-ws-sm text-ws-ink-mute">
        {t("reviews.pageOf", { page, total: lastPage })}
      </span>
      {page < lastPage ? (
        <Link
          rel="next"
          href={buildReviewsHref(locationId, page + 1)}
          className={linkClass}
        >
          {t("reviews.nextPage")}
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
};

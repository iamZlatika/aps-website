import Link from "next/link";
import { useTranslations } from "next-intl";

import { type Location } from "@/entities/location/types";
import { GoogleSpinnerIcon } from "@/features/reviews/GoogleSpinnerIcon";
import {
  buildGoogleReviewsUrl,
  buildGoogleWriteReviewUrl,
} from "@/features/reviews/lib/googleLinks";
import { type ReviewsSummary } from "@/features/reviews/types";
import { useLocalize } from "@/shared/hooks/useLocalize";
import { WEBSITE_ROUTES } from "@/widgets/site-shell/routes";

const STARS = [5, 4, 3, 2, 1] as const;
const LEAVE_REVIEW_HREF = `${WEBSITE_ROUTES.reviews}/new`;

interface ReviewsAsideProps {
  activeLocation: Location;
  summary: ReviewsSummary;
  total: number;
}

export const ReviewsAside = ({
  activeLocation,
  summary,
  total,
}: ReviewsAsideProps) => {
  const t = useTranslations();
  const localize = useLocalize();
  const { average, count, distribution } = summary;
  const hasScore = count > 0;
  const isEmpty = total === 0;
  const googleReviewsUrl = buildGoogleReviewsUrl(activeLocation.googlePlaceId);
  const googleWriteUrl = buildGoogleWriteReviewUrl(
    activeLocation.googlePlaceId,
  );
  const address = localize(activeLocation.addressRu, activeLocation.addressUa);

  return (
    <aside className="ws-rv3-aside">
      <p className="ws-section-eyebrow">{t("reviews.eyebrow")}</p>
      <h1 id="reviews-heading">
        {t("reviews.heading")} <strong>{t("reviews.headingBold")}</strong>
      </h1>

      <div className="flex flex-col gap-4 rounded-[18px] border border-ws-line bg-[rgba(255,255,255,0.02)] p-6">
        {hasScore ? (
          <>
            <div className="flex items-center gap-4">
              <div className="text-[44px] font-semibold leading-none tracking-tight text-ws-ink">
                {average.toFixed(1)}
              </div>
              <div className="text-xs leading-relaxed text-ws-ink-mute">
                <b className="mb-0.5 block text-[13.5px] font-semibold text-ws-ink">
                  {t("reviews.scoreLabel")}
                </b>
                {address} · {t("reviews.reviewsCount", { count })}
              </div>
            </div>

            <div
              className="flex gap-[3px] text-lg leading-none"
              aria-hidden="true"
            >
              {Array.from({ length: 5 }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < Math.round(average)
                      ? "text-yellow-400"
                      : "text-ws-ink-mute opacity-35"
                  }
                >
                  ★
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-[7px] border-t border-ws-line-soft pt-4">
              {STARS.map((star) => {
                const pct = Math.round((distribution[star] / count) * 100);

                return (
                  <div
                    key={star}
                    className="flex items-center gap-2.5 text-[11px] text-ws-ink-mute"
                  >
                    <span className="w-2.5 text-right font-semibold tabular-nums text-ws-ink-soft">
                      {star}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ws-line">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-ws-ember to-ws-ember-bright"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right tabular-nums">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          isEmpty && (
            <div className="text-sm leading-relaxed text-ws-ink-soft">
              <b className="mb-1 block text-[15px] font-semibold text-ws-ink">
                {t("reviews.firstTitle")}
              </b>
              {t("reviews.firstText", { address })}
            </div>
          )
        )}

        <Link
          href={LEAVE_REVIEW_HREF}
          className="ws-reviews-cta flex transform-gpu items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-ws-ember-bright to-ws-ember px-5 py-3.5 text-sm font-semibold no-underline shadow-[0_12px_30px_-12px_rgba(238,122,58,0.5)] transition-transform hover:-translate-y-px"
        >
          {t("reviews.leaveReview")}
        </Link>

        {(googleReviewsUrl || googleWriteUrl) && (
          <div className="flex flex-col gap-2 border-t border-ws-line-soft pt-4 text-xs text-ws-ink-mute">
            <span className="flex items-center gap-2">
              <GoogleSpinnerIcon
                className="h-[14px] w-[14px] shrink-0"
                strokeWidth={6}
              />
              {t("reviews.googleTitle")}
            </span>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {googleReviewsUrl && (
                <a
                  href={googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ws-ink-soft underline-offset-2 hover:text-ws-ink hover:underline"
                >
                  {t("reviews.googleView")}
                </a>
              )}
              {googleWriteUrl && (
                <a
                  href={googleWriteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ws-ink-soft underline-offset-2 hover:text-ws-ink hover:underline"
                >
                  {t("reviews.googleWrite")}
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

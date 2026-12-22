import { useTranslations } from "next-intl";

import { getAvatarColor } from "@/features/reviews/lib/service";
import { type Review } from "@/features/reviews/types";
import { getInitial } from "@/shared/lib/format";
import { formatDate } from "@/shared/lib/utils";

interface ReviewCardProps {
  review: Review;
}

export const ReviewCard = ({ review }: ReviewCardProps) => {
  const t = useTranslations();
  const color = getAvatarColor(review.authorName);
  const initial = getInitial(review.authorName);
  const date = formatDate(review.publishedAt);
  const replyDate = review.reply ? formatDate(review.reply.repliedAt) : null;
  const deviceLine = review.device
    ? [
        [review.device.manufacturer, review.device.deviceModel]
          .filter(Boolean)
          .join(" "),
        review.device.issueType,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <article className="mb-[18px] break-inside-avoid rounded-[16px] border border-ws-line bg-[rgba(255,255,255,0.022)] p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ws-ink-mute">
      <div className="mb-3 flex items-center gap-3">
        <div
          className="flex h-[42px] w-[42px] flex-shrink-0 select-none items-center justify-center rounded-full text-base font-semibold text-white"
          style={{ background: color }}
          aria-hidden="true"
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-[3px] truncate text-[14.5px] font-semibold leading-tight text-ws-ink">
            {review.authorName}
          </div>
          <div className="text-[10.5px] uppercase tracking-[0.05em] text-ws-ink-mute">
            {date ?? "—"}
          </div>
        </div>
        <span className="flex-shrink-0 rounded-full border border-ws-line px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-ws-ink-soft">
          {t(`reviews.badge.${review.authorBadge}`)}
        </span>
      </div>
      <div
        className="mb-2.5 flex gap-[2px] text-sm"
        aria-label={`${review.rating} / 5`}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <span
            key={i}
            className={
              i < review.rating
                ? "text-yellow-400"
                : "text-ws-ink-mute opacity-35"
            }
          >
            ★
          </span>
        ))}
      </div>
      <p className="whitespace-pre-line break-words text-sm leading-[1.6] text-ws-ink-soft">
        {review.text}
      </p>
      {deviceLine && (
        <p className="mt-3 text-[12.5px] text-ws-ink-mute">{deviceLine}</p>
      )}
      {review.reply && (
        <div className="mt-4 rounded-xl border border-ws-line-soft bg-[rgba(255,255,255,0.03)] p-4">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.05em] text-ws-ink-mute">
            <span className="font-semibold text-ws-ember">
              {t("reviews.replySignature")}
            </span>
            {replyDate && <span>{replyDate}</span>}
          </div>
          <p className="whitespace-pre-line break-words text-[13.5px] leading-[1.6] text-ws-ink-soft">
            {review.reply.text}
          </p>
        </div>
      )}
    </article>
  );
};

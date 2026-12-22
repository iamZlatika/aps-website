import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";

import { type ReviewSummary } from "@/features/reviews/new/types";
import { cn } from "@/shared/lib/utils";

interface ReviewOrderSummaryProps {
  summary: ReviewSummary;
  /** The state of the "show the device" checkbox below. */
  showsDevice: boolean;
}

export const ReviewOrderSummary = ({
  summary,
  showsDevice,
}: ReviewOrderSummaryProps) => {
  const t = useTranslations("reviewForm");
  const VisibilityIcon = showsDevice ? Eye : EyeOff;

  return (
    <div className="rounded-[14px] border border-ws-line bg-[rgba(255,255,255,0.02)] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-ws-ink-mute">
        {t("repaired")}
      </p>
      <p className="mt-2 text-[13px] font-semibold tabular-nums text-ws-ink">
        {t("repairedOrder", { number: summary.label })}
      </p>
      {summary.device && (
        <p className="mt-1 text-sm text-ws-ink-soft">{summary.device}</p>
      )}
      {summary.issue && (
        <p className="mt-1 text-[13px] text-ws-ink-mute">{summary.issue}</p>
      )}
      <p
        role="status"
        className={cn(
          "mt-3 flex items-center gap-2 border-t border-ws-line-soft pt-3 text-[13px] font-medium",
          showsDevice ? "text-ws-ember-bright" : "text-ws-ink-mute",
        )}
      >
        <VisibilityIcon className="size-4 shrink-0" aria-hidden="true" />
        {t(showsDevice ? "deviceShown" : "deviceHidden")}
      </p>
    </div>
  );
};

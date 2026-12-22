import Link from "next/link";

import { type Location } from "@/entities/location/types";
import { buildReviewsHref } from "@/features/reviews/lib/reviewsHref";
import { PinIcon } from "@/shared/components/icons/PinIcon";
import { useLocalize } from "@/shared/hooks/useLocalize";
import { cn } from "@/shared/lib/utils";

interface ReviewBranchTabsProps {
  locations: Location[];
  reviewCounts: Map<number, number>;
  activeLocationId: number;
}

export const ReviewBranchTabs = ({
  locations,
  reviewCounts,
  activeLocationId,
}: ReviewBranchTabsProps) => {
  const localize = useLocalize();

  return (
    <nav className="ws-review-tabs mb-5 flex w-fit max-w-full gap-1.5 rounded-[14px] border border-ws-line p-[5px]">
      {locations.map((location) => {
        const isActive = location.id === activeLocationId;
        const street = localize(location.streetRu, location.streetUa);

        return (
          <Link
            key={location.id}
            href={buildReviewsHref(location.id)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-[9px] whitespace-nowrap rounded-[10px] px-[18px] py-[11px] text-sm font-semibold no-underline transition-colors",
              isActive
                ? "bg-ws-cream text-ws-bg"
                : "text-ws-ink-soft hover:text-ws-ink",
            )}
          >
            <PinIcon className="h-[15px] w-[15px] shrink-0" />
            {street}, {location.building}
            {reviewCounts.has(location.id) && (
              <span className="text-[11px] font-semibold opacity-70">
                · {reviewCounts.get(location.id)}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};

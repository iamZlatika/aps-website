import { useTranslations } from "next-intl";

import { type Location } from "@/entities/location/types";
import { ReviewBranchNote } from "@/features/reviews/ReviewBranchNote";
import { ReviewBranchTabs } from "@/features/reviews/ReviewBranchTabs";
import { ReviewCard } from "@/features/reviews/ReviewCard";
import { ReviewsAside } from "@/features/reviews/ReviewsAside";
import { ReviewsPagination } from "@/features/reviews/ReviewsPagination";
import { type LocationReviews } from "@/features/reviews/types";
import { useLocalize } from "@/shared/hooks/useLocalize";

interface ReviewsContentProps {
  locations: Location[];
  allReviews: LocationReviews[];
  activeLocationId: number;
}

export const ReviewsContent = ({
  locations,
  allReviews,
  activeLocationId,
}: ReviewsContentProps) => {
  const t = useTranslations();
  const localize = useLocalize();

  if (locations.length === 0) {
    return null;
  }

  const activeLocation =
    locations.find((location) => location.id === activeLocationId) ??
    locations[0];
  const activeEntry = allReviews.find(
    (entry) => entry.locationId === activeLocation.id,
  );
  const activeReviews = activeEntry?.reviews ?? [];
  const reviewCounts = new Map(
    allReviews.map((entry) => [entry.locationId, entry.pagination.total]),
  );
  const activeAddress = localize(
    activeLocation.addressRu,
    activeLocation.addressUa,
  );

  return (
    <div className="ws-rv3">
      {activeEntry && (
        <ReviewsAside
          activeLocation={activeLocation}
          summary={activeEntry.summary}
          total={activeEntry.pagination.total}
        />
      )}
      <div className="min-w-0">
        <ReviewBranchTabs
          locations={locations}
          reviewCounts={reviewCounts}
          activeLocationId={activeLocation.id}
        />
        <ReviewBranchNote address={activeAddress} />
        <div className="ws-rv3-wall">
          {activeReviews.length > 0 ? (
            activeReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))
          ) : (
            <p className="text-ws-sm text-ws-ink-mute">
              {t(activeEntry ? "reviews.empty" : "reviews.unavailable")}
            </p>
          )}
        </div>
        {activeEntry && (
          <ReviewsPagination
            locationId={activeLocation.id}
            pagination={activeEntry.pagination}
          />
        )}
      </div>
    </div>
  );
};

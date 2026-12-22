import { redirect } from "next/navigation";

import { locationsServerApi } from "@/features/locations/api/server";
import { reviewsServerApi } from "@/features/reviews/api/server";
import { buildReviewsJsonLd } from "@/features/reviews/lib/jsonLd";
import {
  buildReviewsHref,
  parsePositiveInt,
} from "@/features/reviews/lib/reviewsHref";
import { collectLoadedReviews } from "@/features/reviews/lib/service";
import { ReviewsContent } from "@/features/reviews/ReviewsContent";
import { serializeJsonLd } from "@/shared/lib/serializeJsonLd";

export type ReviewsSearchParams = {
  branch?: string;
  page?: string;
};

interface ReviewsPageProps {
  searchParams: Promise<ReviewsSearchParams>;
}

const ReviewsPage = async ({ searchParams }: ReviewsPageProps) => {
  const params = await searchParams;
  const locations = await locationsServerApi.getLocationsInfo();
  const requestedBranchId = parsePositiveInt(params.branch);
  const activeLocation =
    locations.find((location) => location.id === requestedBranchId) ??
    locations[0];
  const requestedPage = parsePositiveInt(params.page) ?? 1;

  const results = await Promise.allSettled(
    locations.map(async (location) => ({
      locationId: location.id,
      ...(await reviewsServerApi.getReviews(
        location.id,
        location.id === activeLocation.id ? requestedPage : 1,
      )),
    })),
  );
  const allReviews = collectLoadedReviews(results);

  const activeEntry = allReviews.find(
    (entry) => entry.locationId === activeLocation?.id,
  );
  if (
    activeEntry &&
    requestedPage > Math.max(activeEntry.pagination.lastPage, 1)
  ) {
    redirect(
      buildReviewsHref(
        activeLocation.id,
        Math.max(activeEntry.pagination.lastPage, 1),
      ),
    );
  }

  const reviewsJsonLd = buildReviewsJsonLd(allReviews);

  return (
    <section
      className="ws-section ws-reviews-section"
      aria-labelledby="reviews-heading"
    >
      <div className="ws-wrap">
        {reviewsJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(reviewsJsonLd) }}
          />
        )}
        <ReviewsContent
          locations={locations}
          allReviews={allReviews}
          activeLocationId={activeLocation?.id ?? 0}
        />
      </div>
    </section>
  );
};

export default ReviewsPage;

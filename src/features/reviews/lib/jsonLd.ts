import type { Review, ReviewsSummary } from "@/features/reviews/types";

const SITE_NAME = "APS Service";
const MAX_REVIEW_NODES = 20;

export type JsonLdLocationReviews = {
  reviews: Review[];
  summary: ReviewsSummary;
};

export function buildReviewsJsonLd(entries: JsonLdLocationReviews[]) {
  const totalCount = entries.reduce((sum, e) => sum + e.summary.count, 0);
  const perBranchLimit = Math.ceil(MAX_REVIEW_NODES / (entries.length || 1));
  const reviewNodes = entries
    .flatMap((entry) =>
      entry.reviews
        .filter((review) => review.authorBadge !== "visitor")
        .slice(0, perBranchLimit),
    )
    .slice(0, MAX_REVIEW_NODES)
    .map((review) => ({
      "@type": "Review",
      author: { "@type": "Person", name: review.authorName },
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
      },
      ...(review.text ? { reviewBody: review.text } : {}),
    }));

  if (totalCount === 0 && reviewNodes.length === 0) return null;

  const ratingValue =
    entries.reduce((sum, e) => sum + e.summary.average * e.summary.count, 0) /
    (totalCount || 1);

  return {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: SITE_NAME,
    ...(totalCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: ratingValue.toFixed(1),
            reviewCount: totalCount,
          },
        }
      : {}),
    ...(reviewNodes.length > 0 ? { review: reviewNodes } : {}),
  };
}

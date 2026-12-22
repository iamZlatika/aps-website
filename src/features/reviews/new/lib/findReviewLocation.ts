import { type LocationReviews, type Review } from "@/features/reviews/types";

export type SubmittedReview = Pick<Review, "authorName" | "rating" | "text">;

/** The branch whose newest reviews include the one just submitted. */
export function findReviewLocationId(
  branches: LocationReviews[],
  submitted: SubmittedReview,
): number | null {
  const matches = branches.flatMap(({ locationId, reviews }) =>
    reviews
      .filter(
        (review) =>
          review.authorName === submitted.authorName.trim() &&
          review.text === submitted.text.trim() &&
          review.rating === submitted.rating,
      )
      .map((review) => ({ locationId, id: review.id })),
  );
  if (matches.length === 0) return null;
  return matches.reduce((a, b) => (b.id > a.id ? b : a)).locationId;
}

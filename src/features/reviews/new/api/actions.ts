"use server";

import { updateTag } from "next/cache";
import { z } from "zod";

import { locationsServerApi } from "@/features/locations/api/server";
import {
  REVIEWS_CACHE_TAG,
  reviewsServerApi,
} from "@/features/reviews/api/server";
import { collectLoadedReviews } from "@/features/reviews/lib/service";
import { findReviewLocationId } from "@/features/reviews/new/lib/findReviewLocation";

const SubmittedReviewSchema = z.object({
  authorName: z.string(),
  rating: z.number(),
  text: z.string(),
});

/**
 * Drops the cached reviews, so the author sees the new one right away, and
 * tells which branch it belongs to: the submit endpoint returns no body.
 */
export async function refreshPublishedReviews(
  submitted: z.infer<typeof SubmittedReviewSchema>,
): Promise<number | null> {
  const parsed = SubmittedReviewSchema.safeParse(submitted);
  if (!parsed.success) return null;

  updateTag(REVIEWS_CACHE_TAG);

  const locations = await locationsServerApi.getLocationsInfo();
  const results = await Promise.allSettled(
    locations.map(async ({ id }) => ({
      locationId: id,
      ...(await reviewsServerApi.getReviews(id, 1)),
    })),
  );
  return findReviewLocationId(collectLoadedReviews(results), parsed.data);
}

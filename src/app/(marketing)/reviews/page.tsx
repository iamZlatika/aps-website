import type { Metadata } from "next";

import { locationsServerApi } from "@/features/locations/api/server";
import ReviewsPage, { type ReviewsSearchParams } from "@/features/reviews";
import { buildReviewsCanonicalPath } from "@/features/reviews/lib/reviewsHref";
import { buildPageMetadata } from "@/shared/lib/seo";

interface PageProps {
  searchParams: Promise<ReviewsSearchParams>;
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const [params, locations] = await Promise.all([
    searchParams,
    locationsServerApi.getLocationsInfo(),
  ]);
  return buildPageMetadata(
    "reviews",
    buildReviewsCanonicalPath(
      params,
      locations.map((location) => location.id),
    ),
  );
}

export default function Page({ searchParams }: PageProps) {
  return <ReviewsPage searchParams={searchParams} />;
}

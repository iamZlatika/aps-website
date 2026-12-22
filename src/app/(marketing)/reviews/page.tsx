import type { Metadata } from "next";

import ReviewsPage, { type ReviewsSearchParams } from "@/features/reviews";
import { buildPageMetadata } from "@/shared/lib/seo";
import { WEBSITE_ROUTES } from "@/widgets/site-shell/routes";

export function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("reviews", WEBSITE_ROUTES.reviews);
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<ReviewsSearchParams>;
}) {
  return <ReviewsPage searchParams={searchParams} />;
}

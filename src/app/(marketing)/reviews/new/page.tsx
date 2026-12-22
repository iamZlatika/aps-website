import type { Metadata } from "next";

import ReviewsNewPage from "@/features/reviews/new";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;
  return <ReviewsNewPage orderToken={order?.trim() || null} />;
}

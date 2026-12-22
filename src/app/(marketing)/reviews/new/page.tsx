import type { Metadata } from "next";

import { parsePositiveInt } from "@/features/reviews/lib/reviewsHref";
import ReviewsNewPage from "@/features/reviews/new";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; order_id?: string }>;
}) {
  const { order, order_id: orderId } = await searchParams;
  return (
    <ReviewsNewPage
      orderToken={order?.trim() || null}
      preselectedOrderId={parsePositiveInt(orderId)}
    />
  );
}

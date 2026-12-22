import { useMutation, useQuery } from "@tanstack/react-query";

import { customerOrdersApi } from "@/features/orders/api";
import { type OrderListItem } from "@/features/orders/types";
import { refreshPublishedReviews } from "@/features/reviews/new/api/actions";
import { reviewsWriteApi } from "@/features/reviews/new/api/client";
import {
  type ReviewFormValues,
  type ReviewPayloadOptions,
  type ReviewSource,
} from "@/features/reviews/new/lib/schema";
import { type ReviewOrder } from "@/features/reviews/new/types";
import { queryKeys } from "@/shared/api/queryKeys";

export const useReviewOrder = (token: string | null) =>
  useQuery<ReviewOrder>({
    queryKey: ["reviews", "order", token],
    queryFn: () => reviewsWriteApi.getOrderByToken(token as string),
    enabled: token !== null,
    retry: false,
    staleTime: 0,
  });

const REVIEWABLE_ORDERS_PER_PAGE = 100;

export const useReviewableOrders = (enabled: boolean) =>
  useQuery<OrderListItem[]>({
    queryKey: queryKeys.customer.reviewableOrders(),
    queryFn: async () => {
      const result = await customerOrdersApi.getAll(
        1,
        REVIEWABLE_ORDERS_PER_PAGE,
      );
      return result.items.filter((order) => order.canReview);
    },
    enabled,
    retry: false,
  });

export const useSubmitReview = (
  source: ReviewSource,
  options?: ReviewPayloadOptions,
) =>
  useMutation<number | null, Error, ReviewFormValues>({
    /** Resolves to the branch where the review can be seen, if known. */
    mutationFn: async (values) => {
      await reviewsWriteApi.submit(source, values, options);
      // A review without an order waits for moderation, nothing to refresh yet.
      if (source.kind === "street") return values.locationId;
      const { authorName, rating, text } = values;
      // The review is already saved: a failed refresh must not look like an error.
      return refreshPublishedReviews({ authorName, rating, text }).catch(
        () => null,
      );
    },
    // ReviewForm shows its own translated message for every failure.
    meta: { silent: true },
  });

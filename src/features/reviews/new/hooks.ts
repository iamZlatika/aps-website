import { useMutation, useQuery } from "@tanstack/react-query";

import { customerOrdersApi } from "@/features/orders/api";
import { type OrderListItem } from "@/features/orders/types";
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
  useMutation<void, Error, ReviewFormValues>({
    mutationFn: (values) => reviewsWriteApi.submit(source, values, options),
    // ReviewForm shows its own translated message for every failure.
    meta: { silent: true },
  });

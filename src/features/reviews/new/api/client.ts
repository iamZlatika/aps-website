import { ReviewOrderDtoSchema } from "@/features/reviews/new/api/dto";
import { mapReviewOrderDtoToReviewOrder } from "@/features/reviews/new/lib/adapters";
import {
  buildReviewPayload,
  type ReviewFormValues,
  type ReviewPayloadOptions,
  type ReviewSource,
} from "@/features/reviews/new/lib/schema";
import { type ReviewOrder } from "@/features/reviews/new/types";
import { get, post } from "@/shared/api/api";
import { parseDto } from "@/shared/api/parseDto";

const BASE = "/api";

export const REVIEW_SUBMIT_API = {
  byToken: (token: string) =>
    `${BASE}/reviews/order/${encodeURIComponent(token)}`,
  byOrder: () => `${BASE}/reviews/by-order`,
  profile: () => `${BASE}/profile/reviews`,
  street: () => `${BASE}/reviews`,
} as const;

const submitUrl = (source: ReviewSource): string => {
  switch (source.kind) {
    case "token":
      return REVIEW_SUBMIT_API.byToken(source.token);
    case "lookup":
      return REVIEW_SUBMIT_API.byOrder();
    case "cabinet":
      return REVIEW_SUBMIT_API.profile();
    case "street":
      return REVIEW_SUBMIT_API.street();
  }
};

export const reviewsWriteApi = {
  getOrderByToken: async (token: string): Promise<ReviewOrder> => {
    const response = await get<{ data: unknown }>(
      REVIEW_SUBMIT_API.byToken(token),
      { silentErrorStatuses: [404] },
    );
    const validated = parseDto(ReviewOrderDtoSchema, response.data);
    return mapReviewOrderDtoToReviewOrder(validated);
  },

  submit: async (
    source: ReviewSource,
    values: ReviewFormValues,
    options?: ReviewPayloadOptions,
  ): Promise<void> => {
    await post(submitUrl(source), buildReviewPayload(source, values, options), {
      silentErrorStatuses: [429],
    });
  },
};

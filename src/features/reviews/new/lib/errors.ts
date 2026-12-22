import { isApiError } from "@/shared/lib/errors/services";

export type ReviewErrorKey =
  "alreadyExists" | "orderNotCompleted" | "pairNotMatched" | "tooManyRequests";

const MESSAGE_TO_KEY: Record<string, ReviewErrorKey> = {
  "A review for this order has already been submitted.": "alreadyExists",
  "A review can only be left for a completed order.": "orderNotCompleted",
  "Order not found.": "pairNotMatched",
};

export function getReviewErrorKey(error: unknown): ReviewErrorKey | null {
  if (!isApiError(error)) return null;
  if (error.status === 429) return "tooManyRequests";
  if (error.status === 422) return MESSAGE_TO_KEY[error.message] ?? null;
  return null;
}

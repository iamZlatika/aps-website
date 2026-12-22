import { z } from "zod";

export const ReviewAuthorBadgeDtoSchema = z.enum([
  "regular_customer",
  "customer",
  "visitor",
]);

export const ReviewDeviceDtoSchema = z.object({
  device_type: z.string(),
  manufacturer: z.string(),
  device_model: z.string(),
  issue_type: z.string(),
});

export const ReviewReplyDtoSchema = z.object({
  text: z.string(),
  replied_at: z.string(),
});

export const ReviewDtoSchema = z.object({
  id: z.number(),
  author_name: z.string(),
  author_badge: ReviewAuthorBadgeDtoSchema,
  rating: z.number().int().min(1).max(5),
  text: z.string(),
  published_at: z.string(),
  device: ReviewDeviceDtoSchema.nullable(),
  reply: ReviewReplyDtoSchema.nullable(),
});
export type ReviewDto = z.infer<typeof ReviewDtoSchema>;

export const ReviewsSummaryDtoSchema = z.object({
  average: z.number(),
  count: z.number().int(),
  distribution: z.object({
    "1": z.number().int(),
    "2": z.number().int(),
    "3": z.number().int(),
    "4": z.number().int(),
    "5": z.number().int(),
  }),
});
export type ReviewsSummaryDto = z.infer<typeof ReviewsSummaryDtoSchema>;

export const ReviewsMetaDtoSchema = z.object({
  current_page: z.number().int(),
  last_page: z.number().int(),
  total: z.number().int(),
});

export const ReviewsResponseDtoSchema = z.object({
  data: z.array(ReviewDtoSchema),
  meta: ReviewsMetaDtoSchema,
  summary: ReviewsSummaryDtoSchema,
});
export type ReviewsResponseDto = z.infer<typeof ReviewsResponseDtoSchema>;

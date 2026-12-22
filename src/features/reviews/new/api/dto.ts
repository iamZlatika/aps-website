import { z } from "zod";

export const ReviewOrderDtoSchema = z.object({
  order_number: z.string(),
  location_id: z.number().int().nullable(),
  location_name: z.string().nullable(),
  device_type: z.string(),
  manufacturer: z.string(),
  device_model: z.string(),
  issue_type: z.string(),
  has_review: z.boolean(),
});
export type ReviewOrderDto = z.infer<typeof ReviewOrderDtoSchema>;

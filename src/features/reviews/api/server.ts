import { ReviewsResponseDtoSchema } from "@/features/reviews/api/dto";
import { REVIEWS_API } from "@/features/reviews/api/endpoints";
import { mapReviewsResponseDto } from "@/features/reviews/lib/adapters";
import { type ReviewsResult } from "@/features/reviews/types";
import { parseDto } from "@/shared/api/parseDto";
import { getServer } from "@/shared/api/server";

export const reviewsServerApi = {
  getReviews: async (
    locationId: number,
    page?: number,
  ): Promise<ReviewsResult> => {
    const response = await getServer<unknown>(
      REVIEWS_API.reviews(locationId, page),
    );
    const validated = parseDto(ReviewsResponseDtoSchema, response);
    return mapReviewsResponseDto(validated);
  },
};

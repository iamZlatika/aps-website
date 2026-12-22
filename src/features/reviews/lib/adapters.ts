import {
  type ReviewDto,
  type ReviewsResponseDto,
  type ReviewsSummaryDto,
} from "@/features/reviews/api/dto";
import {
  type Review,
  type ReviewsResult,
  type ReviewsSummary,
} from "@/features/reviews/types";

export function mapReviewDtoToReview(dto: ReviewDto): Review {
  return {
    id: dto.id,
    authorName: dto.author_name,
    authorBadge: dto.author_badge,
    rating: dto.rating,
    text: dto.text,
    publishedAt: dto.published_at,
    device: dto.device && {
      deviceType: dto.device.device_type,
      manufacturer: dto.device.manufacturer,
      deviceModel: dto.device.device_model,
      issueType: dto.device.issue_type,
    },
    reply: dto.reply && {
      text: dto.reply.text,
      repliedAt: dto.reply.replied_at,
    },
  };
}

export function mapReviewsSummaryDtoToSummary(
  dto: ReviewsSummaryDto,
): ReviewsSummary {
  return {
    average: dto.average,
    count: dto.count,
    distribution: {
      1: dto.distribution["1"],
      2: dto.distribution["2"],
      3: dto.distribution["3"],
      4: dto.distribution["4"],
      5: dto.distribution["5"],
    },
  };
}

export function mapReviewsResponseDto(dto: ReviewsResponseDto): ReviewsResult {
  return {
    reviews: dto.data.map(mapReviewDtoToReview),
    pagination: {
      page: dto.meta.current_page,
      lastPage: dto.meta.last_page,
      total: dto.meta.total,
    },
    summary: mapReviewsSummaryDtoToSummary(dto.summary),
  };
}

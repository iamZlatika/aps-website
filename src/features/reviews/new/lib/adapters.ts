import { type ReviewOrderDto } from "@/features/reviews/new/api/dto";
import { type ReviewOrder } from "@/features/reviews/new/types";

export function mapReviewOrderDtoToReviewOrder(
  dto: ReviewOrderDto,
): ReviewOrder {
  return {
    orderNumber: dto.order_number,
    locationId: dto.location_id,
    locationName: dto.location_name,
    deviceType: dto.device_type,
    manufacturer: dto.manufacturer,
    deviceModel: dto.device_model,
    issueType: dto.issue_type,
    hasReview: dto.has_review,
  };
}

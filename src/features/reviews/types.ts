export type ReviewAuthorBadge = "regular_customer" | "customer" | "visitor";

export type ReviewDevice = {
  deviceType: string;
  manufacturer: string;
  deviceModel: string;
  issueType: string;
};

export type ReviewReply = {
  text: string;
  repliedAt: string;
};

export type Review = {
  id: number;
  authorName: string;
  authorBadge: ReviewAuthorBadge;
  rating: number;
  text: string;
  publishedAt: string;
  device: ReviewDevice | null;
  reply: ReviewReply | null;
};

export type ReviewsSummary = {
  average: number;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
};

export type ReviewsPagination = {
  page: number;
  lastPage: number;
  total: number;
};

export type ReviewsResult = {
  reviews: Review[];
  pagination: ReviewsPagination;
  summary: ReviewsSummary;
};

export type LocationReviews = ReviewsResult & {
  locationId: number;
};

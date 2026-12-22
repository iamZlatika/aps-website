const BASE = "/api";

export const REVIEWS_API = {
  reviews: (locationId: number, page?: number) =>
    `${BASE}/landing/locations/${locationId}/reviews${page ? `?page=${page}` : ""}`,
} as const;

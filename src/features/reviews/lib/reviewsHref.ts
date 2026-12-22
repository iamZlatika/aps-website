import { WEBSITE_ROUTES } from "@/widgets/site-shell/routes";

export function buildReviewsHref(locationId: number, page = 1): string {
  const params = new URLSearchParams({ branch: String(locationId) });
  if (page > 1) params.set("page", String(page));
  return `${WEBSITE_ROUTES.reviews}?${params.toString()}`;
}

export function parsePositiveInt(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const parsed = Number.parseInt(value, 10);
  return parsed > 0 ? parsed : null;
}

export function buildLeaveReviewHref(locationId: number): string {
  return `${WEBSITE_ROUTES.reviews}/new?branch=${locationId}`;
}

export function buildLeaveOrderReviewHref(orderId: number): string {
  return `${WEBSITE_ROUTES.reviews}/new?order_id=${orderId}`;
}

// The first branch is what plain /reviews shows, so its first page shares
// that address; an unknown branch falls back to the first one too.
export function buildReviewsCanonicalPath(
  params: { branch?: string; page?: string },
  locationIds: number[],
): string {
  const [defaultId] = locationIds;
  if (defaultId === undefined) return WEBSITE_ROUTES.reviews;

  const requestedId = parsePositiveInt(params.branch);
  const branchId =
    locationIds.find((locationId) => locationId === requestedId) ?? defaultId;
  const page = parsePositiveInt(params.page) ?? 1;

  return branchId === defaultId && page === 1
    ? WEBSITE_ROUTES.reviews
    : buildReviewsHref(branchId, page);
}

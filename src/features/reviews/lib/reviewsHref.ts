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

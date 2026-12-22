export function buildGoogleReviewsUrl(
  placeId: string | null | undefined,
): string | null {
  if (!placeId) return null;
  return `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(placeId)}`;
}

export function buildGoogleWriteReviewUrl(
  placeId: string | null | undefined,
): string | null {
  if (!placeId) return null;
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
}

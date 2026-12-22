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

type GoogleLinkSource = {
  reviewUrl: string | null | undefined;
  googlePlaceId: string | null | undefined;
};

export function resolveGoogleLinks({
  reviewUrl,
  googlePlaceId,
}: GoogleLinkSource): { viewUrl: string | null; writeUrl: string | null } {
  const override = reviewUrl || null;
  return {
    viewUrl: override ?? buildGoogleReviewsUrl(googlePlaceId),
    writeUrl: override ?? buildGoogleWriteReviewUrl(googlePlaceId),
  };
}

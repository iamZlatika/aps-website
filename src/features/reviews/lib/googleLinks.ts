type GoogleLinkSource = {
  reviewUrl: string | null | undefined;
  googlePlaceId: string | null | undefined;
};

/** Where to leave a Google review: the link set in the backoffice, else by place id. */
export function resolveGoogleReviewUrl({
  reviewUrl,
  googlePlaceId,
}: GoogleLinkSource): string | null {
  if (reviewUrl) return reviewUrl;
  if (!googlePlaceId) return null;
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(googlePlaceId)}`;
}

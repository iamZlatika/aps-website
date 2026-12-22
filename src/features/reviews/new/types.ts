export type ReviewOrder = {
  orderNumber: string;
  locationId: number | null;
  locationName: string | null;
  deviceType: string;
  manufacturer: string;
  deviceModel: string;
  issueType: string;
  hasReview: boolean;
};

/** What the review is about, shown above the form. */
export type ReviewSummary = {
  label: string;
  device: string | null;
  issue?: string;
};

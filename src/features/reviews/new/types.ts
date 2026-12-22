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

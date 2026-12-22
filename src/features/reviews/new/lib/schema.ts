import { z } from "zod";

import { t } from "@/shared/lib/i18n/t";

export const REVIEW_AUTHOR_MAX = 100;
export const REVIEW_TEXT_MAX = 2000;
export const LOOKUP_PHONE_MAX = 32;
export const LOOKUP_ORDER_NUMBER_MAX = 64;

type ReviewSchemaOptions = {
  requiresLocation: boolean;
};

export const createReviewSchema = ({ requiresLocation }: ReviewSchemaOptions) =>
  z
    .object({
      rating: z
        .number(t("reviewForm.validation.rating"))
        .int(t("reviewForm.validation.rating"))
        .min(1, t("reviewForm.validation.rating"))
        .max(5, t("reviewForm.validation.rating")),
      authorName: z
        .string()
        .trim()
        .min(1, t("validation.field_required"))
        .max(REVIEW_AUTHOR_MAX, t("reviewForm.validation.nameMax")),
      text: z
        .string()
        .trim()
        .min(1, t("validation.field_required"))
        .max(REVIEW_TEXT_MAX, t("reviewForm.validation.textMax")),
      showsDevice: z.boolean().default(false),
      locationId: z.number().int().nullable(),
    })
    .superRefine((values, ctx) => {
      if (requiresLocation && values.locationId === null) {
        ctx.addIssue({
          code: "custom",
          path: ["locationId"],
          message: t("reviewForm.validation.location"),
        });
      }
    });

export type ReviewFormInput = z.input<ReturnType<typeof createReviewSchema>>;
export type ReviewFormValues = z.output<ReturnType<typeof createReviewSchema>>;

export const createLookupSchema = () =>
  z.object({
    orderNumber: z
      .string()
      .trim()
      .min(1, t("validation.field_required"))
      .max(LOOKUP_ORDER_NUMBER_MAX, t("reviewForm.validation.orderNumber")),
    phone: z
      .string()
      .trim()
      .min(1, t("validation.field_required"))
      .max(LOOKUP_PHONE_MAX, t("validation.phone_invalid")),
  });

export type LookupFormValues = z.infer<ReturnType<typeof createLookupSchema>>;

export type ReviewSource =
  | { kind: "token"; token: string }
  | { kind: "lookup"; orderNumber: string; phone: string }
  | { kind: "cabinet"; orderId: number }
  | { kind: "street" };

type LocationFallback = { location_id?: number };

type BasePayload = {
  author_name: string;
  rating: number;
  text: string;
};

export type ReviewPayload =
  | (BasePayload & LocationFallback & { shows_device: boolean })
  | (BasePayload &
      LocationFallback & {
        shows_device: boolean;
        order_number: string;
        phone: string;
      })
  | (BasePayload &
      LocationFallback & { shows_device: boolean; order_id: number })
  | (BasePayload & { location_id: number });

export type ReviewPayloadOptions = {
  sendLocation?: boolean;
};

export function buildReviewPayload(
  source: ReviewSource,
  values: ReviewFormValues,
  { sendLocation = false }: ReviewPayloadOptions = {},
): ReviewPayload {
  const base: BasePayload = {
    author_name: values.authorName.trim(),
    rating: values.rating,
    text: values.text.trim(),
  };

  const fallback: LocationFallback =
    sendLocation && values.locationId !== null
      ? { location_id: values.locationId }
      : {};

  switch (source.kind) {
    case "token":
      return { ...base, ...fallback, shows_device: values.showsDevice };
    case "lookup":
      return {
        ...base,
        ...fallback,
        order_number: source.orderNumber,
        phone: source.phone,
        shows_device: values.showsDevice,
      };
    case "cabinet":
      return {
        ...base,
        ...fallback,
        order_id: source.orderId,
        shows_device: values.showsDevice,
      };
    case "street":
      return { ...base, location_id: values.locationId as number };
  }
}

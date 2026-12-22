import { useTranslations } from "next-intl";
import {
  type Control,
  Controller,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";

import { type Location } from "@/entities/location/types";
import {
  REVIEW_TEXT_MAX,
  type ReviewFormInput,
  type ReviewFormValues,
} from "@/features/reviews/new/lib/schema";
import { SelectField } from "@/shared/components/ui/SelectField";
import { useLocalize } from "@/shared/hooks/useLocalize";
import { cn } from "@/shared/lib/utils";

const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-[12px] border border-ws-line bg-ws-input-bg px-4 py-[14px] font-[inherit] text-[15px] font-medium text-ws-ink transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-ws-ink-mute focus:border-ws-ember focus:outline-none focus:shadow-[0_0_0_4px_rgba(238,122,58,.18)]",
    hasError && "border-ws-red shadow-[0_0_0_4px_rgba(216,85,62,.18)]",
  );

const labelClass =
  "mb-[9px] block text-[11px] font-semibold uppercase tracking-[.14em] text-ws-ink-mute";

const errorClass = "mt-[7px] text-[12px] tracking-[.005em] text-ws-red-bright";

const STARS = [1, 2, 3, 4, 5] as const;

interface ReviewFormFieldsProps {
  control: Control<ReviewFormInput, unknown, ReviewFormValues>;
  register: UseFormRegister<ReviewFormInput>;
  errors: FieldErrors<ReviewFormInput>;
  textLength: number;
  hasOrder: boolean;
  showLocation: boolean;
  locations: Location[];
}

export const ReviewFormFields = ({
  control,
  register,
  errors,
  textLength,
  hasOrder,
  showLocation,
  locations,
}: ReviewFormFieldsProps) => {
  const t = useTranslations("reviewForm");
  const localize = useLocalize();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <span id="review-rating-label" className={labelClass}>
          {t("fields.rating")}
        </span>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <div
              role="radiogroup"
              aria-labelledby="review-rating-label"
              className="flex gap-1.5 text-[32px] leading-none"
            >
              {STARS.map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={field.value === star}
                  aria-label={t("fields.ratingStar", { count: star })}
                  onClick={() => field.onChange(star)}
                  className={cn(
                    "transition-transform hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-ws-ember",
                    star <= (field.value ?? 0)
                      ? "text-yellow-400"
                      : "text-ws-ink-mute opacity-35",
                  )}
                >
                  ★
                </button>
              ))}
            </div>
          )}
        />
        {errors.rating && <p className={errorClass}>{errors.rating.message}</p>}
      </div>

      {showLocation && (
        <div>
          <span id="review-location-label" className={labelClass}>
            {t("fields.location")}
          </span>
          <Controller
            control={control}
            name="locationId"
            render={({ field }) => (
              <SelectField
                ref={field.ref}
                id="review-location"
                labelId="review-location-label"
                value={field.value}
                options={locations.map((location) => ({
                  value: location.id,
                  label: `${location.name}, ${localize(location.addressRu, location.addressUa)}`,
                }))}
                placeholder={t("fields.locationPlaceholder")}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={!!errors.locationId}
                className={inputClass(!!errors.locationId)}
              />
            )}
          />
          {errors.locationId && (
            <p className={errorClass}>{errors.locationId.message}</p>
          )}
          {!hasOrder && (
            <p className="mt-[9px] text-[12.5px] leading-relaxed text-ws-ink-soft">
              {t("streetNote")}
            </p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="review-text" className={labelClass}>
          {t("fields.text")}
        </label>
        <textarea
          id="review-text"
          rows={5}
          placeholder={t("fields.textPlaceholder")}
          {...register("text")}
          className={cn(inputClass(!!errors.text), "resize-none")}
        />
        <div className="mt-[7px] flex justify-between gap-3">
          {errors.text ? (
            <p className="text-[12px] text-ws-red-bright">
              {errors.text.message}
            </p>
          ) : (
            <span />
          )}
          <span
            className={cn(
              "text-[11.5px] tabular-nums text-ws-ink-mute",
              textLength > REVIEW_TEXT_MAX && "text-ws-red-bright",
            )}
          >
            {textLength}/{REVIEW_TEXT_MAX}
          </span>
        </div>
      </div>

      <div>
        <label htmlFor="review-name" className={labelClass}>
          {t("fields.name")}
        </label>
        <input
          id="review-name"
          type="text"
          autoComplete="given-name"
          placeholder={t("fields.namePlaceholder")}
          {...register("authorName")}
          className={inputClass(!!errors.authorName)}
        />
        {errors.authorName && (
          <p className={errorClass}>{errors.authorName.message}</p>
        )}
      </div>

      {hasOrder && (
        <label
          htmlFor="review-shows-device"
          className="flex cursor-pointer items-start gap-3 rounded-[12px] border border-ws-line bg-ws-input-bg p-4"
        >
          <input
            id="review-shows-device"
            type="checkbox"
            {...register("showsDevice")}
            className="mt-[3px] size-4 shrink-0 accent-[var(--ws-ember)]"
          />
          <span className="flex flex-col gap-1">
            <span className="text-[14.5px] font-semibold leading-snug text-ws-ink">
              {t("fields.showsDevice")}
            </span>
            <span className="text-[13px] leading-relaxed text-ws-ink-soft">
              {t("fields.showsDeviceHint")}
            </span>
          </span>
        </label>
      )}
    </div>
  );
};

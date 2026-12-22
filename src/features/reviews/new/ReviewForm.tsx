import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { type ReactNode, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { useLocations } from "@/features/locations/hooks/useLocations";
import { useSubmitReview } from "@/features/reviews/new/hooks";
import {
  getReviewErrorKey,
  type ReviewErrorKey,
} from "@/features/reviews/new/lib/errors";
import {
  createReviewSchema,
  type ReviewFormInput,
  type ReviewFormValues,
  type ReviewSource,
} from "@/features/reviews/new/lib/schema";
import { ReviewFormFields } from "@/features/reviews/new/ReviewFormFields";
import { ReviewOrderSummary } from "@/features/reviews/new/ReviewOrderSummary";
import { type ThanksKind } from "@/features/reviews/new/ReviewThanks";
import { type ReviewSummary } from "@/features/reviews/new/types";
import { usePrefillAuthorName } from "@/features/reviews/new/usePrefillAuthorName";
import { queryKeys } from "@/shared/api/queryKeys";
import { isApiError } from "@/shared/lib/errors/services";

interface ReviewFormProps {
  source: ReviewSource;
  summary?: ReviewSummary;
  footer?: ReactNode;
  askLocation?: boolean;
  defaultValues?: Partial<ReviewFormInput>;
  onSubmitted: (kind: ThanksKind, locationId?: number | null) => void;
  onPairMismatch?: (values: ReviewFormValues) => void;
}

export const ReviewForm = ({
  source,
  summary,
  footer,
  askLocation = false,
  defaultValues,
  onSubmitted,
  onPairMismatch,
}: ReviewFormProps) => {
  const t = useTranslations("reviewForm");
  const queryClient = useQueryClient();
  const { locations } = useLocations();
  const hasOrder = source.kind !== "street";
  const showLocation = !hasOrder || askLocation;

  const schema = useMemo(
    () => createReviewSchema({ requiresLocation: showLocation }),
    [showLocation],
  );

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormInput, unknown, ReviewFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rating: 0,
      authorName: "",
      text: "",
      showsDevice: false,
      locationId: null,
      ...defaultValues,
    },
  });

  usePrefillAuthorName({ getValues, setValue });

  const textLength = (useWatch({ control, name: "text" }) ?? "").length;
  const showsDevice = useWatch({ control, name: "showsDevice" }) ?? false;
  const mutation = useSubmitReview(source, {
    sendLocation: hasOrder && askLocation,
  });

  const onError = (error: Error, values: ReviewFormValues) => {
    const key: ReviewErrorKey | null = getReviewErrorKey(error);

    if (key === "alreadyExists") {
      toast.error(t("errors.alreadyExists"));
      onSubmitted("already");
      return;
    }
    if (key === "pairNotMatched") {
      toast.error(t("errors.pairNotMatched"));
      onPairMismatch?.(values);
      return;
    }
    if (key) {
      toast.error(t(`errors.${key}`));
      return;
    }
    if (isApiError<{ errors?: Record<string, string[]> }>(error)) {
      if (error.data?.errors?.order_id) {
        toast.error(t("errors.orderUnavailable"));
        return;
      }
    }
    toast.error(t("errors.tryAgain"));
  };

  const onSubmit = (values: ReviewFormValues) => {
    if (mutation.isPending) return;
    mutation.mutate(values, {
      onSuccess: (locationId) => {
        if (source.kind === "cabinet") {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.customer.all,
          });
        }
        onSubmitted(
          source.kind === "street" ? "pending" : "published",
          locationId,
        );
      },
      onError: (error, variables) => onError(error, variables),
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-6"
    >
      {summary && (
        <ReviewOrderSummary summary={summary} showsDevice={showsDevice} />
      )}
      <ReviewFormFields
        control={control}
        register={register}
        errors={errors}
        textLength={textLength}
        hasOrder={hasOrder}
        showLocation={showLocation}
        locations={locations}
      />
      <button
        type="submit"
        disabled={mutation.isPending}
        className="ws-btn ws-btn-primary w-full justify-center"
      >
        {mutation.isPending ? t("submitting") : t("submit")}
      </button>
      {footer}
    </form>
  );
};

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
import { type ThanksKind } from "@/features/reviews/new/ReviewThanks";
import { queryKeys } from "@/shared/api/queryKeys";
import { isApiError } from "@/shared/lib/errors/services";
import { notifyError } from "@/shared/lib/errors/services";

interface ReviewFormProps {
  source: ReviewSource;
  summary?: ReactNode;
  footer?: ReactNode;
  onSubmitted: (kind: ThanksKind) => void;
  onPairMismatch?: () => void;
}

export const ReviewForm = ({
  source,
  summary,
  footer,
  onSubmitted,
  onPairMismatch,
}: ReviewFormProps) => {
  const t = useTranslations("reviewForm");
  const queryClient = useQueryClient();
  const { locations } = useLocations();
  const hasOrder = source.kind !== "street";

  const schema = useMemo(
    () => createReviewSchema({ requiresLocation: !hasOrder }),
    [hasOrder],
  );

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormInput, unknown, ReviewFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rating: 0,
      authorName: "",
      text: "",
      showsDevice: false,
      locationId: null,
    },
  });

  const textLength = (useWatch({ control, name: "text" }) ?? "").length;
  const mutation = useSubmitReview(source);

  const onError = (error: Error) => {
    const key: ReviewErrorKey | null = getReviewErrorKey(error);

    if (key === "alreadyExists") {
      toast.error(t("errors.alreadyExists"));
      onSubmitted("already");
      return;
    }
    if (key === "pairNotMatched") {
      toast.error(t("errors.pairNotMatched"));
      onPairMismatch?.();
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
    notifyError(error, t("errors.tryAgain"));
  };

  const onSubmit = (values: ReviewFormValues) => {
    if (mutation.isPending) return;
    mutation.mutate(values, {
      onSuccess: () => {
        if (source.kind === "cabinet") {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.customer.all,
          });
        }
        onSubmitted(source.kind === "street" ? "pending" : "published");
      },
      onError,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-6"
    >
      {summary}
      <ReviewFormFields
        control={control}
        register={register}
        errors={errors}
        textLength={textLength}
        hasOrder={hasOrder}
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

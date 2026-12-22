import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import {
  createLookupSchema,
  type LookupFormValues,
} from "@/features/reviews/new/lib/schema";
import { cn } from "@/shared/lib/utils";

const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-[12px] border border-ws-line bg-ws-input-bg px-4 py-[14px] font-[inherit] text-[15px] font-medium text-ws-ink transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-ws-ink-mute focus:border-ws-ember focus:outline-none focus:shadow-[0_0_0_4px_rgba(238,122,58,.18)]",
    hasError && "border-ws-red shadow-[0_0_0_4px_rgba(216,85,62,.18)]",
  );

const labelClass =
  "mb-[9px] block text-[11px] font-semibold uppercase tracking-[.14em] text-ws-ink-mute";

interface OrderLookupFormProps {
  defaultValues?: LookupFormValues;
  onSubmit: (values: LookupFormValues) => void;
}

export const OrderLookupForm = ({
  defaultValues,
  onSubmit,
}: OrderLookupFormProps) => {
  const t = useTranslations("reviewForm.lookup");
  const schema = useMemo(() => createLookupSchema(), []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LookupFormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ?? { orderNumber: "", phone: "" },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <div>
        <h2 className="text-[20px] font-semibold text-ws-ink">{t("title")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ws-ink-soft">
          {t("text")}
        </p>
      </div>

      <div>
        <label htmlFor="lookup-order-number" className={labelClass}>
          {t("orderNumber")}
        </label>
        <input
          id="lookup-order-number"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder={t("orderNumberPlaceholder")}
          {...register("orderNumber")}
          className={inputClass(!!errors.orderNumber)}
        />
        {errors.orderNumber && (
          <p className="mt-[7px] text-[12px] text-ws-red-bright">
            {errors.orderNumber.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="lookup-phone" className={labelClass}>
          {t("phone")}
        </label>
        <input
          id="lookup-phone"
          type="tel"
          autoComplete="tel"
          placeholder={t("phonePlaceholder")}
          {...register("phone")}
          className={inputClass(!!errors.phone)}
        />
        {errors.phone && (
          <p className="mt-[7px] text-[12px] text-ws-red-bright">
            {errors.phone.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        className="ws-btn ws-btn-primary w-full justify-center"
      >
        {t("submit")}
      </button>
    </form>
  );
};

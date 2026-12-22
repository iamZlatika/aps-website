"use client";

import { useTranslations } from "next-intl";

export default function ReviewsError() {
  const t = useTranslations("reviews");

  return (
    <section className="ws-section" aria-labelledby="reviews-error-heading">
      <div className="ws-wrap">
        <h1 id="reviews-error-heading" className="ws-section-title">
          {t("eyebrow")}
        </h1>
        <p role="status" className="mt-3 text-sm text-ws-ink-soft">
          {t("unavailable")}
        </p>
      </div>
    </section>
  );
}

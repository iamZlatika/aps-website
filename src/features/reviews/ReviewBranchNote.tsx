import { useTranslations } from "next-intl";

interface ReviewBranchNoteProps {
  address: string;
}

export const ReviewBranchNote = ({ address }: ReviewBranchNoteProps) => {
  const t = useTranslations();

  return (
    <div className="mb-5 text-ws-sm text-ws-ink-soft">
      {t("reviews.branchNote")}{" "}
      <b className="font-semibold text-ws-ink">{address}</b>
    </div>
  );
};

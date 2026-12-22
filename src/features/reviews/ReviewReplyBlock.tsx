import Image from "next/image";
import { useTranslations } from "next-intl";

import { type ReviewReply } from "@/features/reviews/types";
import { formatDate } from "@/shared/lib/utils";

interface ReviewReplyBlockProps {
  reply: ReviewReply;
}

export const ReviewReplyBlock = ({ reply }: ReviewReplyBlockProps) => {
  const t = useTranslations();
  const date = formatDate(reply.repliedAt);

  return (
    <div className="mt-4 rounded-xl border border-ws-line-soft bg-[rgba(255,255,255,0.03)] p-4">
      <div className="mb-2.5 flex items-center gap-3">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-ws-line">
          <Image
            src="/default.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-[3px] text-[13.5px] font-semibold leading-tight text-ws-ink">
            {t("reviews.replySignature")}
          </div>
          {date && (
            <div className="text-[10.5px] uppercase tracking-[0.05em] text-ws-ink-mute">
              {date}
            </div>
          )}
        </div>
      </div>
      <p className="whitespace-pre-line break-words text-[13.5px] leading-[1.6] text-ws-ink-soft">
        {reply.text}
      </p>
    </div>
  );
};

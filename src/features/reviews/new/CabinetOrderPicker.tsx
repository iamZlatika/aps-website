import { useTranslations } from "next-intl";

import { type OrderListItem } from "@/features/orders/types";

interface CabinetOrderPickerProps {
  orders: OrderListItem[];
  onPick: (order: OrderListItem) => void;
}

export const CabinetOrderPicker = ({
  orders,
  onPick,
}: CabinetOrderPickerProps) => {
  const t = useTranslations("reviewForm.cabinet");

  return (
    <div className="flex flex-col gap-4">
      <div>
        {orders.length > 0 && (
          <h2 className="mb-2 text-[20px] font-semibold text-ws-ink">
            {t("title")}
          </h2>
        )}
        <p className=" text-sm leading-relaxed text-ws-ink-soft">
          {t(orders.length > 0 ? "text" : "empty")}
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {orders.map((order) => (
          <li key={order.id}>
            <button
              type="button"
              onClick={() => onPick(order)}
              className="flex w-full items-center justify-between gap-4 rounded-[14px] border border-ws-line bg-ws-input-bg p-4 text-left transition-colors hover:border-ws-ember"
            >
              <span className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold tabular-nums text-ws-ink">
                  {order.orderNumber}
                </span>
                <span className="text-[13px] text-ws-ink-soft">
                  {[order.deviceType, order.manufacturer, order.deviceModel]
                    .filter(Boolean)
                    .join(" ")}
                </span>
              </span>
              <span className="text-[13px] font-semibold text-ws-ember">
                {t("choose")}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

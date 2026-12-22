import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { type ReactNode } from "react";
import { toast } from "sonner";
import { expect, it, vi } from "vitest";

import { reviewsWriteApi } from "@/features/reviews/new/api/client";
import { useSubmitReview } from "@/features/reviews/new/hooks";
import { queryClient } from "@/shared/api/queryClient";
import { ApiError } from "@/shared/lib/errors/services";

interface WrapperProps {
  children: ReactNode;
}

const Wrapper = ({ children }: WrapperProps) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

it("leaves the error message to the form, without a global toast", async () => {
  const toastError = vi.spyOn(toast, "error");
  vi.spyOn(reviewsWriteApi, "submit").mockRejectedValue(
    new ApiError("Order not found.", 422),
  );
  const onError = vi.fn();
  const { result } = renderHook(() => useSubmitReview({ kind: "street" }), {
    wrapper: Wrapper,
  });

  result.current.mutate(
    {
      rating: 5,
      authorName: "Олена",
      text: "Дякую",
      showsDevice: false,
      locationId: 1,
    },
    { onError },
  );

  await waitFor(() => expect(onError).toHaveBeenCalledOnce());
  expect(toastError).not.toHaveBeenCalled();
});

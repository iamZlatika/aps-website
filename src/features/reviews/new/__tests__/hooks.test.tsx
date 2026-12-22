import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { type ReactNode } from "react";
import { toast } from "sonner";
import { expect, it, vi } from "vitest";

import { refreshPublishedReviews } from "@/features/reviews/new/api/actions";
import { reviewsWriteApi } from "@/features/reviews/new/api/client";
import { useSubmitReview } from "@/features/reviews/new/hooks";
import { queryClient } from "@/shared/api/queryClient";
import { ApiError } from "@/shared/lib/errors/services";

vi.mock("@/features/reviews/new/api/actions", () => ({
  refreshPublishedReviews: vi.fn(),
}));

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

const values = {
  rating: 5,
  authorName: "Олена",
  text: "Дякую",
  showsDevice: false,
  locationId: null,
};

it("refreshes the public reviews and returns the branch", async () => {
  vi.spyOn(reviewsWriteApi, "submit").mockResolvedValue();
  vi.mocked(refreshPublishedReviews).mockResolvedValue(2);
  const { result } = renderHook(
    () => useSubmitReview({ kind: "cabinet", orderId: 1 }),
    { wrapper: Wrapper },
  );

  await expect(result.current.mutateAsync(values)).resolves.toBe(2);
});

it("still succeeds when the refresh fails", async () => {
  vi.spyOn(reviewsWriteApi, "submit").mockResolvedValue();
  vi.mocked(refreshPublishedReviews).mockRejectedValue(new Error("offline"));
  const { result } = renderHook(
    () => useSubmitReview({ kind: "cabinet", orderId: 1 }),
    { wrapper: Wrapper },
  );

  await expect(result.current.mutateAsync(values)).resolves.toBeNull();
});

import { act, renderHook } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { type ReviewFormInput } from "@/features/reviews/new/lib/schema";
import { usePrefillAuthorName } from "@/features/reviews/new/usePrefillAuthorName";

const customer = vi.hoisted(() => ({
  current: undefined as { portalName: string | null } | undefined,
}));

vi.mock("@/features/auth/hooks/useOptionalCustomerMe", () => ({
  useOptionalCustomerMe: () => customer.current,
}));

const renderForm = (authorName = "") =>
  renderHook(() => {
    const form = useForm<ReviewFormInput>({ defaultValues: { authorName } });
    usePrefillAuthorName(form);
    return form;
  });

describe("usePrefillAuthorName", () => {
  beforeEach(() => {
    customer.current = undefined;
  });

  it("fills an empty name when the profile arrives", () => {
    const { result, rerender } = renderForm();
    expect(result.current.getValues("authorName")).toBe("");

    customer.current = { portalName: "Олена" };
    rerender();

    expect(result.current.getValues("authorName")).toBe("Олена");
  });

  it("keeps a name that is already there", () => {
    customer.current = { portalName: "Олена" };
    const { result } = renderForm("Інше ім'я");

    expect(result.current.getValues("authorName")).toBe("Інше ім'я");
  });

  it("does not bring the name back after the customer clears it", () => {
    customer.current = { portalName: "Олена" };
    const { result, rerender } = renderForm();

    act(() => result.current.setValue("authorName", ""));
    rerender();

    expect(result.current.getValues("authorName")).toBe("");
  });

  it("leaves the field empty for guests and customers without a name", () => {
    expect(renderForm().result.current.getValues("authorName")).toBe("");

    customer.current = { portalName: null };
    expect(renderForm().result.current.getValues("authorName")).toBe("");
  });
});

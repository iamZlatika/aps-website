import { useEffect } from "react";
import { type UseFormGetValues, type UseFormSetValue } from "react-hook-form";

import { useOptionalCustomerMe } from "@/features/auth/hooks/useOptionalCustomerMe";
import { type ReviewFormInput } from "@/features/reviews/new/lib/schema";

type UsePrefillAuthorNameParams = {
  getValues: UseFormGetValues<ReviewFormInput>;
  setValue: UseFormSetValue<ReviewFormInput>;
};

/**
 * Suggests the logged-in customer's name once the profile is loaded. Never
 * overwrites what is already typed, and an emptied field stays empty.
 */
export const usePrefillAuthorName = ({
  getValues,
  setValue,
}: UsePrefillAuthorNameParams): void => {
  const name = useOptionalCustomerMe()?.portalName?.trim();

  useEffect(() => {
    if (name && !getValues("authorName")) setValue("authorName", name);
  }, [name, getValues, setValue]);
};

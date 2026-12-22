import { useQuery } from "@tanstack/react-query";

import { websiteAuthApi } from "@/features/auth/api";
import { useCustomerAuth } from "@/features/auth/hooks/useCustomerAuth";
import { type Customer } from "@/features/auth/types";
import { queryKeys } from "@/shared/api/queryKeys";

/** The logged-in customer for public pages: `undefined` for guests and while loading. */
export const useOptionalCustomerMe = (): Customer | undefined => {
  const { isAuthenticated } = useCustomerAuth();
  const { data } = useQuery({
    queryKey: queryKeys.customer.me(),
    queryFn: websiteAuthApi.me,
    enabled: isAuthenticated,
  });

  return isAuthenticated ? data : undefined;
};

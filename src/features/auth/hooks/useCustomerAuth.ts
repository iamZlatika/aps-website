import { useContext, useSyncExternalStore } from "react";

import { HasSessionContext } from "@/features/auth/context";
import { customerAuthService } from "@/features/auth/lib/authService";

type UseCustomerAuthReturn = {
  isAuthenticated: boolean;
};

const getIsAuthenticated = (): boolean => !!customerAuthService.getToken();

export const useCustomerAuth = (): UseCustomerAuthReturn => {
  // A Client Component can't read the cookie during the server render, so the
  // root layout reads it and passes the answer down.
  const hasSession = useContext(HasSessionContext);
  const isAuthenticated = useSyncExternalStore(
    customerAuthService.subscribe,
    getIsAuthenticated,
    () => hasSession,
  );

  return { isAuthenticated };
};

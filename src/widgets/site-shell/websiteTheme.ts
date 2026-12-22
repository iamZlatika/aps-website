import { createContext, useContext } from "react";

import {
  type WebsiteTheme,
  type WebsiteThemeResolved,
} from "@/widgets/site-shell/lib/themeState";

export type WebsiteThemeContextValue = {
  theme: WebsiteTheme;
  resolvedTheme: WebsiteThemeResolved;
  setTheme: (theme: WebsiteTheme) => void;
};

export const WebsiteThemeContext =
  createContext<WebsiteThemeContextValue | null>(null);

export const useWebsiteTheme = (): WebsiteThemeContextValue => {
  const ctx = useContext(WebsiteThemeContext);
  if (!ctx)
    throw new Error("useWebsiteTheme must be used inside WebsiteLayout");
  return ctx;
};

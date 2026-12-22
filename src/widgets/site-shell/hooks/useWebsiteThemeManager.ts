import Cookies from "js-cookie";
import { useEffect, useState } from "react";

import {
  SYSTEM_THEME_COOKIE_NAME,
  THEME_STORAGE_KEY,
} from "@/shared/lib/constants";
import { storageGet } from "@/shared/lib/storage";
import {
  parseTheme,
  resolveTheme,
  WEBSITE_THEMES,
  type WebsiteTheme,
  type WebsiteThemeState,
} from "@/widgets/site-shell/lib/themeState";
import { type WebsiteThemeContextValue } from "@/widgets/site-shell/websiteTheme";

// "lax", not "strict": the theme must also arrive when the site is opened
// from a link on another site.
const saveCookie = (name: string, value: string): void => {
  Cookies.set(name, value, { expires: 365, secure: true, sameSite: "lax" });
};

/**
 * `initial` comes from the cookies read in the root layout, so the server HTML
 * already has the right colours and nothing is repainted after hydration.
 */
export const useWebsiteThemeManager = (
  initial: WebsiteThemeState,
): WebsiteThemeContextValue => {
  const [theme, setThemeState] = useState<WebsiteTheme>(initial.theme);
  const [systemDark, setSystemDark] = useState(initial.systemDark);

  const setTheme = (next: WebsiteTheme) => {
    setThemeState(next);
    saveCookie(THEME_STORAGE_KEY, next);
  };

  // The choice used to live in localStorage — move it to the cookie once.
  useEffect(() => {
    if (Cookies.get(THEME_STORAGE_KEY)) return;
    const legacy = parseTheme(storageGet(THEME_STORAGE_KEY));
    if (legacy) {
      setThemeState(legacy);
      saveCookie(THEME_STORAGE_KEY, legacy);
    }
  }, []);

  // The server can't see the device theme, so remember it for the next visit.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = (isDark: boolean) => {
      setSystemDark(isDark);
      saveCookie(
        SYSTEM_THEME_COOKIE_NAME,
        isDark ? WEBSITE_THEMES.DARK : WEBSITE_THEMES.LIGHT,
      );
    };
    sync(mq.matches);
    const handler = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return {
    theme,
    resolvedTheme: resolveTheme({ theme, systemDark }),
    setTheme,
  };
};

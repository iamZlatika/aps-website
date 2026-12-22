import { renderHook } from "@testing-library/react";
import Cookies from "js-cookie";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { HasSessionContext } from "@/features/auth/context";
import { useCustomerAuth } from "@/features/auth/hooks/useCustomerAuth";
import { THEME_STORAGE_KEY } from "@/shared/lib/constants";
import { useWebsiteThemeManager } from "@/widgets/site-shell/hooks/useWebsiteThemeManager";
import {
  buildThemeState,
  resolveTheme,
} from "@/widgets/site-shell/lib/themeState";

const resolve = (theme?: string, system?: string) =>
  resolveTheme(buildThemeState(theme, system));

const AuthProbe = () => (useCustomerAuth().isAuthenticated ? "in" : "out");

describe("first render", () => {
  afterEach(() => {
    localStorage.clear();
    Cookies.remove(THEME_STORAGE_KEY);
  });

  it("uses the saved theme regardless of the device one", () => {
    expect(resolve("dark", "light")).toBe("dark");
    expect(resolve("light", "dark")).toBe("light");
  });

  it("follows the remembered device theme when nothing or garbage is saved", () => {
    expect(resolve("system", "dark")).toBe("dark");
    expect(resolve(undefined, "dark")).toBe("dark");
    expect(resolve("purple", undefined)).toBe("light");
  });

  it("knows on the server whether the customer is signed in", () => {
    const html = (hasSession: boolean) =>
      renderToString(
        <HasSessionContext.Provider value={hasSession}>
          <AuthProbe />
        </HasSessionContext.Provider>,
      );

    expect(html(true)).toBe("in");
    expect(html(false)).toBe("out");
  });

  it("picks up a theme saved in localStorage by the previous version", () => {
    window.matchMedia = () =>
      ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList;
    localStorage.setItem(THEME_STORAGE_KEY, "dark");

    const { result } = renderHook(() =>
      useWebsiteThemeManager(buildThemeState(undefined, undefined)),
    );

    expect(result.current.theme).toBe("dark");
    expect(result.current.resolvedTheme).toBe("dark");
  });
});

export const WEBSITE_THEMES = {
  DARK: "dark",
  LIGHT: "light",
  SYSTEM: "system",
} as const;

export type WebsiteTheme = (typeof WEBSITE_THEMES)[keyof typeof WEBSITE_THEMES];
export type WebsiteThemeResolved = "dark" | "light";

export type WebsiteThemeState = {
  theme: WebsiteTheme;
  /** The device prefers dark, as of the last visit. */
  systemDark: boolean;
};

export function parseTheme(
  value: string | null | undefined,
): WebsiteTheme | null {
  return Object.values(WEBSITE_THEMES).find((theme) => theme === value) ?? null;
}

/** Initial theme from the cookies, the same for the server and the first client render. */
export function buildThemeState(
  theme: string | undefined,
  systemTheme: string | undefined,
): WebsiteThemeState {
  return {
    theme: parseTheme(theme) ?? WEBSITE_THEMES.SYSTEM,
    systemDark: systemTheme === WEBSITE_THEMES.DARK,
  };
}

export function resolveTheme({
  theme,
  systemDark,
}: WebsiteThemeState): WebsiteThemeResolved {
  if (theme === WEBSITE_THEMES.SYSTEM) return systemDark ? "dark" : "light";
  return theme;
}

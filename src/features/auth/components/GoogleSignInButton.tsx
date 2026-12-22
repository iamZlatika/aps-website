import { useTranslations } from "next-intl";

import { WEBSITE_AUTH_API } from "@/features/auth/api/endpoints";
import { GoogleIcon } from "@/shared/components/icons/GoogleIcon";

export const GoogleSignInButton = () => {
  const t = useTranslations();

  const handleClick = () => {
    window.location.href =
      process.env.NEXT_PUBLIC_API_URL + WEBSITE_AUTH_API.googleRedirect();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="ws-btn ws-btn-ghost w-full justify-center"
    >
      <GoogleIcon className="size-[18px] shrink-0" />
      {t("login.googleButton")}
    </button>
  );
};

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { CUSTOMER_AUTH_COOKIE_NAME } from "@/features/auth/lib/authService";
import { ClientOnly } from "@/shared/components/ClientOnly";
import { LOGIN_MODAL_VALUE, MODAL_PARAM } from "@/shared/lib/modalParams";
import { WebsiteLoader } from "@/widgets/site-shell/Loader";
import { WEBSITE_LINKS } from "@/widgets/site-shell/navigation";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface CabinetLayoutProps {
  children: ReactNode;
}

export default async function CabinetLayout({ children }: CabinetLayoutProps) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_AUTH_COOKIE_NAME)?.value;

  if (!token) {
    redirect(`${WEBSITE_LINKS.home}?${MODAL_PARAM}=${LOGIN_MODAL_VALUE}`);
  }

  // The customer's token is only readable in the browser (axios + js-cookie),
  // so rendering the cabinet on the server would always end in a 401.
  return (
    <ClientOnly
      fallback={
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-ws-bg">
          <WebsiteLoader />
        </div>
      }
    >
      {children}
    </ClientOnly>
  );
}

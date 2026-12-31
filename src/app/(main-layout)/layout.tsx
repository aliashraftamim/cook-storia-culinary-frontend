/* eslint-disable no-undef */
/* eslint-disable import/order */
import Footer from "@/src/components/Shared/Footer/Footer";
import { MobileBottomNav, MobileTopBar } from "@/src/components/Shared/MobileChrome";
import { Navbar } from "@/src/components/Shared/navbar";
import { fontSans } from "@/src/config/fonts";
import { siteConfig } from "@/src/config/site";

import "@/src/styles/globals.css";
import { ScrollShadow } from "@nextui-org/scroll-shadow";
import clsx from "clsx";
import { Metadata, Viewport } from "next";

import SideMenu from "@/src/components/Shared/CommonSideMenu/SideMenuLeft";

import { ReactNode } from "react";

import SideMenuRight from "@/src/components/Shared/CommonSideMenu/SideMenuRight";
import { getCurrentUser } from "@/src/services/AuthService";
import { redirect } from "next/navigation";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default async function MainLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();

  if (user?.role == "admin") {
    redirect("/dashboard");
  }
  if (!user) {
    redirect("/login");
  }

  return (
    <>
      <div
        className={clsx(
          "min-h-screen  font-sans antialiased max-w-[1420px] mx-auto",
          fontSans.variable
        )}
      >
        <>
          <div className="relative flex flex-col ">
            <div className="hidden lg:block">
              <Navbar />
            </div>
            <MobileTopBar />

            <div className="flex items-center justify-center lg:gap-10 overflow-hidden lg:mx-5">
              <div className="lg:w-[25%] lg:block hidden">
                <SideMenu />
              </div>
              <ScrollShadow
                hideScrollBar
                className="lg:ml-auto lg:w-[50%] w-full h-screen pb-28 lg:pb-10 mx-auto overflow-x-hidden"
                isEnabled={false}
                offset={0}
              >
                {children}
              </ScrollShadow>
              <div className="lg:w-[25%] lg:block hidden ">
                <SideMenuRight />
              </div>
            </div>
          </div>
        </>
      </div>
      <div className="hidden lg:block">
        <Footer />
      </div>
      <MobileBottomNav />
    </>
  );
}

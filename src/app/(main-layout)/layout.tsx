/* eslint-disable no-undef */
/* eslint-disable import/order */
import Footer from "@/src/components/Shared/Footer/Footer";
import { MobileBottomNav, MobileTopBar } from "@/src/components/Shared/MobileChrome";
import { Navbar } from "@/src/components/Shared/navbar";
import { fontSans } from "@/src/config/fonts";
import { siteConfig } from "@/src/config/site";

import "@/src/styles/globals.css";
import clsx from "clsx";
import { Viewport } from "next";

import MainShell from "@/src/components/Shared/MainShell";

import { ReactNode } from "react";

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
          "min-h-screen w-full font-sans antialiased",
          fontSans.variable
        )}
      >
        <>
          <div className="relative flex flex-col ">
            <div className="hidden lg:block">
              <Navbar />
            </div>
            <MobileTopBar />

            <MainShell>{children}</MainShell>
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

"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";

import SideMenu from "@/src/components/Shared/CommonSideMenu/SideMenuLeft";
import SideMenuRight from "@/src/components/Shared/CommonSideMenu/SideMenuRight";

/**
 * Responsive app shell.
 *
 * - Mobile / tablet (<lg): single column, full width (MobileChrome handles nav).
 * - Desktop (lg+): fixed-width left nav (260px) + fluid center column.
 * - Wide desktop (xl+): right rail (300px) appears on feed-like pages only.
 *   Marketplace and Society are content-wide sections, so the right rail is
 *   hidden there and the center column gets the full remaining width —
 *   previously every page was squeezed into a 50% center strip between two
 *   25% sidebars, which broke grids/cards on PC.
 * - Normal page scroll; sidebars are sticky with their own scroll area.
 */
export default function MainShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const wideSection =
    pathname.startsWith("/marketplace") ||
    pathname.startsWith("/society") ||
    // Profile, settings, membership and account pages live under /user;
    // about/contact/messages also need the full center width.
    pathname.startsWith("/user") ||
    pathname.startsWith("/about-us") ||
    pathname.startsWith("/contact-us") ||
    pathname.startsWith("/discus");

  return (
    <div className="mx-auto flex w-full max-w-[1600px] items-start lg:gap-6 lg:pt-5 lg:px-5 xl:gap-8">
      <aside className="sticky top-[80px] hidden h-[calc(100vh-80px)] w-[260px] shrink-0 overflow-y-auto pb-8 pr-1 lg:block [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <SideMenu />
      </aside>

      <main className="min-w-0 flex-1 pb-24 lg:pb-10">{children}</main>

      {!wideSection && (
        <aside className="sticky top-[80px] hidden h-[calc(100vh-80px)] w-[300px] shrink-0 overflow-y-auto pb-8 [scrollbar-width:none] xl:block [&::-webkit-scrollbar]:hidden">
          <SideMenuRight />
        </aside>
      )}
    </div>
  );
}

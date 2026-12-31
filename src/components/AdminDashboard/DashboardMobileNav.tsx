"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useUser } from "@/src/context/user.provider";

const LINKS = [
  { name: "Overview", href: "/dashboard" },
  { name: "Manage User", href: "/dashboard/manage-user" },
  { name: "Manage Recipes", href: "/dashboard/manage-recipe" },
  { name: "Create Admin", href: "/dashboard/create-admin" },
  { name: "Manage Admin", href: "/dashboard/manage-admin" },
  { name: "Manage Society", href: "/dashboard/manage-society" },
];

/**
 * Top nav for small screens, where the dashboard side menu is hidden
 * (below lg). Horizontally scrollable pills, active route highlighted.
 */
export default function DashboardMobileNav() {
  const pathname = usePathname();
  const { user } = useUser();

  if (user?.role !== "admin") return null;

  return (
    <nav
      aria-label="Dashboard"
      className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {LINKS.map((link) => {
        const active = pathname === link.href;

        return (
          <Link
            key={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition active:scale-95 ${
              active
                ? "bg-primary text-white"
                : "bg-default-100 text-default-700 hover:bg-default-200"
            }`}
            href={link.href}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}

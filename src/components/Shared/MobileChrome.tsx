"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IoAdd,
  IoChatbubbleOutline,
  IoHome,
  IoHomeOutline,
  IoPeopleOutline,
  IoPersonOutline,
  IoRestaurantOutline,
  IoSparkles,
} from "react-icons/io5";

import { useUser } from "@/src/context/user.provider";
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

const TABS = [
  { label: "For you", href: "/" },
  { label: "Following", href: "/recipe-feed" },
  { label: "Society", href: "/society" },
  { label: "Discuss", href: "/discus" },
  { label: "Marketplace", href: "/marketplace" },
];

/** Twitter/X-style mobile top bar: avatar | logo | Premium, then tabs. */
export const MobileTopBar = () => {
  const { user } = useUser();
  const pathname = usePathname();
  return (
    <header className="lg:hidden sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-default-200">
      <div className="relative flex items-center justify-between px-4 h-14">
        <Link href="/user" aria-label="Profile">
          <Image
            alt="Profile"
            className="rounded-full object-cover w-9 h-9"
            height={36}
            src={(user as any)?.photo || SAVORIA_LOGO} unoptimized
            width={36}
          />
        </Link>
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2"
          aria-label="Savoria home"
        >
          <Image alt="Savoria" className="rounded-lg w-9 h-9" height={36} src={SAVORIA_LOGO} unoptimized width={36} />
          <span className="font-extrabold text-lg tracking-tight">Savoria</span>
        </Link>
        <Link
          href="/user/membership"
          className="flex items-center gap-1 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold"
        >
          <IoSparkles className="text-sky-500" /> Premium
        </Link>
      </div>
      <nav className="flex overflow-x-auto no-scrollbar">
        {TABS.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`relative min-w-0 flex-1 truncate px-1 text-center py-3 text-sm sm:text-[15px] ${
                active ? "font-extrabold" : "font-medium text-default-500"
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1 w-14 rounded-full bg-sky-500" />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
};

/** Twitter/X-style mobile bottom nav with floating compose button. */
export const MobileBottomNav = () => {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", Icon: pathname === "/" ? IoHome : IoHomeOutline },
    { href: "/recipe-feed", label: "Recipes", Icon: IoRestaurantOutline },
    { href: "/society", label: "Society", Icon: IoPeopleOutline },
    { href: "/discus", label: "Messages", Icon: IoChatbubbleOutline },
    { href: "/user", label: "Profile", Icon: IoPersonOutline },
  ];
  return (
    <>
      <Link
        href="/user/add-recipe"
        aria-label="Create recipe"
        className="lg:hidden fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg shadow-sky-500/40 active:scale-95 transition"
      >
        <IoAdd size={30} />
      </Link>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-xl bg-background/85 border-t border-default-200 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around h-16">
          {items.map(({ href, label, Icon }) => (
            <Link
              key={href + label}
              href={href}
              aria-label={label}
              aria-current={pathname === href ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-1.5 ${
                pathname === href ? "font-bold" : "text-default-600"
              }`}
            >
              <Icon size={25} />
              <span className="text-[10px] leading-none">{label}</span>
              {label === "Home" && pathname === "/" && (
                <span className="absolute top-0.5 right-1.5 h-2 w-2 rounded-full bg-sky-500" />
              )}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
};

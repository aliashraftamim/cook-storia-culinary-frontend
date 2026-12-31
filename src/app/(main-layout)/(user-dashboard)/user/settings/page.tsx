"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  IoArrowBack, IoCardOutline, IoChevronForward, IoKeyOutline,
  IoLockClosedOutline, IoLogOutOutline, IoMoonOutline, IoNotificationsOutline,
  IoPersonOutline, IoShieldCheckmarkOutline, IoSparklesOutline,
} from "react-icons/io5";

import { useUser } from "@/src/context/user.provider";
import { logoutUser } from "@/src/services/AuthService";

const Toggle = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    aria-pressed={on}
    className={`w-12 h-7 rounded-full p-1 transition ${on ? "bg-sky-500" : "bg-default-300"}`}
  >
    <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

const Row = ({ icon, title, desc, right, href }: any) => {
  const inner = (
    <>
      <span className="w-10 h-10 rounded-full bg-default-100 flex items-center justify-center shrink-0">{icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold leading-tight">{title}</span>
        {desc && <span className="block text-sm text-default-500 truncate">{desc}</span>}
      </span>
      {right ?? <IoChevronForward className="text-default-400 shrink-0" />}
    </>
  );
  const cls = "w-full flex items-center gap-3 px-4 py-3 hover:bg-default-50 transition text-left";
  return href ? <Link href={href} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>;
};

const Section = ({ title, children }: any) => (
  <section className="mt-6">
    <h2 className="px-4 text-sm font-extrabold uppercase tracking-wide text-default-500">{title}</h2>
    <div className="mt-2 divide-y divide-default-100 border-y border-default-100">{children}</div>
  </section>
);

export default function SettingsPage() {
  const { user, isUserLoading, setIsUserLoading } = useUser();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [prefs, setPrefs] = useState({ notifications: true, emailUpdates: false, privateAccount: false });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("forkful-settings");
      if (saved) setPrefs(JSON.parse(saved));
    } catch {}
  }, []);

  const togglePref = (key: keyof typeof prefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try { localStorage.setItem("forkful-settings", JSON.stringify(next)); } catch {}
  };

  const logout = async () => {
    if (!window.confirm("Log out of Savoria?")) return;
    await logoutUser();
    setIsUserLoading(true);
    router.push("/login");
    router.refresh();
  };

  if (isUserLoading && !user) {
    return (
      <div className="px-4 py-10" aria-busy="true">
        <div className="h-6 w-32 rounded bg-default-200 animate-pulse" />
        <div className="mt-6 flex items-center gap-3">
          <div className="h-14 w-14 rounded-full bg-default-200 animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 w-36 rounded bg-default-200 animate-pulse" />
            <div className="h-3 w-48 rounded bg-default-100 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <header className="sticky top-0 z-30 flex items-center gap-4 px-4 py-3 bg-background/80 backdrop-blur-md border-b border-default-200">
        <Link href="/user" aria-label="Back" className="p-1.5 -ml-1.5 rounded-full hover:bg-default-100">
          <IoArrowBack size={20} />
        </Link>
        <h1 className="text-lg font-extrabold">Settings</h1>
      </header>

      <Link href="/user" className="flex items-center gap-3 px-4 py-4 border-b border-default-100 hover:bg-default-50 transition">
        <Avatar src={(user as any)?.photo} name={user?.name} size="lg" />
        <span className="flex-1 min-w-0">
          <span className="block font-extrabold truncate">{user?.name || "Savoria Chef"}</span>
          <span className="block text-sm text-default-500 truncate">{user?.email}</span>
          <span className="block text-sm text-sky-500 font-semibold">See your profile</span>
        </span>
        <IoChevronForward className="text-default-400" />
      </Link>

      <Section title="Account">
        <Row icon={<IoPersonOutline size={20} />} title="Edit profile" desc="Name, photo and bio" href="/user/update-user-info" />
        <Row icon={<IoKeyOutline size={20} />} title="Change password" desc="Keep your account secure" href="/user/change-password" />
        <Row icon={<IoSparklesOutline size={20} />} title="Savoria Premium" desc={user?.isPremium ? "Premium active" : "Unlock premium recipes"} href="/user/membership" />
        <Row icon={<IoCardOutline size={20} />} title="My recipes" desc="Edit or delete your posts" href="/user/update-recipe" />
      </Section>

      <Section title="Privacy">
        <Row
          icon={<IoLockClosedOutline size={20} />}
          title="Private account (coming soon)"
          desc="Not active yet — your posts stay public for now"
          right={
            <span className="rounded-full bg-default-100 px-3 py-1 text-xs font-bold text-default-500">
              Soon
            </span>
          }
        />
        <Row icon={<IoShieldCheckmarkOutline size={20} />} title="Account security" desc="Password and login activity" href="/user/change-password" />
      </Section>

      <Section title="Notifications">
        <Row
          icon={<IoNotificationsOutline size={20} />}
          title="Push notifications"
          desc="Preference saved on this device only — push isn't live yet"
          right={<Toggle on={prefs.notifications} onClick={() => togglePref("notifications")} />}
        />
        <Row
          icon={<IoNotificationsOutline size={20} />}
          title="Email updates"
          desc="Preference saved on this device only — no emails are sent yet"
          right={<Toggle on={prefs.emailUpdates} onClick={() => togglePref("emailUpdates")} />}
        />
      </Section>

      <Section title="Appearance">
        <Row
          icon={<IoMoonOutline size={20} />}
          title="Dark mode"
          desc={theme === "dark" ? "On" : "Off"}
          right={<Toggle on={theme === "dark"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />}
        />
      </Section>

      <div className="px-4 mt-8">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 rounded-full border border-danger/40 text-danger font-bold py-3 hover:bg-danger/10 transition active:scale-[0.98]"
        >
          <IoLogOutOutline size={20} /> Log out
        </button>
        <p className="text-center text-xs text-default-400 mt-4">Savoria · Cook, share, savor together</p>
      </div>
    </div>
  );
}

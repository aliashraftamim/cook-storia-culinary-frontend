"use client";

import { useEffect, useState } from "react";

import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

/**
 * Savoria app splash — shown once per browser session on first load,
 * like big social apps. Fades out on its own (~1.2s), never blocks
 * interaction after that, and respects prefers-reduced-motion.
 * An inline script in the root layout sets data-splash-seen before
 * first paint on repeat visits so there is no flash.
 */
const SplashScreen = () => {
  const [phase, setPhase] = useState<"visible" | "leaving" | "gone">(
    "visible"
  );

  useEffect(() => {
    let seen = false;

    try {
      seen = sessionStorage.getItem("savoria-splash-seen") === "1";
      sessionStorage.setItem("savoria-splash-seen", "1");
    } catch {
      // storage unavailable — just show the splash once this load
    }
    if (seen) {
      setPhase("gone");

      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hold = reduced ? 350 : 1150;
    const fade = reduced ? 0 : 400;
    const leaveTimer = setTimeout(() => setPhase("leaving"), hold);
    const goneTimer = setTimeout(() => setPhase("gone"), hold + fade);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(goneTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-label="Savoria is loading"
      className={`savoria-splash fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#0B5D3B] to-[#06281A] transition-opacity duration-400 ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="status"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt="Savoria"
        className="savoria-splash-logo h-28 w-28 rounded-[28px] shadow-2xl sm:h-32 sm:w-32"
        height={128}
        src={SAVORIA_LOGO}
        width={128}
      />
      <p className="mt-6 text-4xl font-extrabold tracking-tight text-[#FFF8EC]">
        Savoria
      </p>
      <p className="mt-2 text-sm font-medium text-[#FFF8EC]/70">
        Cook, share, savor together
      </p>
      <div aria-hidden className="mt-8 flex gap-1.5">
        <span className="savoria-dot h-2 w-2 rounded-full bg-[#F59E0B]" />
        <span
          className="savoria-dot h-2 w-2 rounded-full bg-[#FFF8EC]"
          style={{ animationDelay: "0.15s" }}
        />
        <span
          className="savoria-dot h-2 w-2 rounded-full bg-[#F59E0B]"
          style={{ animationDelay: "0.3s" }}
        />
      </div>
      <style>{`
        html[data-splash-seen="1"] .savoria-splash { display: none; }
        @keyframes savoria-pop {
          0% { transform: scale(0.82); opacity: 0; }
          55% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes savoria-breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.045); }
        }
        @keyframes savoria-dot-bounce {
          0%, 100% { transform: translateY(0); opacity: 0.55; }
          50% { transform: translateY(-5px); opacity: 1; }
        }
        .savoria-splash-logo {
          animation: savoria-pop 0.55s ease-out both,
            savoria-breathe 1.6s ease-in-out 0.55s infinite;
        }
        .savoria-dot { animation: savoria-dot-bounce 0.9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .savoria-splash-logo, .savoria-dot { animation: none; }
          .savoria-splash { transition: none; }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;

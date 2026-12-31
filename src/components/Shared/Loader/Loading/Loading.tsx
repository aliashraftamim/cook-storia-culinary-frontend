import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

import "./loading.css";

/**
 * Branded Savoria loading screen — panda logo, wordmark and tagline
 * while a route loads. Used by src/app/loading.tsx and
 * src/app/(main-layout)/loading.tsx.
 */
const Loading = () => {
  return (
    <div
      aria-label="Savoria is loading"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFF8EC] dark:bg-[#06281A]"
      role="status"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt="Savoria"
        className="savoria-loading-logo h-24 w-24 rounded-[24px] shadow-xl sm:h-28 sm:w-28"
        height={112}
        src={SAVORIA_LOGO}
        width={112}
      />
      <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#0B5D3B] dark:text-[#FFF8EC]">
        Savoria
      </p>
      <p className="mt-1.5 text-sm font-medium text-[#0B5D3B]/60 dark:text-[#FFF8EC]/60">
        Cook, share, savor together
      </p>
      <div aria-hidden className="mt-7 flex gap-1.5">
        <span className="savoria-loading-dot h-2 w-2 rounded-full bg-[#F59E0B]" />
        <span
          className="savoria-loading-dot h-2 w-2 rounded-full bg-[#0B5D3B] dark:bg-[#FFF8EC]"
          style={{ animationDelay: "0.15s" }}
        />
        <span
          className="savoria-loading-dot h-2 w-2 rounded-full bg-[#F59E0B]"
          style={{ animationDelay: "0.3s" }}
        />
      </div>
    </div>
  );
};

export default Loading;

"use client";

import Link from "next/link";
import { IoArrowBack } from "react-icons/io5";

const FALLBACK_COVER =
  "https://res.cloudinary.com/dyalzfwd4/image/upload/v1734884282/digital-art-style-pottery-illustration_1_ei4tal.jpg";

/** Cover banner with back button + gradient overlay. */
export default function SocietyHeader({
  coverImage,
  societyName,
}: {
  coverImage?: string;
  societyName?: string;
}) {
  return (
    <div className="relative mx-auto h-40 w-full max-w-5xl overflow-hidden sm:h-56 lg:mt-4 lg:h-64 lg:rounded-3xl bg-gradient-to-br from-orange-500 via-rose-500 to-fuchsia-600 ">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={societyName ? `${societyName} cover` : "Society cover"}
        className="absolute inset-0 h-full w-full object-cover"
        src={coverImage || FALLBACK_COVER}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/25" />
      <Link
        aria-label="Back to societies"
        className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60 active:scale-95"
        href="/society"
      >
        <IoArrowBack size={18} />
      </Link>
    </div>
  );
}

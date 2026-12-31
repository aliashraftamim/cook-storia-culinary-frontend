"use client";

import Link from "next/link";
import { useState } from "react";
import {
  IoCheckmarkCircle, IoCheckmark, IoClose, IoSparkles,
} from "react-icons/io5";

const BENEFITS = [
  { title: "Premium recipes", desc: "Unlock every premium recipe from top chefs" },
  { title: "Verified badge", desc: "Blue checkmark on your profile and posts" },
  { title: "Pro chef status", desc: "Stand out in the feed and search" },
  { title: "Exclusive tutorials", desc: "In-depth cooking techniques and expert tips" },
  { title: "Priority support", desc: "Fast help for all your questions" },
];

const PlanAds = () => {
  const [selected, setSelected] = useState(true);
  return (
    <div className="min-h-screen pb-24 lg:pb-10">
      <header className="sticky top-0 z-30 flex items-center gap-4 px-4 py-3 bg-background/80 backdrop-blur-md border-b border-default-200">
        <Link href="/" aria-label="Close" className="p-1.5 -ml-1.5 rounded-full hover:bg-default-100">
          <IoClose size={22} />
        </Link>
        <h1 className="text-lg font-extrabold">Forkful Premium</h1>
      </header>

      <div className="px-4 pt-8 max-w-[560px] mx-auto">
        <div className="flex items-center gap-2 text-sky-500">
          <IoSparkles size={28} />
          <span className="text-2xl font-extrabold text-foreground">Premium</span>
        </div>
        <h2 className="text-[28px] leading-tight font-extrabold mt-4">
          Cook like a pro. <br />Share like a star.
        </h2>
        <p className="text-default-500 mt-2 text-[15px]">
          Get the verified badge, unlock premium recipes and stand out in the
          Forkful community.
        </p>

        <button
          onClick={() => setSelected(!selected)}
          className={`w-full text-left mt-6 rounded-2xl border-2 p-4 transition ${
            selected ? "border-sky-500 bg-sky-500/5" : "border-default-200"
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-extrabold text-lg">Premium</p>
              <p className="text-default-500 text-sm">One-time payment · lifetime access</p>
            </div>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-white ${selected ? "bg-sky-500" : "bg-default-300"}`}>
              {selected && <IoCheckmark size={16} />}
            </span>
          </div>
          <p className="mt-3">
            <span className="text-3xl font-extrabold">$200</span>
            <span className="text-default-500"> one-time</span>
          </p>
        </button>

        <ul className="mt-6 space-y-4">
          {BENEFITS.map((b) => (
            <li key={b.title} className="flex gap-3">
              <IoCheckmarkCircle className="text-sky-500 shrink-0 mt-0.5" size={22} />
              <div>
                <p className="font-bold leading-tight">{b.title}</p>
                <p className="text-default-500 text-sm">{b.desc}</p>
              </div>
            </li>
          ))}
        </ul>

        <Link
          href="/user/membership/payment"
          className="block text-center mt-8 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-[17px] py-3.5 transition active:scale-[0.98]"
        >
          Subscribe &amp; Pay
        </Link>
        <p className="text-center text-default-400 text-xs mt-3">
          Secure payment by Stripe. By subscribing you agree to our Terms.
        </p>
      </div>
    </div>
  );
};

export default PlanAds;

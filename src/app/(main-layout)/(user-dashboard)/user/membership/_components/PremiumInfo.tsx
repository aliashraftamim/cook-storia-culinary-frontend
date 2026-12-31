"use client";

import { Avatar } from "@nextui-org/avatar";
import moment from "moment";
import { IoCheckmarkCircle, IoSparkles } from "react-icons/io5";

import { useUser } from "@/src/context/user.provider";

const FEATURES = [
  "Premium recipes unlocked",
  "Verified badge on profile & posts",
  "Pro chef status",
  "Exclusive tutorials",
  "Priority support",
];

const PremiumInfo = () => {
  const { user } = useUser();
  const payment = (user as any)?.paymentStatus;

  return (
    <div className="min-h-screen pb-24 lg:pb-10">
      <header className="sticky top-0 z-30 px-4 py-3 bg-background/80 backdrop-blur-md border-b border-default-200">
        <h1 className="text-lg font-extrabold">Savoria Premium</h1>
      </header>
      <div className="px-4 pt-8 max-w-[560px] mx-auto">
        <div className="flex items-center gap-3">
          <Avatar src={(user as any)?.photo} name={user?.name} size="lg" />
          <div>
            <p className="font-extrabold text-lg flex items-center gap-1.5">
              {user?.name}
              <IoCheckmarkCircle className="text-sky-500" size={20} />
            </p>
            <p className="text-default-500 text-sm">{user?.email}</p>
          </div>
          <span className="ml-auto flex items-center gap-1 rounded-full bg-sky-500/10 text-sky-500 font-bold px-3 py-1 text-sm">
            <IoSparkles /> Premium
          </span>
        </div>

        <h2 className="text-xl font-extrabold mt-8">Your benefits</h2>
        <ul className="mt-3 space-y-3">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-3">
              <IoCheckmarkCircle className="text-sky-500 shrink-0" size={22} />
              <span className="font-medium">{f}</span>
            </li>
          ))}
        </ul>

        <h2 className="text-xl font-extrabold mt-8">Payment</h2>
        <div className="mt-3 rounded-2xl border border-default-200 divide-y divide-default-100">
          <div className="flex justify-between px-4 py-3">
            <span className="text-default-500">Plan</span>
            <span className="font-semibold">Premium · lifetime</span>
          </div>
          <div className="flex justify-between px-4 py-3">
            <span className="text-default-500">Amount</span>
            <span className="font-semibold">
              {payment?.amount != null ? `$${Number(payment.amount).toFixed(2)}` : "—"}
            </span>
          </div>
          <div className="flex justify-between px-4 py-3">
            <span className="text-default-500">Date</span>
            <span className="font-semibold">
              {payment?.date ? moment(payment.date).format("MMM D, YYYY") : "—"}
            </span>
          </div>
          {payment?.transaction && (
            <div className="flex justify-between px-4 py-3 gap-4">
              <span className="text-default-500 shrink-0">Transaction</span>
              <span className="font-mono text-sm truncate">{payment.transaction}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PremiumInfo;

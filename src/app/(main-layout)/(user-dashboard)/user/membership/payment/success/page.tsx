"use client";

import { Button } from "@nextui-org/button";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { useUser } from "@/src/context/user.provider";
import { logoutUser } from "@/src/services/AuthService";

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get("transactionId");
  const amount = searchParams.get("amount");
  const { user: currentUser, setIsUserLoading } = useUser();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  // The current session token still says "not premium" — it was issued
  // before payment. Logging in again refreshes it. This only happens
  // when the user taps the button, never during render.
  const relogin = async () => {
    setLoggingOut(true);
    await logoutUser();
    setIsUserLoading(true);
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-default-200 bg-content1 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-3xl">
          🎉
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Payment successful</h1>
        <p className="mt-2 text-sm text-default-500">
          Thank you! Your Savoria Premium payment is complete.
        </p>
        {transactionId && (
          <p className="mt-4 break-all text-sm">
            <span className="text-default-500">Transaction ID:</span>{" "}
            <strong>{transactionId}</strong>
          </p>
        )}
        {amount && (
          <p className="mt-1 text-sm">
            <span className="text-default-500">Amount:</span>{" "}
            <strong>${amount}</strong>
          </p>
        )}
        {currentUser && !currentUser.isPremium ? (
          <>
            <p className="mt-4 text-sm text-default-500">
              Log in once more so Premium shows up on your account.
            </p>
            <Button
              className="mt-4 w-full rounded-full bg-sky-500 font-bold text-white"
              isLoading={loggingOut}
              onClick={relogin}
            >
              Log in again to activate Premium
            </Button>
          </>
        ) : (
          <Button
            as={Link}
            className="mt-5 w-full rounded-full bg-sky-500 font-bold text-white"
            href="/user/membership"
          >
            See membership
          </Button>
        )}
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-sky-500 hover:underline">
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-default-500">Loading...</div>}>
      <PaymentSuccessInner />
    </Suspense>
  );
}

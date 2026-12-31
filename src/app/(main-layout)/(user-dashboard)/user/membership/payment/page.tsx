"use client";

import { Button } from "@nextui-org/button";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { useUser } from "@/src/context/user.provider";
import convertToCurrency from "@/src/lib/convertToCurrency";

import CheckoutForm from "./_components/checkoutForm";

// Never throw at module scope: a missing publishable key must degrade to
// an honest "payments unavailable" screen, not crash the whole route.
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export default function MembershipPaymentPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [intentError, setIntentError] = useState<string | null>(null);
  const amount: number = convertToCurrency(200);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  // Redirect in an effect, not during render; wait for session restore.
  useEffect(() => {
    if (!isUserLoading && !user) router.push("/login");
  }, [isUserLoading, user, router]);

  const createIntent = useCallback(async () => {
    setIntentError(null);
    setClientSecret(null);
    try {
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.clientSecret) {
        throw new Error(
          data?.error || "Payments are unavailable right now. Please try again later."
        );
      }
      setClientSecret(data.clientSecret);
    } catch (error: any) {
      setIntentError(
        error?.message || "Payments are unavailable right now. Please try again later."
      );
    }
  }, [amount]);

  useEffect(() => {
    if (user && stripePromise) createIntent();
  }, [user, createIntent]);

  if (!stripePromise) {
    return (
      <div className="mx-auto mt-10 w-full max-w-md rounded-2xl border border-default-200 bg-content1 p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold">Premium payments unavailable</h1>
        <p className="mt-2 text-sm text-default-500">
          Card payments aren&apos;t configured yet, so we can&apos;t take a
          Premium payment right now. No charge has been made.
        </p>
        <Button as={Link} className="mt-5 rounded-full bg-sky-500 font-bold text-white" href="/user/membership">
          Back to membership
        </Button>
      </div>
    );
  }

  if (isUserLoading || !user) {
    return <div className="p-8 text-center text-default-500">Loading...</div>;
  }

  if (user.isPremium) {
    return (
      <div className="mx-auto mt-10 w-full max-w-md rounded-2xl border border-default-200 bg-content1 p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold">You&apos;re already Premium 🎉</h1>
        <Button as={Link} className="mt-5 rounded-full bg-sky-500 font-bold text-white" href="/user/membership">
          See membership
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-6 w-full max-w-md rounded-2xl border border-default-200 bg-content1 p-6 shadow-sm sm:mt-10">
      <h1 className="mb-1 text-xl font-extrabold">Savoria Premium</h1>
      <p className="mb-5 text-sm text-default-500">
        One payment of ${amount / 100} unlocks premium recipes.
      </p>
      {intentError ? (
        <div className="text-center">
          <p className="font-bold">Couldn&apos;t start checkout</p>
          <p className="mt-1 text-sm text-default-500">{intentError}</p>
          <Button
            className="mt-4 rounded-full bg-sky-500 font-bold text-white"
            onClick={createIntent}
          >
            Try again
          </Button>
        </div>
      ) : clientSecret ? (
        <Elements options={{ clientSecret }} stripe={stripePromise}>
          <CheckoutForm amount={amount} />
        </Elements>
      ) : (
        <div className="py-8 text-center text-default-500" aria-busy="true">
          Preparing secure checkout...
        </div>
      )}
    </div>
  );
}

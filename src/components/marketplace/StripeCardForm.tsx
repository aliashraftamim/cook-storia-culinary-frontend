"use client";

import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { FormEvent, useState } from "react";
import { FaLock, FaTimes } from "react-icons/fa";

import { formatPrice } from "@/src/lib/marketplace";

// Same publishable-key env var as the membership checkout
// (src/app/(main-layout)/(user-dashboard)/user/membership/payment/page.tsx).
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface Props {
  clientSecret: string;
  /** amount in BDT (৳) shown on the pay button */
  amount: number;
  title?: string;
  onSuccess: (paymentIntentId: string) => void | Promise<void>;
  onClose: () => void;
}

function InnerForm({ amount, title, onSuccess, onClose }: Omit<Props, "clientSecret">) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || processing) return;
    setProcessing(true);
    setError("");
    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message || "Please check your card details.");
        return;
      }
      const { error: confirmError, paymentIntent } =
        await stripe.confirmPayment({
          elements,
          confirmParams: { return_url: window.location.href },
          redirect: "if_required",
        });
      if (confirmError) {
        setError(confirmError.message || "Payment failed. Please try again.");
        return;
      }
      if (paymentIntent?.status === "succeeded") {
        await onSuccess(paymentIntent.id);
      } else {
        setError(
          `Payment status: ${paymentIntent?.status ?? "unknown"}. If money was deducted, check My Orders before paying again.`
        );
      }
    } catch (err: any) {
      setError(err?.message || "Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{title ?? "Pay by card"}</h2>
          <p className="text-sm text-default-500">
            Secure payment via Stripe · {formatPrice(amount)} BDT
          </p>
        </div>
        <button
          aria-label="Close payment"
          className="rounded-full bg-default-100 p-2 text-default-600 disabled:opacity-40"
          disabled={processing}
          type="button"
          onClick={() => {
            if (!processing) onClose();
          }}
        >
          <FaTimes className="h-4 w-4" />
        </button>
      </div>
      <PaymentElement />
      {error && (
        <p className="mt-3 rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <button
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-white transition hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
        disabled={!stripe || !elements || processing}
        type="submit"
      >
        <FaLock className="h-3.5 w-3.5" />
        {processing ? "Processing…" : `Pay ${formatPrice(amount)}`}
      </button>
      <button
        className="mt-2 w-full rounded-full py-2 text-sm font-medium text-default-600 disabled:opacity-40"
        disabled={processing}
        type="button"
        onClick={() => {
          if (!processing) onClose();
        }}
      >
        {processing ? "Processing — please don't close…" : "Cancel payment"}
      </button>
    </form>
  );
}

/** Reusable Stripe Elements card form (order payment + card tips). */
export default function StripeCardForm(props: Props) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-content1 p-5 shadow-xl sm:rounded-3xl">
        {!stripePromise ? (
          <div className="text-center">
            <p className="text-4xl">💳</p>
            <h2 className="mt-2 font-bold">Card payment not configured</h2>
            <p className="mt-1 text-sm text-default-500">
              NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing, so card payment
              can&apos;t open. Please use Cash on Delivery.
            </p>
            <button
              className="mt-4 w-full rounded-full bg-primary py-3 font-semibold text-white"
              onClick={props.onClose}
            >
              Close
            </button>
          </div>
        ) : (
          <Elements
            options={{ clientSecret: props.clientSecret }}
            stripe={stripePromise}
          >
            <InnerForm {...props} />
          </Elements>
        )}
      </div>
    </div>
  );
}

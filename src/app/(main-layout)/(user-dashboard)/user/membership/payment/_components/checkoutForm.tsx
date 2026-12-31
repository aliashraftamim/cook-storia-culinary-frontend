"use client";

import { Button } from "@nextui-org/button";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { authHeaders } from "@/src/services/authHeaders";
import { useUser } from "@/src/context/user.provider";

/**
 * The PaymentIntent is created once by the parent page and handed to
 * <Elements>; this form must not create a second one.
 */
export default function CheckoutForm({ amount }: { amount: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { user: currentUser } = useUser();

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || isLoading || isDone) return;

    setIsLoading(true);
    setErrorMessage("");
    try {
      const { error: submitError } = await elements.submit();

      if (submitError) {
        setErrorMessage(submitError.message || "Payment error occurred.");
        return;
      }

      const { error, paymentIntent }: any = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/user/membership/payment/success`,
        },
        redirect: "if_required",
      });

      if (error) {
        setErrorMessage(error.message || "An error occurred in payment.");
        return;
      }

      if (paymentIntent?.status !== "succeeded") {
        setErrorMessage(
          `Payment not completed (status: ${paymentIntent?.status || "unknown"}). You have not been charged for Premium.`
        );
        return;
      }

      // Ask the backend to grant Premium. The backend verifies this
      // PaymentIntent with Stripe server-side before granting anything.
      const paymentInfo = {
        isPremium: true,
        paymentStatus: {
          success: true,
          transaction: paymentIntent.id,
          amount: paymentIntent.amount / 100,
          date: new Date().toISOString(),
        },
      };

      try {
        const { data }: any = await nexiosInstance.put(
          `/user/update-user/${currentUser?.id}`,
          paymentInfo,
          { headers: await authHeaders() }
        );

        if (!data?.success || !data?.data?.isPremium) {
          throw new Error(data?.message || "Premium was not activated");
        }
      } catch (grantError: any) {
        setErrorMessage(
          `Your payment succeeded (transaction ${paymentIntent.id}) but Premium could not be activated yet: ${
            grantError?.response?.data?.message || grantError?.message || "please try again"
          }. Keep your transaction ID.`
        );
        return;
      }

      setIsDone(true);
      setSuccessMessage(
        `Payment successful. Transaction ID: ${paymentIntent.id}`
      );
      toast.success("Payment successful — welcome to Premium!");
      router.push(
        `/user/membership/payment/success?transactionId=${encodeURIComponent(paymentIntent.id)}&amount=${paymentIntent.amount / 100}`
      );
    } catch (error: any) {
      setErrorMessage(error?.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <form id="payment-form" onSubmit={handleSubmit}>
        <PaymentElement />
        <Button
          className="mt-5 w-full bg-sky-500 font-bold text-white"
          isDisabled={isDone || isLoading || !stripe || !elements || currentUser?.isPremium}
          isLoading={isLoading}
          type="submit"
        >
          {currentUser?.isPremium
            ? "You are premium"
            : isLoading
              ? "Processing..."
              : `Pay $${amount / 100}`}
        </Button>
      </form>
      {errorMessage && (
        <div className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="mt-4 rounded-xl bg-success/10 px-4 py-3 text-sm text-success">
          {successMessage}
        </div>
      )}
    </>
  );
}

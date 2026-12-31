"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { IoMail } from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

interface IFormInfo {
  email: string;
}

/**
 * Step 1 of password reset: request a reset link by email only.
 * (The new password is chosen on /reset-password via the emailed token —
 * asking for it here could never work and implied an insecure flow.)
 */
const ForgotPassword = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<IFormInfo>({ defaultValues: { email: "" } });

  const onSubmit: SubmitHandler<IFormInfo> = async (formData) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setServerMessage(null);
    try {
      const { data }: any = await nexiosInstance.post(
        "/auth/generate-new-password",
        { email: formData.email.trim() }
      );

      if (data.success) {
        // Show exactly what the server says — it is honest about whether
        // reset email is actually available.
        setServerMessage(
          data.message ||
            "If this email has an account, a reset link has been sent."
        );
      } else {
        toast.error(data?.message || "Failed to request a reset link");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "An error occurred. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-10">
      <form
        className="border border-default-200 shadow-xl rounded-2xl p-6 sm:p-10 w-full max-w-[400px] space-y-6 bg-content1"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <Image
            alt="Savoria"
            className="w-14 h-14 rounded-2xl"
            height={56}
            src={SAVORIA_LOGO}
            unoptimized
            width={56}
          />
          <h1 className="text-2xl font-extrabold">Forgot your password?</h1>
          <p className="text-sm text-default-500">
            Enter your account email and we&apos;ll send you a link to choose
            a new password.
          </p>
        </div>

        {serverMessage && (
          <div
            className="rounded-xl bg-sky-500/10 px-4 py-3 text-sm text-sky-700 dark:text-sky-300"
            role="status"
          >
            {serverMessage}
          </div>
        )}

        <div>
          <Input
            label="Email"
            type="email"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
              },
            })}
            placeholder="you@example.com"
            startContent={
              <IoMail className="text-2xl text-default-500 pointer-events-none flex-shrink-0" />
            }
          />
          {errors.email && (
            <p className="mt-1 text-sm text-danger">{errors.email.message}</p>
          )}
        </div>

        <Button
          className="w-full bg-sky-500 font-bold text-white"
          isDisabled={isSubmitting}
          isLoading={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Sending..." : "Send reset link"}
        </Button>

        <div className="flex justify-between items-center text-sm">
          <Link className="text-sky-500 font-semibold hover:underline" href="/login">
            Back to login
          </Link>
          <Link className="text-sky-500 font-semibold hover:underline" href="/register">
            Sign up
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;

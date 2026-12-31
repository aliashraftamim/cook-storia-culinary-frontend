"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { IoEyeOff, IoEyeSharp } from "react-icons/io5";
import { MdPassword } from "react-icons/md";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

interface IFormInfo {
  newPassword: string;
  confirmPassword: string;
}

/** Step 2 of password reset: consume ?token= from the emailed link. */
function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    handleSubmit,
    register,
    getValues,
    formState: { errors },
  } = useForm<IFormInfo>();

  const onSubmit: SubmitHandler<IFormInfo> = async (formData) => {
    if (!token || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data }: any = await nexiosInstance.post("/auth/reset-password", {
        token,
        newPassword: formData.newPassword,
      });

      if (data.success) {
        toast.success("Password updated. Please log in with your new password.");
        router.push("/login");
      } else {
        toast.error(data?.message || "Couldn't reset your password");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "This reset link is invalid or has expired. Request a new one."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const eyeButton = (
    <button
      aria-label="toggle password visibility"
      className="focus:outline-none"
      type="button"
      onClick={() => setIsVisible(!isVisible)}
    >
      {isVisible ? (
        <IoEyeOff className="text-2xl text-default-500 pointer-events-none" />
      ) : (
        <IoEyeSharp className="text-2xl text-default-500 pointer-events-none" />
      )}
    </button>
  );

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-10">
      <div className="border border-default-200 shadow-xl rounded-2xl p-6 sm:p-10 w-full max-w-[400px] bg-content1">
        <div className="flex flex-col items-center gap-2 text-center">
          <Image
            alt="Savoria"
            className="w-14 h-14 rounded-2xl"
            height={56}
            src={SAVORIA_LOGO}
            unoptimized
            width={56}
          />
          <h1 className="text-2xl font-extrabold">Choose a new password</h1>
        </div>

        {!token ? (
          <div className="mt-6 space-y-4 text-center">
            <p className="text-sm text-default-500">
              This page needs the reset link from your email — the link you
              opened is missing its token or has expired.
            </p>
            <Button
              as={Link}
              className="w-full bg-sky-500 font-bold text-white"
              href="/forgot-password"
            >
              Request a new reset link
            </Button>
            <Link href="/login" className="inline-block text-sm font-semibold text-sky-500 hover:underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form className="mt-6 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <Input
                endContent={eyeButton}
                label="New Password"
                placeholder="Enter your new password"
                startContent={
                  <MdPassword className="text-2xl text-default-500 pointer-events-none flex-shrink-0" />
                }
                type={isVisible ? "text" : "password"}
                {...register("newPassword", {
                  required: "New password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
              />
              {errors.newPassword && (
                <p className="mt-1 text-sm text-danger">{errors.newPassword.message}</p>
              )}
            </div>

            <div>
              <Input
                endContent={eyeButton}
                label="Confirm New Password"
                placeholder="Repeat your new password"
                startContent={
                  <MdPassword className="text-2xl text-default-500 pointer-events-none flex-shrink-0" />
                }
                type={isVisible ? "text" : "password"}
                {...register("confirmPassword", {
                  required: "Please confirm your new password",
                  validate: (value) =>
                    value === getValues("newPassword") || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-danger">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              className="w-full bg-sky-500 font-bold text-white"
              isDisabled={isSubmitting}
              isLoading={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Updating..." : "Update password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[90vh] flex items-center justify-center text-default-500">
          Loading...
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}

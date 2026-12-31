"use client";
import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IoEyeOff, IoEyeSharp } from "react-icons/io5";
import { MdPassword } from "react-icons/md";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { authHeaders } from "@/src/services/authHeaders";
import { useUser } from "@/src/context/user.provider";

interface ChangePasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const PasswordChange = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<ChangePasswordForm>();
  const toggleVisibility = () => setIsVisible(!isVisible);
  const { user } = useUser();

  const onSubmit = async (formData: ChangePasswordForm) => {
    if (!user?.id) {
      toast.error("Please log in to change your password");
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data }: any = await nexiosInstance.put(
        `/auth/change-password/${user.id}`,
        {
          oldPassword: formData.oldPassword,
          newPassword: formData.newPassword,
        },
        { headers: await authHeaders() }
      );

      if (data.success) {
        toast.success("Password changed successfully");
        reset();
      } else {
        toast.error(data?.message || "Password change failed");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Couldn't change your password. Check your old password and try again."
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
      onClick={toggleVisibility}
    >
      {isVisible ? (
        <IoEyeOff className="text-2xl text-default-500 pointer-events-none" />
      ) : (
        <IoEyeSharp className="text-2xl text-default-500 pointer-events-none" />
      )}
    </button>
  );

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      <form
        className="border border-default-200 shadow-xl rounded-2xl p-6 sm:p-10 w-full max-w-[500px] space-y-6 bg-content1"
        onSubmit={handleSubmit(onSubmit)}
      >
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center">
          Change Password
        </h2>

        <div>
          <Input
            endContent={eyeButton}
            label="Old Password"
            placeholder="Enter your old password"
            startContent={
              <MdPassword className="text-2xl text-default-500 pointer-events-none flex-shrink-0" />
            }
            type={isVisible ? "text" : "password"}
            {...register("oldPassword", {
              required: "Old password is required",
            })}
          />
          {errors.oldPassword && (
            <p className="mt-1 text-sm text-danger">{errors.oldPassword.message}</p>
          )}
        </div>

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
              validate: (value) =>
                value !== getValues("oldPassword") ||
                "New password must be different from the old one",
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
            <p className="mt-1 text-sm text-danger">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          className="w-full bg-sky-500 font-bold text-white"
          isDisabled={isSubmitting}
          isLoading={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Saving..." : "Save"}
        </Button>
      </form>
    </div>
  );
};

export default PasswordChange;

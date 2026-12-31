"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { IoEyeOff, IoEyeSharp, IoMail } from "react-icons/io5";
import { LuUserPlus } from "react-icons/lu";
import { MdPassword } from "react-icons/md";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { authHeaders } from "@/src/services/authHeaders";
import { IUserFormInfo } from "@/src/types/user";

const CreateAdmin = () => {
  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);

  // Using react-hook-form
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IUserFormInfo>({
    defaultValues: { username: "", email: "", password: "", profilePicture: "" },
  });
  
  const onSubmit: SubmitHandler<IUserFormInfo> = async (formData) => {
    try {
      // Admin-only endpoint: creates a new admin, or promotes the existing
      // account with this email. Public registration can never grant admin.
      const { data }: any = await nexiosInstance.post(
        "/user/create-admin",
        {
          username: formData.username?.trim() || undefined,
          email: formData.email?.trim(),
          password: formData.password || undefined,
          profilePicture: formData.profilePicture?.trim() || undefined,
        },
        { headers: await authHeaders() }
      );

      if (!data?.success) throw new Error(data?.message);
      toast.success(
        data?.data?.promoted
          ? `${formData.email} is now an admin`
          : "Admin account created"
      );
      reset();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Could not create admin — are you logged in as an admin?"
      );
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center ">
      <form
        className="border border-gray-200 shadow-2xl shadow-sky-600/40 rounded-lg lg:p-12 p-5 w-[500px] space-y-8"
        onSubmit={handleSubmit(onSubmit)}
      >
        <h2 className="text-3xl font-bold text-center text-default-800">
          Create An Admin
        </h2>
        <p className="text-center text-sm text-default-500">
          Enter an existing user&apos;s email to promote them, or fill in
          every field to create a new admin account.
        </p>

        <Input
          className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
          label="User Name"
          placeholder="New admin name (not needed to promote)"
          {...register("username")}
          startContent={
            <LuUserPlus className="text-2xl text-gray-600 pointer-events-none flex-shrink-0" />
          }
          type="text"
        />
        {errors.username && (
          <p className="text-red-500">{errors.username.message}</p>
        )}

        <Input
          className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
          label="Email"
          placeholder="you@example.com"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email",
            },
          })}
          startContent={
            <IoMail className="text-2xl text-gray-600 pointer-events-none flex-shrink-0" />
          }
          type="email"
        />
        {errors.email && <p className="text-red-500">{errors.email.message}</p>}

        <Input
          className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
          label="Password"
          placeholder="Password for a new account"
          {...register("password", {
            validate: (v) =>
              !v || v.length >= 6 || "Password must be at least 6 characters",
          })}
          endContent={
            <button
              aria-label="toggle password visibility"
              className="focus:outline-none"
              type="button"
              onClick={toggleVisibility}
            >
              {isVisible ? (
                <IoEyeOff className="text-2xl text-gray-600 pointer-events-none" />
              ) : (
                <IoEyeSharp className="text-2xl text-gray-600 pointer-events-none" />
              )}
            </button>
          }
          startContent={
            <MdPassword className="text-2xl text-gray-600 pointer-events-none flex-shrink-0" />
          }
          type={isVisible ? "text" : "password"}
        />
        {errors.password && (
          <p className="text-red-500">{errors.password.message}</p>
        )}

        <Input
          className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
          label="Profile URL"
          placeholder="image.com"
          {...register("profilePicture")}
          startContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">https://</span>
            </div>
          }
          type="url"
        />
        {errors.profilePicture && (
          <p className="text-red-500">{errors.profilePicture.message}</p>
        )}

        <Button
          className="w-full text-white bg-black hover:bg-gray-800 transition-colors duration-300"
          color="primary"
          isLoading={isSubmitting}
          type="submit"
          variant="shadow"
        >
          Create / promote admin
        </Button>

        <div className="text-center">
          <span className="text-sm text-gray-500">
            Already have an account?&nbsp;
          </span>
          <Link
            className="text-sm text-blue-600 hover:underline focus:outline-none"
            href="/login"
          >
            Login
          </Link>
        </div>
      </form>
    </div>
  );
};

export default CreateAdmin;

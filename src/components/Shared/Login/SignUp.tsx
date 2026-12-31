"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { IoEyeOff, IoEyeSharp, IoMail } from "react-icons/io5";
import { LuUserPlus } from "react-icons/lu";
import { MdPassword } from "react-icons/md";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { useUser } from "@/src/context/user.provider";
import { IUserFormInfo } from "@/src/types/user";
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

const SignUp = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);

  // Using react-hook-form
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<IUserFormInfo>({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      profilePicture: "",
    },
  });
  const router = useRouter();
  const { setIsUserLoading } = useUser();

  const onSubmit: SubmitHandler<IUserFormInfo> = async (formData) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const username = formData.username.trim();
      const { data }: any = await nexiosInstance.post("/user/create-user", {
        username,
        email: formData.email.trim(),
        password: formData.password,
        // Profile photo is optional: fall back to a generated initials
        // avatar instead of shipping an expiring stock-photo URL.
        profilePicture:
          formData.profilePicture?.trim() ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=14532d&color=fff`,
        role: "user",
      });

      if (data.success) {
        setIsUserLoading(true);
        toast.success("Registration successful! Please log in.");
        router.push("/login");
      } else {
        toast.error(data?.message || "Failed to register");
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
    <div className="flex dark:bg-black/60 items-center justify-center ">
      <form
        className="border border-gray-200 shadow-2xl shadow-sky-600/40 rounded-lg lg:p-12 p-6 w-full space-y-5"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex flex-col items-center gap-2">
          <Image
            alt="Savoria"
            className="w-16 h-16 rounded-2xl mx-auto"
            height={64}
            src={SAVORIA_LOGO} unoptimized
            width={64}
          />
          <span className="text-2xl font-extrabold tracking-tight">Savoria</span>
        </div>
        <Input
          className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
          label="User Name"
          placeholder="Drop your user name"
          {...register("username", { required: "Username is required" })}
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
          {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" } })}
          startContent={
            <IoMail className="text-2xl text-gray-600 pointer-events-none flex-shrink-0" />
          }
          type="email"
        />
        {errors.email && <p className="text-red-500">{errors.email.message}</p>}

        <Input
          className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
          label="Password"
          placeholder="Enter your password"
          {...register("password", { required: "Password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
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
          label="Profile photo URL (optional)"
          placeholder="example.com/photo.jpg"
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
          isDisabled={isSubmitting}
          isLoading={isSubmitting}
          type="submit"
          variant="shadow"
        >
          {isSubmitting ? "Creating account..." : "Register"}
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

export default SignUp;

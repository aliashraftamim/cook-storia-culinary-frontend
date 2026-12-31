"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { IoEyeOff, IoEyeSharp } from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { loginUser } from "@/src/services/AuthService";
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

type TLoginFormInputs = { email: string; password: string };

/** Twitter/X-style sign-in: centered column, pill inputs and buttons. */
const Login = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useUser();

  useEffect(() => {
    if (user) router.push("/");
  }, [user, router]);

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<TLoginFormInputs>();

  const loginUserHandler: SubmitHandler<TLoginFormInputs> = async (formData) => {
    setLoading(true);
    try {
      const res = await loginUser(formData);
      if (res.success) {
        toast.success("Login successful!!");
        router.push("/");
        window.location.reload();
      } else {
        toast.error(`Login failed: ${res?.message}`);
        setLoading(false);
      }
    } catch {
      toast.error("Login failed, try again");
      setLoading(false);
    }
  };

  const inputClass =
    "[&_input]:text-base [&_[data-slot=input-wrapper]]:rounded-md [&_[data-slot=input-wrapper]]:border-default-300 [&_[data-slot=input-wrapper]]:bg-transparent";

  return (
    <form
      className="w-full max-w-[360px] mx-auto px-6 py-10 flex flex-col"
      onSubmit={handleSubmit(loginUserHandler)}
    >
      <Image
        alt="Savoria"
        className="w-14 h-14 rounded-2xl mx-auto"
        height={56}
        src={SAVORIA_LOGO} unoptimized
        width={56}
      />
      <h1 className="text-[31px] font-extrabold text-center mt-6 mb-8">
        Sign in to Savoria
      </h1>

      <div className="space-y-4">
        <div>
          <Input
            aria-label="Email"
            label="Email"
            type="email"
            variant="bordered"
            className={inputClass}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/,
                message: "Enter a valid email address",
              },
            })}
          />
          {errors.email && (
            <span className="text-red-500 text-sm">{errors.email.message}</span>
          )}
        </div>
        <div>
          <Input
            aria-label="Password"
            label="Password"
            variant="bordered"
            className={inputClass}
            endContent={
              <button
                aria-label="toggle password visibility"
                className="focus:outline-none"
                type="button"
                onClick={() => setIsVisible(!isVisible)}
              >
                {isVisible ? <IoEyeOff size={22} /> : <IoEyeSharp size={22} />}
              </button>
            }
            type={isVisible ? "text" : "password"}
            {...register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "Password must be at least 6 characters long" },
            })}
          />
          {errors.password && (
            <span className="text-red-500 text-sm">{errors.password.message}</span>
          )}
        </div>
      </div>

      <Button
        className="w-full mt-6 rounded-full bg-foreground text-background font-bold text-[15px] h-11"
        isLoading={loading}
        type="submit"
      >
        Log in
      </Button>

      <div className="flex items-center gap-3 my-4 text-default-500 text-sm">
        <span className="flex-1 border-t border-default-300" /> or{" "}
        <span className="flex-1 border-t border-default-300" />
      </div>

      <div className="flex gap-3">
        <Button
          className="flex-1 rounded-full border border-default-300 bg-transparent font-bold h-11"
          type="button"
          onClick={() => loginUserHandler({ email: "user@gmail.com", password: "123456" })}
        >
          Demo User
        </Button>
        <Button
          className="flex-1 rounded-full border border-default-300 bg-transparent font-bold h-11"
          type="button"
          onClick={() => loginUserHandler({ email: "supperadmin@gmail.com", password: "123456" })}
        >
          Demo Admin
        </Button>
      </div>

      <Link
        href="/forgot-password"
        className="mt-4 text-center rounded-full border border-default-300 py-2.5 font-bold text-[15px]"
      >
        Forgot password?
      </Link>

      <p className="mt-10 text-default-500 text-[15px]">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-sky-500 hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
};

export default Login;

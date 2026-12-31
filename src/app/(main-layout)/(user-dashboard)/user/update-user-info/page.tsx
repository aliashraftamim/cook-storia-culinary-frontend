"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaUserEdit } from "react-icons/fa";
import { IoMail } from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { authHeaders } from "@/src/services/authHeaders";
import { useUser } from "@/src/context/user.provider";
import { logoutUser } from "@/src/services/AuthService";

const UpdateUserInfoPage = () => {
  const { user, isUserLoading, setIsUserLoading } = useUser();
  const [needLogin, setNeedLogin] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: "",
      email: "",
      profilePicture: "",
    },
  });

  // The session restores asynchronously, so defaultValues captured on
  // first render are empty — reset the form once the user arrives.
  useEffect(() => {
    if (user) {
      reset({
        username: user.name || "",
        email: user.email || "",
        profilePicture: user.photo || "",
      });
    }
  }, [user, reset]);

  const onSubmit = async (formData: any) => {
    if (!user?.id || isSubmitting) return;
    setIsSubmitting(true);
    try {
      // Email is read-only here (the API does not change it), so it is
      // never sent as if it were editable.
      const { data }: any = await nexiosInstance.put(
        `/user/update-user-profile-info/${user.id}`,
        {
          username: formData.username?.trim(),
          profilePicture: formData.profilePicture?.trim(),
        },
        { headers: await authHeaders() }
      );

      if (data.success) {
        toast.success("Profile updated. Please log in again to refresh it.");
        await logoutUser();
        setIsUserLoading(true);
        setNeedLogin(true);
      } else {
        toast.error(data?.message || "Failed to update info");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to update info"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      {needLogin ? (
        <div className="text-center space-y-4">
          <p className="font-bold">Profile updated successfully.</p>
          <p className="text-sm text-default-500">
            Log in again so your new name and photo appear everywhere.
          </p>
          <Button as={Link} className="bg-sky-500 font-bold text-white" href="/login">
            Log in again
          </Button>
        </div>
      ) : (
        <form
          className="border border-default-200 shadow-xl rounded-2xl p-6 sm:p-10 w-full max-w-[500px] space-y-6 bg-content1"
          onSubmit={handleSubmit(onSubmit)}
        >
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center">
            Update your profile
          </h2>

          <Input
            isDisabled={isUserLoading && !user}
            label="User Name"
            placeholder="Drop your user name"
            startContent={
              <FaUserEdit className="text-2xl text-default-500 pointer-events-none flex-shrink-0" />
            }
            type="text"
            {...register("username", {
              required: "Username is required",
              minLength: { value: 2, message: "Username is too short" },
            })}
          />
          {errors.username && (
            <p className="text-sm text-danger">{errors.username.message as string}</p>
          )}

          <Input
            isReadOnly
            description="Email can't be changed here."
            label="Email"
            placeholder="you@example.com"
            startContent={
              <IoMail className="text-2xl text-default-500 pointer-events-none flex-shrink-0" />
            }
            type="email"
            {...register("email")}
          />

          <Input
            label="Profile photo URL"
            placeholder="example.com/photo.jpg"
            startContent={
              <div className="pointer-events-none flex items-center">
                <span className="text-default-400 text-small">https://</span>
              </div>
            }
            type="url"
            {...register("profilePicture")}
          />

          <Button
            className="w-full bg-sky-500 font-bold text-white"
            isDisabled={isSubmitting || !user}
            isLoading={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Saving..." : "Save"}
          </Button>
        </form>
      )}
    </div>
  );
};

export default UpdateUserInfoPage;

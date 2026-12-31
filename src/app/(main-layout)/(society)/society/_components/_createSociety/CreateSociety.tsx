/* eslint-disable no-undef */
"use client";
import { Input, Textarea } from "@nextui-org/input";
import { Select, SelectItem } from "@nextui-org/select";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  IoEarthOutline,
  IoImageOutline,
  IoLockClosedOutline,
} from "react-icons/io5";
import { toast } from "sonner";

import { useModal } from "@/src/components/UI/AnimetedModal";
import { useUser } from "@/src/context/user.provider";
import { ISociety } from "@/src/types/society";
import { ILogInUser } from "@/src/types/user";

/** Shared field styling: soft filled inputs with a sky focus ring. */
const fieldWrapperClass =
  "rounded-xl border-default-200 bg-default-50 shadow-none data-[hover=true]:border-default-300 data-[focus=true]:border-sky-500";
const fieldLabelClass = "text-sm font-semibold text-default-700";

const CreateSociety = ({ onCreated }: { onCreated?: () => void }) => {
  const router = useRouter();
  const [isInput, setIsInput] = useState(false);
  const [coverPhoto, setCoverPhoto] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { handleSubmit, control, reset } = useForm<ISociety>();
  const { user }: { user: ILogInUser | any } = useUser();
  const { setOpen } = useModal();

  const handleCoverPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      if (!file.type?.startsWith("image/")) {
        toast.error("Please choose an image file");

        return;
      }
      // Check if file size exceeds the limit
      const fileSizeMB = file.size / (1024 * 1024);

      if (fileSizeMB > 8) {
        toast.error("Image size exceeds 8MB. Please upload a smaller file.");

        return;
      }

      setCoverPhoto(file);

      const reader = new FileReader();

      reader.onload = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: ISociety) => {
    if (!user?.id) {
      toast.error("Log in to create a society");

      return;
    }
    if (!data.societyName?.trim()) {
      toast.error("Give your society a name");

      return;
    }
    if (!data.description?.trim()) {
      toast.error("Add a short description so people know what it is about");

      return;
    }
    if (!coverPhoto) {
      toast.error("Add a cover photo for your society");

      return;
    }
    const form = new FormData();

    const dataForCreateSociety = {
      ...data,
      societyName: data.societyName.trim(),
      description: data.description.trim(),
      privacyType: data.privacyType || "Public",
      admin: user?.id,
    };

    form.append("data", JSON.stringify(dataForCreateSociety));

    if (coverPhoto) form.append("image", coverPhoto);

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API}/society/create`,
        {
          method: "POST",
          body: form,
        }
      );

      const result = await response.json();

      if (response.ok && result?.success) {
        toast.success("Society created successfully!");
        setIsInput(false);
        setCoverPhoto(null);
        setPreviewImage(null);
        reset();
        setOpen(false);
        onCreated?.();
        router.refresh();
      } else {
        toast.error(result?.message || "Error creating Society!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error creating Society!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsInput(false);
    setOpen(false);
  };

  return (
    <div className="max-h-[85dvh] min-h-0 overflow-y-auto p-5 sm:p-6">
      <div className="pr-8">
        <h2 className="text-xl font-extrabold">Create society</h2>
        <p className="mt-1 text-sm text-default-500">
          Start a cooking club or foodie community and invite others to join.
        </p>
      </div>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {/* Cover photo */}
        <div>
          <span className={fieldLabelClass}>Cover photo</span>
          <label
            className="group relative mt-1.5 block h-32 cursor-pointer overflow-hidden rounded-2xl"
            htmlFor="coverPhotoUpload"
          >
            {previewImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt="Society cover preview"
                className="h-full w-full object-cover"
                src={previewImage}
              />
            ) : (
              <span className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-orange-400 via-rose-400 to-fuchsia-500 text-white">
                <IoImageOutline size={28} />
                <span className="text-sm font-semibold">
                  Add a cover photo
                </span>
                <span className="text-xs text-white/85">
                  Tap to upload · max 8MB
                </span>
              </span>
            )}
            {previewImage && (
              <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
                Change cover
              </span>
            )}
          </label>
          <input
            accept="image/*"
            className="hidden"
            id="coverPhotoUpload"
            type="file"
            onChange={handleCoverPhotoChange}
          />
        </div>

        {/* Society name + privacy */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_10rem]">
          <Controller
            control={control}
            name="societyName"
            rules={{ required: "Society name is required" }}
            render={({ field, fieldState }) => (
              <Input
                {...field}
                classNames={{
                  inputWrapper: fieldWrapperClass,
                  label: fieldLabelClass,
                }}
                errorMessage={fieldState.error?.message}
                isInvalid={!!fieldState.error}
                label="Society name"
                labelPlacement="outside"
                placeholder="e.g. Dhaka Biryani Lovers"
                type="text"
                variant="bordered"
              />
            )}
          />
          <Controller
            control={control}
            name="privacyType"
            render={({ field }) => (
              <Select
                {...field}
                classNames={{
                  trigger: fieldWrapperClass,
                  label: fieldLabelClass,
                }}
                label="Privacy"
                labelPlacement="outside"
                placeholder="Select privacy"
                variant="bordered"
              >
                <SelectItem
                  key="Public"
                  startContent={<IoEarthOutline className="text-sky-500" />}
                  value="Public"
                >
                  Public
                </SelectItem>
                <SelectItem
                  key="Private"
                  startContent={
                    <IoLockClosedOutline className="text-sky-500" />
                  }
                  value="Private"
                >
                  Private
                </SelectItem>
              </Select>
            )}
          />
        </div>

        {/* Description */}
        <Controller
          control={control}
          defaultValue=""
          name="description"
          rules={{ required: "Description is required" }}
          render={({ field, fieldState }) => (
            <Textarea
              {...field}
              classNames={{
                inputWrapper: fieldWrapperClass,
                label: fieldLabelClass,
              }}
              errorMessage={fieldState.error?.message}
              isInvalid={!!fieldState.error}
              label="Description"
              labelPlacement="outside"
              minRows={3}
              placeholder="What is this society about? Who should join?"
              variant="bordered"
            />
          )}
        />

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            className="rounded-full border border-default-300 px-5 py-2 text-sm font-semibold transition hover:bg-default-100 active:scale-[0.98]"
            type="button"
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/30 transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating…" : "Create society"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateSociety;

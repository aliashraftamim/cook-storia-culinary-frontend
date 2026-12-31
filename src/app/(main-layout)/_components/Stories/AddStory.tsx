/* eslint-disable no-undef */
import { Avatar } from "@nextui-org/avatar";
import { useState } from "react";
import { IoAdd } from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { authHeaders } from "@/src/services/authHeaders";

/** "Your story" circle — same size as story circles, tap to add. */
const AddStory = ({ setRefacing }: any) => {
  const [isUploading, setIsUploading] = useState(false);
  const { user } = useUser();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    if (!e.target.files?.length) return;
    if (!user) {
      toast.error("Please log in to add a story");
      input.value = "";
      return;
    }
    const file = e.target.files[0];
    if (file.size / (1024 * 1024) > 8) {
      toast.error("Image size exceeds 8MB. Please upload a smaller file.");
      return;
    }
    const formData = new FormData();
    formData.append("image", file);
    formData.append("data", JSON.stringify({ user: user?.id }));
    try {
      setIsUploading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API}/story/create`,
        {
          method: "POST",
          headers: await authHeaders(),
          body: formData,
        }
      );
      if (response.ok) {
        toast.success("Story added!");
        setRefacing((v: boolean) => !v);
      } else {
        toast.error("Failed to upload story.");
      }
    } catch {
      toast.error("An error occurred.");
    } finally {
      setIsUploading(false);
      input.value = "";
    }
  };

  return (
    <label className="relative block w-[62px] h-[62px] cursor-pointer shrink-0" aria-label="Add your story">
      <Avatar
        src={(user as any)?.photo}
        name={user?.name}
        className={`w-[62px] h-[62px] ${isUploading ? "opacity-50 animate-pulse" : ""}`}
      />
      <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-sky-500 border-2 border-background text-white flex items-center justify-center">
        <IoAdd size={14} />
      </span>
      <input
        type="file"
        accept="image/*"
        className="absolute inset-0 opacity-0 cursor-pointer"
        onChange={handleFileChange}
      />
    </label>
  );
};

export default AddStory;

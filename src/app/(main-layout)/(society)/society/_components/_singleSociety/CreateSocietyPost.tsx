/* eslint-disable no-undef */
"use client";

import { Avatar } from "@nextui-org/avatar";
import { useState } from "react";
import {
  IoBarChartOutline,
  IoClose,
  IoImageOutline,
  IoPaperPlane,
} from "react-icons/io5";
import ReactQuill from "react-quill";
import { toast } from "sonner";

import { toolbarOptions } from "@/src/constent/toolbarOptions.quil";
import { isEmptyHtml } from "@/src/lib/sanitizeHtml";
import { useUser } from "@/src/context/user.provider";

import "react-quill/dist/quill.snow.css";

export default function CreateSocietyPost({
  societyId,
  currentSocietyMember,
}: {
  societyId: string;
  currentSocietyMember: any;
}) {
  const { user }: any = useUser();
  const [postContent, setPostContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(["", ""]);

  const handleContentChange = (value: string) => {
    setPostContent(value);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file: any = e.target.files?.[0];

    if (file && !file.type?.startsWith("image/")) {
      toast.error("Please choose an image file");

      return;
    }
    if (file?.size / (1024 * 1024) > 8) {
      toast.error("Image size exceeds 8MB. Please upload a smaller file.");

      return;
    }
    if (file) {
      setImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setPreviewImage(null);
  };

  const handleSubmit = async () => {
    if (!user?.id) {
      toast.error("Log in to post in this society");

      return;
    }
    // Non-members are rejected by the backend ("Join this society to
    // post") and that message is toasted below; the admin falls back to
    // their user id in postData.
    const cleanPoll = pollOptions.map((o) => o.trim()).filter(Boolean);
    const hasPoll = showPoll && cleanPoll.length > 0;

    if (showPoll && cleanPoll.length < 2) {
      toast.error("Add at least 2 poll choices, or turn the poll off");

      return;
    }
    if (hasPoll && new Set(cleanPoll.map((o) => o.toLowerCase())).size !== cleanPoll.length) {
      toast.error("Poll choices must be different from each other");

      return;
    }
    if (isEmptyHtml(postContent) && !image && !hasPoll) {
      toast.error("Write something or upload an image first");

      return;
    }

    setIsLoading(true);
    const formData = new FormData();

    const postData = {
      societyId,
      // Member id when joined; the society admin may not have a member
      // record yet, so fall back to the user id (backend resolves it).
      userId: currentSocietyMember?._id ?? user?.id,
      content: postContent,
      ...(showPoll && cleanPoll.length >= 2 ? { pollOptions: cleanPoll } : {}),
    };

    formData.append("data", JSON.stringify(postData));

    if (image) {
      formData.append("image", image);
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API}/society-post/create`,
        {
          method: "POST",
          body: formData,
        }
      );

      const responseData = await response.json().catch(() => null);

      if (!response.ok || !responseData?.success) {
        throw new Error(responseData?.message || "Failed to submit post.");
      }

      toast.success("Post submitted successfully!");
      window.location.reload();
      // Reset inputs
      setPostContent("");
      setImage(null);
      setPreviewImage(null);
    } catch (error: any) {
      console.error("Submission failed:", error);
      toast.error(error?.message || "Post failed — please try again");
    } finally {
      setIsLoading(false);
    }
  };
  const modules = {
    toolbar: toolbarOptions,
  };

  const formats = [
    "bold",
    "italic",
    "underline",
    "strike",
    "header",
    "blockquote",
    "list",
    "bullet",
    "indent",
    "link",
  ];

  return (
    <section className="rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm">
      {/* Author row */}
      <div className="flex items-center gap-3">
        <Avatar
          className="h-10 w-10 shrink-0"
          name={user?.name}
          src={user?.photo}
        />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold leading-tight">
            {user?.name || "Create a post"}
          </p>
          <p className="text-xs text-default-500">
            Share something with the group…
          </p>
        </div>
      </div>

      {/* Editor: toolbar scrolls sideways instead of overflowing on mobile,
          and Quill's snow chrome is re-tinted with theme tokens for dark mode. */}
      <div className="mt-3 overflow-hidden rounded-xl border border-default-200 bg-background focus-within:border-sky-500 [&_.ql-container.ql-snow]:border-0 [&_.ql-editor.ql-blank::before]:not-italic [&_.ql-editor.ql-blank::before]:text-default-400 [&_.ql-editor]:min-h-[96px] [&_.ql-editor]:text-[15px] [&_.ql-editor]:leading-relaxed [&_.ql-snow_.ql-fill]:fill-default-500 [&_.ql-snow_.ql-picker-options]:border-default-200 [&_.ql-snow_.ql-picker-options]:bg-content1 [&_.ql-snow_.ql-picker]:text-default-500 [&_.ql-snow_.ql-stroke]:stroke-default-500 [&_.ql-toolbar.ql-snow]:border-0 [&_.ql-toolbar.ql-snow]:border-b [&_.ql-toolbar.ql-snow]:border-default-200 [&_.ql-toolbar]:flex [&_.ql-toolbar]:overflow-x-auto [&_.ql-toolbar]:whitespace-nowrap [&_.ql-toolbar]:[scrollbar-width:none] [&_.ql-toolbar::-webkit-scrollbar]:hidden [&_.ql-formats]:shrink-0">
        <ReactQuill
          formats={formats}
          modules={modules}
          placeholder="What's cooking?"
          theme="snow"
          value={postContent}
          onChange={handleContentChange}
        />
      </div>

      {showPoll && (
        <div className="mt-3 space-y-2">
          {pollOptions.map((opt, i) => (
            <input
              key={i}
              className="w-full rounded-xl border border-default-200 bg-default-50 px-4 py-2.5 text-[15px] outline-none transition placeholder:text-default-400 focus:border-sky-500 focus:bg-background"
              placeholder={`Choice ${i + 1}`}
              value={opt}
              onChange={(e) =>
                setPollOptions(
                  pollOptions.map((o, j) => (j === i ? e.target.value : o))
                )
              }
            />
          ))}
          {pollOptions.length < 4 && (
            <button
              className="text-sm font-semibold text-sky-500 transition hover:text-sky-600"
              type="button"
              onClick={() => setPollOptions([...pollOptions, ""])}
            >
              + Add choice
            </button>
          )}
        </div>
      )}

      {previewImage && (
        <div className="relative mt-3 overflow-hidden rounded-xl border border-default-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="Uploaded preview"
            className="max-h-72 w-full object-cover"
            src={previewImage}
          />
          <button
            aria-label="Remove image"
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-black/80 active:scale-95"
            type="button"
            onClick={removeImage}
          >
            <IoClose size={18} />
          </button>
        </div>
      )}

      {/* Action row */}
      <div className="mt-3 flex items-center gap-2">
        <button
          aria-pressed={showPoll}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
            showPoll
              ? "bg-sky-500 text-white"
              : "bg-default-100 text-default-700 hover:bg-default-200"
          }`}
          type="button"
          onClick={() => setShowPoll(!showPoll)}
        >
          <IoBarChartOutline size={17} />
          Poll
        </button>
        <label
          className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
            image
              ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
              : "bg-default-100 text-default-700 hover:bg-default-200"
          }`}
        >
          <IoImageOutline size={17} />
          Photo
          <input
            accept="image/*"
            className="hidden"
            type="file"
            onChange={handleImageChange}
          />
        </label>
        <button
          className="ml-auto flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="button"
          onClick={handleSubmit}
        >
          <IoPaperPlane size={15} />
          {isLoading ? "Posting..." : "Post"}
        </button>
      </div>
    </section>
  );
}

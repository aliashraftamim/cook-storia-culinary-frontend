"use client";

import { Avatar } from "@nextui-org/avatar";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoChevronBack, IoChevronForward, IoClose } from "react-icons/io5";

import StorySkeleton from "@/src/components/Shared/Loader/StorySkeleton";
import nexiosInstance from "@/src/config/nexios.instance";

import AddStory from "./AddStory";

const DURATION = 6000;

/** Instagram-style stories: small round circles, tap to open fullscreen. */
export function StoryCarousel() {
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refacing, setRefacing] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data }: any = await nexiosInstance.get("/story");
        if (alive && data?.success) {
          const valid = (Array.isArray(data.data) ? data.data : []).filter(
            (story: any) =>
              Array.isArray(story?.images) &&
              story.images.some((img: any) => typeof img === "string" && img)
          );
          setStories(
            valid.map((story: any) => ({
              ...story,
              images: story.images.filter(
                (img: any) => typeof img === "string" && img
              ),
            }))
          );
        }
      } catch {
      } finally {
        if (alive) setLoading(false);
      }
    })();
    const t = setTimeout(() => alive && setLoading(false), 4000);
    return () => { alive = false; clearTimeout(t); };
  }, [refacing]);

  const close = useCallback(() => {
    setOpenIndex(null);
    setImageIndex(0);
    setProgress(0);
  }, []);

  const next = useCallback(() => {
    if (openIndex === null) return;
    const images = stories[openIndex]?.images ?? [];
    if (imageIndex < images.length - 1) {
      setImageIndex(imageIndex + 1);
    } else if (openIndex < stories.length - 1) {
      setOpenIndex(openIndex + 1);
      setImageIndex(0);
    } else {
      close();
    }
    setProgress(0);
  }, [openIndex, imageIndex, stories, close]);

  const prev = useCallback(() => {
    if (openIndex === null) return;
    if (imageIndex > 0) setImageIndex(imageIndex - 1);
    else if (openIndex > 0) {
      setOpenIndex(openIndex - 1);
      setImageIndex(0);
    }
    setProgress(0);
  }, [openIndex, imageIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const start = Date.now();
    timerRef.current = setInterval(() => {
      const p = (Date.now() - start) / DURATION;
      if (p >= 1) next();
      else setProgress(p);
    }, 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(timerRef.current);
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex, imageIndex, next, prev, close]);

  if (loading) return <StorySkeleton />;

  const current = openIndex !== null ? stories[openIndex] : null;
  const currentImages: string[] = Array.isArray(current?.images)
    ? current.images
    : [];

  return (
    <>
      <div className="flex gap-4 px-4 py-3 border-b border-default-200 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex flex-col items-center gap-1 shrink-0">
          <AddStory setRefacing={setRefacing} />
          <span className="text-xs text-default-500">Your story</span>
        </div>
        {stories.map((story, i) => (
          <button
            key={story._id}
            onClick={() => { setOpenIndex(i); setImageIndex(0); setProgress(0); }}
            className="flex flex-col items-center gap-1 shrink-0 group"
          >
            <span className="rounded-full p-[2.5px] bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600 transition group-active:scale-95">
              <span className="block rounded-full p-[2px] bg-background">
                <Avatar
                  src={story.user?.profilePicture || story.images?.[0]}
                  name={story.user?.username}
                  className="w-14 h-14"
                />
              </span>
            </span>
            <span className="text-xs max-w-[68px] truncate">
              {story.user?.username?.split(" ")[0] || "Chef"}
            </span>
          </button>
        ))}
      </div>

      {current && currentImages.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center" role="dialog" aria-label="Story">
          <div className="relative w-full max-w-[420px] h-full sm:h-[92vh] sm:rounded-2xl overflow-hidden bg-neutral-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentImages[imageIndex]}
              alt={current.user?.username || "Story"}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent" />
            <div className="absolute top-3 inset-x-3 flex gap-1.5">
              {currentImages.map((_: string, i: number) => (
                <span key={i} className="flex-1 h-[3px] rounded-full bg-white/30 overflow-hidden">
                  <span
                    className="block h-full bg-white rounded-full"
                    style={{ width: i < imageIndex ? "100%" : i === imageIndex ? `${progress * 100}%` : "0%" }}
                  />
                </span>
              ))}
            </div>
            <div className="absolute top-6 left-3 flex items-center gap-2.5 text-white">
              <Avatar size="sm" src={current.user?.profilePicture} name={current.user?.username} />
              <span className="font-bold text-sm">{current.user?.username || "Savoria Chef"}</span>
            </div>
            <button onClick={close} aria-label="Close story" className="absolute top-5 right-3 text-white p-1">
              <IoClose size={26} />
            </button>
            <button onClick={prev} aria-label="Previous story" className="absolute left-0 top-0 h-full w-1/3 flex items-center pl-1 text-white/0 hover:text-white/80 transition">
              <IoChevronBack size={30} />
            </button>
            <button onClick={next} aria-label="Next story" className="absolute right-0 top-0 h-full w-1/3 flex items-center justify-end pr-1 text-white/0 hover:text-white/80 transition">
              <IoChevronForward size={30} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { IoChatbubblesOutline } from "react-icons/io5";

import SocietyPostCard from "@/src/components/newsfeed/SocietyPostCard";
import { authHeaders } from "@/src/services/authHeaders";

function PostSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 shrink-0 rounded-full bg-default-200" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-1/3 rounded bg-default-200" />
          <div className="h-3 w-1/4 rounded bg-default-200" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3.5 w-full rounded bg-default-200" />
        <div className="h-3.5 w-5/6 rounded bg-default-200" />
        <div className="h-3.5 w-2/3 rounded bg-default-200" />
      </div>
      <div className="mt-4 flex gap-2 border-t border-default-100 pt-3">
        <div className="h-8 w-28 rounded-full bg-default-200" />
        <div className="h-8 w-24 rounded-full bg-default-200" />
        <div className="ml-auto h-8 w-20 rounded-full bg-default-200" />
      </div>
    </div>
  );
}

export default function SocietyPost({ societyId }: { societyId: string }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const fetchSocietyPosts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Auth header lets members read private-society posts.
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API}/society-post/${societyId}`,
          { headers: await authHeaders() }
        );
        const result = await res.json().catch(() => null);

        if (!alive) return;
        if (!res.ok || !result?.success) {
          throw new Error(result?.message || "Failed to load posts.");
        }
        setPosts(result?.data ?? []);
      } catch (err: any) {
        if (!alive) return;
        console.error(err);
        setError(err?.message || "Failed to load posts.");
      } finally {
        if (alive) setIsLoading(false);
      }
    };

    fetchSocietyPosts();

    return () => {
      alive = false;
    };
  }, [societyId, retryCount]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-default-200 bg-content1 p-6 text-center shadow-sm">
        <p className="font-bold">Couldn&apos;t load posts</p>
        <p className="mt-1 text-sm text-default-500">{error}</p>
        <button
          className="mt-4 rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white transition hover:bg-sky-600 active:scale-95"
          type="button"
          onClick={() => setRetryCount((c) => c + 1)}
        >
          Try again
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-default-200 bg-content1 px-6 py-12 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-default-100 text-default-500">
          <IoChatbubblesOutline size={26} />
        </span>
        <p className="mt-4 font-extrabold">No posts yet</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-default-500">
          Be the first to share something with the group.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <SocietyPostCard key={post._id} post={post} />
      ))}
    </div>
  );
}

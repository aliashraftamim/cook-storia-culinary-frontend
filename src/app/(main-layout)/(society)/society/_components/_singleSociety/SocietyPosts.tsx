"use client";

import { Avatar } from "@nextui-org/avatar";
import moment from "moment";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoChatbubblesOutline, IoSparkles } from "react-icons/io5";

import { getSocietyPost } from "@/src/services/SocietyPostService";

import SocietyComment from "../_societyComments/SocietyComment";
import SocietyUpvoteDownvote from "../_societyComments/SocietyUpvoteDownvote";
import PollBlock, { SharePostButton } from "./PollBlock";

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

  useEffect(() => {
    const fetchSocietyPosts = async () => {
      try {
        const result = await getSocietyPost(societyId);

        if (result.success) {
          setPosts(result?.data);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load posts.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSocietyPosts();
  }, [societyId]);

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
      {posts.map((post) => {
        const author = post?.userId?.userId;

        return (
          <article
            key={post._id}
            className="rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm"
          >
            {/* Author */}
            <header className="flex items-center gap-3">
              <Link className="shrink-0" href={`/user/${author?._id}`}>
                <Avatar
                  className="h-10 w-10"
                  name={author?.username}
                  src={author?.profilePicture}
                />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Link
                    className="truncate text-[15px] font-bold capitalize leading-tight hover:underline"
                    href={`/user/${author?._id}`}
                  >
                    {author?.username}
                  </Link>
                  {author?.isPremium && (
                    <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      <IoSparkles size={10} />
                      Pro
                    </span>
                  )}
                </div>
                {post?.createdAt && (
                  <p className="text-xs text-default-500">
                    {moment(post.createdAt).fromNow()}
                  </p>
                )}
              </div>
            </header>

            {/* Body (Quill HTML). No typography plugin in this project, so
                the prose-sm look is spelled out with child selectors. */}
            {post.content && (
              <div
                dangerouslySetInnerHTML={{ __html: post.content }}
                className="mt-3 max-w-none break-words text-[15px] leading-relaxed [&_a]:font-semibold [&_a]:text-sky-500 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-default-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-default-600 [&_h1]:my-2 [&_h1]:text-xl [&_h1]:font-extrabold [&_h2]:my-2 [&_h2]:text-lg [&_h2]:font-bold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
              />
            )}

            {post.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt="Post image"
                className="mt-3 max-h-[420px] w-full rounded-xl border border-default-100 object-cover"
                loading="lazy"
                src={post.imageUrl}
              />
            )}

            <PollBlock post={post} />

            {/* Actions: appreciate / dislike / share (comment count lives
                in the comments header below — posts carry no count field) */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-default-100 pt-3">
              <SocietyUpvoteDownvote post={post} />
              <SharePostButton post={post} />
            </div>

            <SocietyComment post={post} />
          </article>
        );
      })}
    </div>
  );
}

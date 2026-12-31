"use client";

import { Avatar } from "@nextui-org/avatar";
import moment from "moment";
import Link from "next/link";
import { IoPeopleOutline, IoSparkles } from "react-icons/io5";

import SocietyComment from "@/src/app/(main-layout)/(society)/society/_components/_societyComments/SocietyComment";
import SocietyUpvoteDownvote from "@/src/app/(main-layout)/(society)/society/_components/_societyComments/SocietyUpvoteDownvote";
import PollBlock, {
  SharePostButton,
} from "@/src/app/(main-layout)/(society)/society/_components/_singleSociety/PollBlock";
import { normalizeId } from "@/src/lib/ids";
import { sanitizeHtml } from "@/src/lib/sanitizeHtml";

/**
 * One society post card — shared by the society page and the mixed
 * newsfeed. In the feed, `showSociety` adds a society chip linking to
 * the society the post came from.
 */
export default function SocietyPostCard({
  post,
  showSociety = false,
}: {
  post: any;
  showSociety?: boolean;
}) {
  const author = post?.userId?.userId ?? post?.userId;
  // societyId arrives populated (object) in the feed and bare on the
  // society page — normalize once and hand children a clean post so
  // comment/vote lookups never see "[object Object]".
  const societyId = normalizeId(post?.societyId);
  const society =
    post?.societyId && typeof post.societyId === "object"
      ? post.societyId
      : null;
  const normalizedPost = { ...post, societyId };

  return (
    <article className="rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm">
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
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-default-500">
            {post?.createdAt && <span>{moment(post.createdAt).fromNow()}</span>}
            {showSociety && society && (
              <>
                <span aria-hidden>·</span>
                <Link
                  className="inline-flex max-w-[180px] items-center gap-1 truncate font-semibold text-sky-600 hover:underline dark:text-sky-400"
                  href={`/society/${societyId}`}
                >
                  <IoPeopleOutline className="shrink-0" size={13} />
                  <span className="truncate">{society.societyName}</span>
                </Link>
              </>
            )}
          </p>
        </div>
      </header>

      {/* Body (Quill HTML) */}
      {post.content && (
        <div
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
          className="mt-3 max-w-none break-words text-[15px] leading-relaxed [&_a]:font-semibold [&_a]:text-sky-500 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-default-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-default-600 [&_h1]:my-2 [&_h1]:text-xl [&_h1]:font-extrabold [&_h2]:my-2 [&_h2]:text-lg [&_h2]:font-bold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_pre]:overflow-x-auto [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
        />
      )}

      {post.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt="Post image"
          className="mt-3 aspect-[4/3] w-full rounded-xl border border-default-100 object-cover sm:aspect-video"
          loading="lazy"
          src={post.imageUrl}
        />
      )}

      <PollBlock post={normalizedPost} />

      {/* Actions: appreciate / dislike / share */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-default-100 pt-3">
        <SocietyUpvoteDownvote post={normalizedPost} />
        <SharePostButton post={normalizedPost} />
      </div>

      <SocietyComment post={normalizedPost} />
    </article>
  );
}

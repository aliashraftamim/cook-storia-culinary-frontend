"use client";

import { Avatar } from "@nextui-org/avatar";
import moment from "moment";
import Link from "next/link";
import { useState } from "react";
import { IoEllipsisHorizontal, IoSparkles } from "react-icons/io5";
import { toast } from "sonner";

import { useOpinion } from "@/src/hooks/useOpinion";

import PostCommentsSection from "./PostCommentsSection";
import RecipeRatings from "./RecipeRatings";

/** Reddit-style post: header, title, media, action bar, comments. */
const PostCard = ({ recipe, myVote = 0, reposted = false }: any) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const copyLink = async () => {
    setMenuOpen(false);
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/recipe-feed/${recipe?._id}`
      );
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy link");
    }
  };
  const opinion = useOpinion(recipe?._id, {
    lazy: true,
    initial: {
      upVotes: recipe?.upVote ?? 0,
      downVotes: recipe?.downVote ?? 0,
      averageRating: recipe?.averageRating ?? 0,
      ratingsCount: recipe?.ratingsCount ?? 0,
      commentsCount: recipe?.commentsCount ?? 0,
      repostsCount: recipe?.repostsCount ?? 0,
      reposted,
      myVote,
    },
  });

  return (
    <article className="w-full border-b border-default-200 lg:border lg:rounded-2xl px-4 py-3 bg-background">
      <header className="flex items-center gap-2 text-sm">
        <Avatar size="sm" src={recipe?.user?.profilePicture} name={recipe?.user?.username} />
        <span className="font-bold">r/{(recipe?.cuisine || "food").replace(/\s+/g, "")}</span>
        <span className="text-default-500 truncate">
          · {moment(recipe?.createdAt).fromNow()}
        </span>
        {recipe?.isPremium && (
          <span className="flex items-center gap-0.5 text-yellow-500 font-bold text-xs">
            <IoSparkles /> Premium
          </span>
        )}
        <span className="relative ml-auto">
          <button
            className="p-1 text-default-500"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="More options"
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <IoEllipsisHorizontal size={18} />
          </button>
          {menuOpen && (
            <span
              className="absolute right-0 top-full z-30 mt-1 block w-44 overflow-hidden rounded-xl border border-default-200 bg-content1 py-1 shadow-lg"
              role="menu"
            >
              <Link
                className="block px-4 py-2 text-sm font-medium hover:bg-default-100"
                href={`/recipe-feed/${recipe?._id}`}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                View recipe
              </Link>
              <button
                className="block w-full px-4 py-2 text-left text-sm font-medium hover:bg-default-100"
                role="menuitem"
                type="button"
                onClick={copyLink}
              >
                Copy link
              </button>
            </span>
          )}
        </span>
      </header>

      <p className="text-xs text-default-500 mt-1 ml-10">
        {recipe?.user?._id ? (
          <Link className="hover:underline" href={`/user/${recipe.user._id}`}>
            u/{recipe?.user?.username}
          </Link>
        ) : (
          <>u/{recipe?.user?.username}</>
        )}
        {recipe?.user?.isPremium ? " · Pro chef" : ""}
      </p>

      <Link href={`/recipe-feed/${recipe?._id}`} className="block mt-1">
        <h3 className="text-[17px] font-bold leading-snug flex items-center gap-2">
          {recipe?.title}
          <RecipeRatings averageRating={opinion.summary.averageRating} />
        </h3>
        {recipe?.shortDescription && (
          <p className="text-sm text-default-600 mt-0.5 line-clamp-2">
            {recipe.shortDescription}
          </p>
        )}
      </Link>

      {recipe?.imageUrl && !imgError ? (
        <Link href={`/recipe-feed/${recipe?._id}`} className="block mt-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={recipe?.title}
            className="w-full aspect-video object-cover rounded-2xl border border-default-200"
            loading="lazy"
            src={recipe.imageUrl}
            onError={() => setImgError(true)}
          />
        </Link>
      ) : (
        <Link
          aria-hidden
          className="mt-2.5 flex aspect-video w-full items-center justify-center rounded-2xl border border-default-200 bg-gradient-to-br from-orange-400 via-rose-400 to-fuchsia-500 text-5xl"
          href={`/recipe-feed/${recipe?._id}`}
          tabIndex={-1}
        >
          🍲
        </Link>
      )}

      <div className="flex flex-wrap gap-1.5 mt-2.5 text-xs text-default-500">
        <span className="rounded-full bg-default-100 px-2.5 py-1">Prep {recipe?.preparationTime}m</span>
        <span className="rounded-full bg-default-100 px-2.5 py-1">Cook {recipe?.cookingTime}m</span>
        <span className="rounded-full bg-default-100 px-2.5 py-1">Serves {recipe?.servings}</span>
        {recipe?.nutritionFacts?.calories && (
          <span className="rounded-full bg-default-100 px-2.5 py-1">
            {recipe.nutritionFacts.calories} kcal
          </span>
        )}
      </div>

      <PostCommentsSection
        opinion={opinion}
        isPremium={recipe?.isPremium}
        isProUser={recipe?.user?.isPremium}
        postId={recipe?._id}
        recipe={recipe}
        userId={recipe?.user?._id}
      />
    </article>
  );
};

export default PostCard;

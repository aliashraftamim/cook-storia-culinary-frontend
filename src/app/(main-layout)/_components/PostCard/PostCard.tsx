"use client";

import { Avatar } from "@nextui-org/avatar";
import moment from "moment";
import Link from "next/link";
import { IoEllipsisHorizontal, IoSparkles } from "react-icons/io5";

import { useOpinion } from "@/src/hooks/useOpinion";

import PostCommentsSection from "./PostCommentsSection";
import RecipeRatings from "./RecipeRatings";

/** Reddit-style post: header, title, media, action bar, comments. */
const PostCard = ({ recipe, myVote = 0, reposted = false }: any) => {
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
        <button className="ml-auto p-1 text-default-500" aria-label="More options">
          <IoEllipsisHorizontal size={18} />
        </button>
      </header>

      <p className="text-xs text-default-500 mt-1 ml-10">
        u/{recipe?.user?.username}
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

      {recipe?.imageUrl && (
        <Link href={`/recipe-feed/${recipe?._id}`} className="block mt-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={recipe?.title}
            className="w-full aspect-video object-cover rounded-2xl border border-default-200"
            loading="lazy"
            src={recipe.imageUrl}
          />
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

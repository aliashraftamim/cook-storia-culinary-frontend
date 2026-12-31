import { Chip } from "@nextui-org/chip";
import { User } from "@nextui-org/user";
import Link from "next/link";
import { useState } from "react";

import { useOpinion } from "@/src/hooks/useOpinion";
import { sanitizeHtml } from "@/src/lib/sanitizeHtml";

import PostCommentsSection from "./PostCommentsSection";

const PostCardProfile = ({ recipe, myVote = 0 }: any) => {
  const [imgError, setImgError] = useState(false);
  const nutrition = recipe?.nutritionFacts ?? {};
  const opinion = useOpinion(recipe?._id, {
    lazy: true,
    initial: {
      upVotes: recipe?.upVote ?? 0,
      downVotes: recipe?.downVote ?? 0,
      averageRating: recipe?.averageRating ?? 0,
      ratingsCount: recipe?.ratingsCount ?? 0,
      commentsCount: recipe?.commentsCount ?? 0,
      myVote,
    },
  });
  return (
    <>
      <div className="min-h-[400px] min:w-[300px] mx-auto border border-default-300 p-5 rounded-md md:w-full w-full">
        <User
          avatarProps={{
            src: recipe?.user?.profilePicture,
          }}
          className="mb-3"
          description={
            recipe?.cuisine ? `#${recipe.cuisine}` : "Savoria chef"
          }
          name={
            <h4 className="flex gap-1">
              {recipe?.user?.username}
              <span>
                {recipe?.user?.isPremium ? (
                  <p className="text-warning-500">(Pro)</p>
                ) : (
                  ""
                )}
              </span>
            </h4>
          }
        />
        <div className="flex flex-col gap-4">
          <div className="space-y-3">
            <div>
              <Link href={`/recipe-feed/${recipe?._id}`}>
                <h3 className="text-xl hover:underline">{recipe?.title}</h3>
              </Link>
              <p className="text-default-500 text-sm">
                #cuisine - {recipe?.cuisine}
              </p>
              <p className="text-[12px]">{recipe?.shortDescription}</p>
            </div>
            <div className="space-x-2">
              <Chip color="warning" size="sm" variant="bordered">
                <p>Preparation {recipe?.preparationTime}m</p>
              </Chip>
              <Chip color="warning" size="sm" variant="bordered">
                <p>Cooking {recipe?.cookingTime}m</p>
              </Chip>
              <Chip color="warning" size="sm" variant="bordered">
                <p>Servings {recipe?.servings}</p>
              </Chip>
            </div>
            <div className="text-[12px]">
              <p className="text-[13px]">#Nutrition Facts:</p>
              <div className="flex">
                <p className="text-[12px] flex justify-start items-center">
                  <span>calories-</span> {nutrition.calories ?? "—"}
                </p>
                <p className="ml-2 text-[12px] flex justify-start items-center">
                  <span>carbohydrates-</span>{" "}
                  {nutrition.carbohydrates ?? "—"}
                </p>
                <p className="ml-2 text-[12px] flex justify-start items-center">
                  <span>fat-</span> {nutrition.fat ?? "—"}
                </p>
                <p className="ml-2 text-[12px] flex justify-start items-center">
                  <span>protein-</span> {nutrition.protein ?? "—"}
                </p>
              </div>
            </div>
            <div>
              <p className="text-[13px]">Your edited instructions:</p>
              <div
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(recipe?.htmlInstructions),
                }}
                className="html-instructions"
              />
            </div>
            <div className="flex items-center w-full justify-between mt-10 gap-5" />
          </div>
          <div className="mt-5 space-y-3">
            {recipe?.imageUrl && !imgError ? (
              <Link href={`/recipe-feed/${recipe?._id}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={recipe?.title || "Recipe image"}
                  className="h-[250px] w-full rounded-xl object-cover"
                  loading="lazy"
                  src={recipe.imageUrl}
                  onError={() => setImgError(true)}
                />
              </Link>
            ) : (
              <div
                aria-hidden
                className="flex h-[250px] w-full items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 via-rose-400 to-fuchsia-500 text-5xl"
              >
                🍲
              </div>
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
        </div>
      </div>
    </>
  );
};

export default PostCardProfile;

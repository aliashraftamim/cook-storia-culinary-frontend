"use client";
/* eslint-disable @next/next/no-async-client-component */

import { Button } from "@nextui-org/button";
import { useEffect, useState } from "react";

import CardSkeleton from "@/src/components/Shared/Loader/CardSkeleton";
import { useUser } from "@/src/context/user.provider";
import nexiosInstance from "@/src/config/nexios.instance";
import { fetchMyVotes } from "@/src/services/opinion.client";

import Composer from "../../_components/Composer";
import PostCard from "../../_components/PostCard/PostCard";

const RecipePosts = () => {
  const [page, setPage] = useState(1);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const { user } = useUser();
  const limit = 4;

  const [myVotes, setMyVotes] = useState<any>({ votes: {}, reposts: {} });

  const fetchRecipes = async () => {
    setIsLoading(true);

    try {
      // Direct browser -> API (edge-cached), no server-action hop.
      const { data: recipeData }: any = await nexiosInstance.get(
        `/recipe?isDeleted=false&status=publish&limit=${limit}&page=${page}`
      );

      if (recipeData?.success) {
        setRecipes((prevRecipes) => {
          const all = [...prevRecipes, ...recipeData.data];
          if (user?.id) {
            fetchMyVotes(all.map((r: any) => r._id))
              .then(setMyVotes)
              .catch(() => {});
          }
          return all;
        });
        setIsLoading(false);
        // Check if more data exists
        if (recipeData.data.length < limit) {
          setHasMore(false);
        }
      } else {
        setHasMore(false); // No more data
      }
    } catch (error) {
      console.error("Error fetching recipes", error);
      setHasMore(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [page]);

  // The user session may restore after the feed loads; fetch my votes then.
  useEffect(() => {
    if (user?.id && recipes.length > 0) {
      fetchMyVotes(recipes.map((r: any) => r._id))
        .then(setMyVotes)
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, recipes.length]);

  const handleSeeMore = () => {
    setPage((prevPage) => prevPage + 1);
  };

  if (!recipes) {
    <div className="text-center mt-3">
      <CardSkeleton count={2} />
    </div>;
  }

  return (
    <div className="flex flex-col justify-center ">
      <Composer />
      {isLoading && page === 1 ? (
        <div>
          <CardSkeleton count={2} />
        </div>
      ) : (
        <div className="flex flex-col w-full lg:gap-4">
          {recipes?.map((recipe: any) => (
            <div key={recipe?._id}>
              <PostCard myVote={myVotes.votes?.[recipe?._id] ?? 0} reposted={!!myVotes.reposts?.[recipe?._id]} recipe={recipe} />
            </div>
          ))}
        </div>
      )}

      {/* "See More" Button */}
      {hasMore && !isLoading && recipes.length > 0 && (
        <Button className="mx-auto mt-5 px-4 py-2" onClick={handleSeeMore}>
          See More
        </Button>
      )}
      {/* Loading Indicator */}
      {isLoading && page > 1 && (
        <div className="text-center mt-3">
          <CardSkeleton count={2} />
        </div>
      )}
    </div>
  );
};

export default RecipePosts;

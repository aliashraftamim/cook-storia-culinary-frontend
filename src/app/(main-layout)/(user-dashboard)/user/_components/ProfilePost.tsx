"use client";

import { Button } from "@nextui-org/button";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import CardSkeleton from "@/src/components/Shared/Loader/CardSkeleton";
import nexiosInstance from "@/src/config/nexios.instance";
import { useUser } from "@/src/context/user.provider";

import PostCardProfile from "../../../_components/PostCard/PostCardProfile";

type userId =
  | {
      id: string;
    }
  | any;

const ProfilePosts = ({ userId }: userId) => {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isUserLoading } = useUser();
  const profileId: string | undefined = userId?.id || user?.id;
  const isOwnProfile = Boolean(user?.id && profileId === user.id);

  const fetchRecipes = useCallback(async () => {
    if (!profileId) {
      // Session still restoring: keep the skeleton, don't fetch
      // `user=undefined`. Once loading settles with no user, stop.
      if (!isUserLoading) setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data }: any = await nexiosInstance.get(
        `/recipe?isDeleted=false&status=publish&user=${profileId}`
      );

      if (data?.success && Array.isArray(data.data)) {
        setRecipes(data.data);
      } else {
        setRecipes([]);
        setError("Couldn't load these posts. Please try again.");
      }
    } catch {
      setRecipes([]);
      setError("Couldn't load these posts. Please try again.");
      toast.error("Couldn't load posts");
    } finally {
      setLoading(false);
    }
  }, [profileId, isUserLoading]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  return (
    <div className="pt-5 w-full px-4 lg:px-0">
      <h2 className="mb-3 text-lg font-extrabold">
        {isOwnProfile ? "My posts" : "Posts"}
      </h2>
      {loading ? (
        <CardSkeleton count={4} />
      ) : error ? (
        <div className="rounded-2xl border border-default-200 bg-content1 p-6 text-center">
          <p className="font-bold">Something went wrong</p>
          <p className="mt-1 text-sm text-default-500">{error}</p>
          <Button
            className="mt-4 rounded-full bg-sky-500 font-bold text-white"
            onClick={fetchRecipes}
          >
            Try again
          </Button>
        </div>
      ) : recipes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {recipes.map((post: any, i) => (
            <PostCardProfile key={post?._id || i} recipe={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-default-200 bg-content1 px-6 py-10 text-center">
          <p className="font-extrabold">No posts yet</p>
          <p className="mt-1 text-sm text-default-500">
            {isOwnProfile
              ? "Share your first recipe and it will show up here."
              : "This chef hasn't published any recipes yet."}
          </p>
        </div>
      )}
    </div>
  );
};

export default ProfilePosts;

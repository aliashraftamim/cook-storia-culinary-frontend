"use client";

import { Avatar } from "@nextui-org/avatar";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IoCalendarOutline, IoCheckmarkCircle, IoSettingsOutline } from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { useUser } from "@/src/context/user.provider";
import {
  emitFollowChanged,
  FOLLOW_CHANGED_EVENT,
  FollowChangedDetail,
  followUser,
  getFollowers,
  unfollowUser,
} from "@/src/services/socialFollow";
import { IUser } from "@/src/types/user";

import FollowersModal from "./Followers";
import FollowingModal from "./Follows";

type userId =
  | {
      id: string;
    }
  | any;

const ProfileHeader = ({ userId }: userId) => {
  const { user: currentUser, isUserLoading } = useUser();
  const profileId: string | undefined = userId?.id || currentUser?.id;
  const isOwnProfile = Boolean(
    currentUser?.id && profileId === currentUser.id
  );
  const isOtherProfile = Boolean(userId?.id) && !isOwnProfile;

  const [totalRecipes, setTotalRecipes] = useState<number>(0);
  const [followingCount, setFollowingCount] = useState<number>(0);
  const [followersCount, setFollowersCount] = useState<number>(0);
  const [singleUser, setSingleUser] = useState<IUser | any>(null);
  const [isFollowersOpen, setIsFollowersOpen] = useState(false);
  const [isFollowingOpen, setIsFollowingOpen] = useState(false);
  const [profileState, setProfileState] = useState<
    "loading" | "ready" | "not-found"
  >(userId?.id ? "loading" : "ready");
  const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
  const [followPending, setFollowPending] = useState(false);
  const followPendingRef = useRef(false);

  useEffect(() => {
    if (!profileId) return;

    let cancelled = false;

    const fetchUserData = async () => {
      // Fetch single user data (other chefs' profiles)
      if (userId?.id) {
        try {
          const { data: singleUserData }: any = await nexiosInstance.get(
            `/auth/user/${userId.id}`
          );

          if (cancelled) return;
          if (singleUserData?.success && singleUserData?.data) {
            setSingleUser(singleUserData.data);
            setProfileState("ready");
          } else {
            setProfileState("not-found");
            return;
          }
        } catch {
          if (!cancelled) setProfileState("not-found");
          return;
        }
      }

      // Fetching user recipes
      try {
        const { data: recipeData }: any = await nexiosInstance.get(
          `/recipe?user=${profileId}`
        );

        if (!cancelled && recipeData?.success) {
          setTotalRecipes(recipeData?.data?.length || 0);
        }
      } catch {
        // Keep the previous count.
      }

      // Live followers/following counts from the API
      try {
        const counts = await getFollowers(profileId);

        if (!cancelled) {
          setFollowersCount(
            counts.followersCount ?? counts.followers?.length ?? 0
          );
          setFollowingCount(counts.followingCount ?? 0);
          if (!followPendingRef.current) {
            setIsFollowing(
              Boolean(
                currentUser?.id &&
                  counts.followers?.some((f) => f._id === currentUser.id)
              )
            );
          }
        }
      } catch {
        if (!cancelled) {
          setIsFollowing((prev) => prev ?? false);
          toast.error("Could not load follower counts");
        }
      }
    };

    fetchUserData();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, currentUser?.id]);

  // Keep counts live when a follow/unfollow happens anywhere on the page
  // (list modals, suggestions, side menu). Cards emit optimistically and
  // emit the inverse on rollback, so counts stay correct either way.
  useEffect(() => {
    const onFollowChanged = (event: Event) => {
      const { targetId, isFollowing: next } = (
        event as CustomEvent<FollowChangedDetail>
      ).detail;
      const delta = next ? 1 : -1;

      if (isOwnProfile) {
        setFollowingCount((count) => Math.max(0, count + delta));
      }
      if (targetId === profileId) {
        setFollowersCount((count) => Math.max(0, count + delta));
        if (!followPendingRef.current) setIsFollowing(next);
      }
    };

    window.addEventListener(FOLLOW_CHANGED_EVENT, onFollowChanged);

    return () =>
      window.removeEventListener(FOLLOW_CHANGED_EVENT, onFollowChanged);
  }, [isOwnProfile, profileId]);

  const toggleFollow = async () => {
    if (!profileId || followPending || isFollowing === null) return;
    if (!currentUser?.id) {
      toast.error("Please log in to follow chefs");
      return;
    }

    const next = !isFollowing;
    followPendingRef.current = true;
    setFollowPending(true);
    setIsFollowing(next);
    // The FOLLOW_CHANGED listener above applies the optimistic count.
    emitFollowChanged({ targetId: profileId, isFollowing: next });

    try {
      const result = next
        ? await followUser(profileId)
        : await unfollowUser(profileId);
      const confirmed = result.isFollowing ?? next;

      setIsFollowing(confirmed);
      if (typeof result.followersCount === "number") {
        setFollowersCount(result.followersCount);
      }
      toast.success(
        confirmed
          ? `Following ${singleUser?.username || "this chef"}`
          : `Unfollowed ${singleUser?.username || "this chef"}`
      );
    } catch (error: any) {
      setIsFollowing(!next);
      emitFollowChanged({ targetId: profileId, isFollowing: !next });
      toast.error(
        error?.message ||
          (next ? "Failed to follow user" : "Failed to unfollow user")
      );
    } finally {
      followPendingRef.current = false;
      setFollowPending(false);
    }
  };

  if (profileState === "not-found") {
    return (
      <div className="border-b border-default-200 px-4 py-16 text-center">
        <p className="text-xl font-extrabold">This account doesn&apos;t exist</p>
        <p className="mt-2 text-sm text-default-500">
          The chef you&apos;re looking for may have been removed.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white hover:bg-sky-600 transition"
        >
          Back to home
        </Link>
      </div>
    );
  }

  if ((userId?.id && profileState === "loading") || (!userId?.id && isUserLoading && !currentUser)) {
    return (
      <div className="border-b border-default-200" aria-busy="true">
        <div className="h-36 sm:h-48 bg-default-100 animate-pulse" />
        <div className="px-4 pb-6">
          <div className="-mt-12 sm:-mt-16 h-24 w-24 sm:h-32 sm:w-32 rounded-full bg-default-200 animate-pulse ring-4 ring-background" />
          <div className="mt-4 h-5 w-40 rounded bg-default-200 animate-pulse" />
          <div className="mt-2 h-4 w-24 rounded bg-default-100 animate-pulse" />
        </div>
      </div>
    );
  }

  // Never borrow the viewer's identity for someone else's profile.
  const displayName =
    singleUser?.username ||
    (isOwnProfile ? currentUser?.name : undefined) ||
    "Savoria Chef";
  const handle = "@" + displayName.replace(/\s+/g, "").toLowerCase();
  const avatarSrc =
    singleUser?.profilePicture ||
    (isOwnProfile ? currentUser?.photo : undefined) ||
    "";
  const isPremium = Boolean(
    singleUser?.isPremium ?? (isOwnProfile ? currentUser?.isPremium : false)
  );

  return (
    <div className="border-b border-default-200">
      {/* Cover */}
      <div
        className="h-36 sm:h-48 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(249,115,22,.85), rgba(22,163,74,.75)), url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200')",
          backgroundBlendMode: "multiply",
        }}
      />
      <div className="px-4">
        <div className="flex items-end justify-between -mt-12 sm:-mt-16">
          <Avatar
            isBordered
            className="w-24 h-24 sm:w-32 sm:h-32 ring-4 ring-background"
            src={avatarSrc}
            name={displayName}
          />
          <div className="mb-2 flex items-center gap-2">
            {isOwnProfile ? (
              <>
                <Link
                  href="/user/settings"
                  aria-label="Settings"
                  className="w-9 h-9 rounded-full border border-default-300 flex items-center justify-center hover:bg-default-100 transition"
                >
                  <IoSettingsOutline size={19} />
                </Link>
                <Link
                  href="/user/update-user-info"
                  className="rounded-full border border-default-300 px-4 py-1.5 font-bold text-sm hover:bg-default-100 transition"
                >
                  Edit profile
                </Link>
              </>
            ) : isOtherProfile ? (
              <>
                <Link
                  href="/discus"
                  className="rounded-full border border-default-300 px-4 py-1.5 font-bold text-sm hover:bg-default-100 transition"
                >
                  Message
                </Link>
                <button
                  type="button"
                  disabled={isFollowing === null || followPending}
                  onClick={toggleFollow}
                  className={`rounded-full px-5 py-1.5 font-bold text-sm transition disabled:opacity-50 ${
                    isFollowing
                      ? "border border-default-300 hover:bg-default-100"
                      : "bg-sky-500 text-white hover:bg-sky-600"
                  }`}
                >
                  {isFollowing === null
                    ? "Follow"
                    : isFollowing
                      ? "Following"
                      : "Follow"}
                </button>
              </>
            ) : null}
          </div>
        </div>

        <h1 className="mt-2 text-xl font-extrabold flex items-center gap-1.5">
          {displayName}
          {isPremium && (
            <span className="text-sky-500" title="Premium">
              <IoCheckmarkCircle size={20} />
            </span>
          )}
        </h1>
        <p className="text-default-500 text-[15px]">{handle}</p>
        <p className="mt-2.5 text-[15px]">
          {singleUser?.bio || "Turning ingredients into culinary art 🍴"}
          {isPremium ? " · Premium chef" : ""}
        </p>
        <p className="mt-2 text-default-500 text-sm flex items-center gap-1.5">
          <IoCalendarOutline /> Joined Savoria
        </p>

        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-[15px]">
          <span>
            <strong className="font-extrabold">{totalRecipes}</strong>{" "}
            <span className="text-default-500">Recipes</span>
          </span>
          <button
            className="hover:underline"
            type="button"
            onClick={() => setIsFollowingOpen(true)}
          >
            <strong className="font-extrabold">{followingCount}</strong>{" "}
            <span className="text-default-500">Following</span>
          </button>
          <button
            className="hover:underline"
            type="button"
            onClick={() => setIsFollowersOpen(true)}
          >
            <strong className="font-extrabold">{followersCount}</strong>{" "}
            <span className="text-default-500">Followers</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 px-4 mt-4">
        <div className="rounded-2xl bg-default-100 py-3 text-center">
          <p className="font-extrabold text-lg leading-tight">{totalRecipes}</p>
          <p className="text-xs text-default-500">Recipes</p>
        </div>
        <button
          className="rounded-2xl bg-default-100 py-3 text-center transition hover:bg-default-200"
          type="button"
          onClick={() => setIsFollowersOpen(true)}
        >
          <p className="font-extrabold text-lg leading-tight">
            {followersCount}
          </p>
          <p className="text-xs text-default-500">Followers</p>
        </button>
        <button
          className="rounded-2xl bg-default-100 py-3 text-center transition hover:bg-default-200"
          type="button"
          onClick={() => setIsFollowingOpen(true)}
        >
          <p className="font-extrabold text-lg leading-tight">
            {followingCount}
          </p>
          <p className="text-xs text-default-500">Following</p>
        </button>
      </div>

      <FollowersModal
        isOpen={isFollowersOpen}
        profileUserId={profileId}
        onClose={() => setIsFollowersOpen(false)}
      />
      <FollowingModal
        isOpen={isFollowingOpen}
        profileUserId={profileId}
        onClose={() => setIsFollowingOpen(false)}
      />

      {/* Only the Posts tab exists — no dead Replies/Media/Likes tabs. */}
      <nav className="flex mt-4" aria-label="Profile sections">
        <span className="relative flex-1 text-center py-3 text-[15px] font-extrabold">
          Posts
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1 w-14 rounded-full bg-sky-500" />
        </span>
      </nav>
    </div>
  );
};

export default ProfileHeader;

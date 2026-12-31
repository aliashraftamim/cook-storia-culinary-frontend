"use client";

import { Avatar } from "@nextui-org/avatar";
import { useEffect, useState } from "react";
import Link from "next/link";
import { IoCalendarOutline, IoCheckmarkCircle, IoSettingsOutline } from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { useUser } from "@/src/context/user.provider";
import { IUser } from "@/src/types/user";

import FollowersModal from "./Followers";

type userId =
  | {
      id: string;
    }
  | any;
const ProfileHeader = ({ userId }: userId) => {
  const { user: currentUser } = useUser();
  let user = userId || currentUser;

  const [totalRecipes, setTotalRecipes] = useState<number>(0);
  const [myFollows, setMyFollows] = useState<number>(0);
  const [myFollowers, setMyFollower] = useState<number>(0);
  const [allFollows, setAllFollows] = useState<any>(null);
  const [allFollowers, setSetAllFollowers] = useState<any>(null);
  const [singleUser, setSingleUser] = useState<IUser | any>({});

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch single user data
        const { data: singleUser }: any = await nexiosInstance.get(
          `/auth/user/${userId.id}`
        );

        if (singleUser?.success) {
          setSingleUser(singleUser.data);
        }
        // Fetching user recipes
        const { data: recipeData }: any = await nexiosInstance.get(
          `/recipe?user=${user?.id}`
        );

        if (recipeData?.success) {
          setTotalRecipes(recipeData?.data?.length || 0);
        }

        // Fetching followers count
        const { data: followersData }: any = await nexiosInstance.get(
          `/social/follow/${user?.id}`
        );

        const { data: followersDataForFollow }: any = await nexiosInstance.get(
          `/social/follow`
        );

        if (followersData?.success) {
          setSetAllFollowers(followersData);
          setMyFollower(followersData?.data?.followers?.length || 0);
          let totalFollows = 0;

          // Check if data exists and is an array
          if (
            followersDataForFollow?.data &&
            Array.isArray(followersDataForFollow.data)
          ) {
            followersDataForFollow?.data?.forEach((followersObject: any) => {
              if (Array.isArray(followersObject.followers)) {
                const currentUserFollows = followersObject.followers.filter(
                  (item: any) => item._id === user?.id
                );

                totalFollows += currentUserFollows.length;
              }
            });

            let totalFollowsArray: any[] = [];

            followersDataForFollow?.data?.map((followersObject: any) => {
              if (Array.isArray(followersObject.followers)) {
                const currentUserFollows = followersObject.followers.filter(
                  (item: any) => item._id === user?.id && followersObject
                );

                totalFollowsArray = [
                  // ...totalFollowsArray,
                  ...currentUserFollows,
                ]; // Spread and add to the total array
              }
            });

            setAllFollows(totalFollowsArray);
          }

          setMyFollows(totalFollows);
        } else {
          setMyFollower(0);
        }

        // setLoading(false);
      } catch (error: any) {
        toast.error("Error fetching data:", error);
        // setLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const displayName = user?.name || singleUser?.username || "Forkful Chef";
  const handle = "@" + displayName.replace(/\s+/g, "").toLowerCase();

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
            src={`${user?.photo || singleUser?.profilePicture || ""}`}
            name={displayName}
          />
          <div className="mb-2 flex items-center gap-2">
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
          </div>
        </div>

        <h1 className="mt-2 text-xl font-extrabold flex items-center gap-1.5">
          {displayName}
          {user?.isPremium && (
            <span className="text-sky-500" title="Premium">
              <IoCheckmarkCircle size={20} />
            </span>
          )}
        </h1>
        <p className="text-default-500 text-[15px]">{handle}</p>
        <p className="mt-2.5 text-[15px]">
          Turning ingredients into culinary art 🍴
          {user?.isPremium ? " · Premium chef" : ""}
        </p>
        <p className="mt-2 text-default-500 text-sm flex items-center gap-1.5">
          <IoCalendarOutline /> Joined Forkful
        </p>

        <div className="flex gap-5 mt-3 text-[15px]">
          <span>
            <strong className="font-extrabold">{totalRecipes}</strong>{" "}
            <span className="text-default-500">Recipes</span>
          </span>
          <span>
            <strong className="font-extrabold">{myFollows}</strong>{" "}
            <span className="text-default-500">Following</span>
          </span>
          <span>
            <FollowersModal allFollowers={allFollowers} />
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 px-4 mt-4">
        {[
          [totalRecipes, "Recipes"],
          [myFollowers, "Followers"],
          [myFollows, "Following"],
        ].map(([value, label]) => (
          <div key={label as string} className="rounded-2xl bg-default-100 py-3 text-center">
            <p className="font-extrabold text-lg leading-tight">{value}</p>
            <p className="text-xs text-default-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <nav className="flex mt-4">
        {["Posts", "Replies", "Media", "Likes"].map((tab, i) => (
          <span
            key={tab}
            className={`relative flex-1 text-center py-3 text-[15px] cursor-pointer hover:bg-default-100 transition ${
              i === 0 ? "font-extrabold" : "font-medium text-default-500"
            }`}
          >
            {tab}
            {i === 0 && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1 w-14 rounded-full bg-sky-500" />
            )}
          </span>
        ))}
      </nav>
    </div>
  );
};

export default ProfileHeader;

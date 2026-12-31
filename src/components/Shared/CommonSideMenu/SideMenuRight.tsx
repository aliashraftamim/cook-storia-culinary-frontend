"use client";

import { ScrollShadow } from "@nextui-org/scroll-shadow";
import Link from "next/link";
import { useEffect, useState } from "react";

import CreateSocietyModal from "@/src/app/(main-layout)/(society)/society/_components/_createSociety/CreateSocietyModal";
import AllSocieties from "@/src/app/(main-layout)/(society)/society/_components/AllSocieties";
import UserCard from "@/src/app/(main-layout)/_components/UserCard/UserCard";
import nexiosInstance from "@/src/config/nexios.instance";
import { useUser } from "@/src/context/user.provider";

import UserSkeleton from "../Loader/UserSkeleton";

const SideMenuRight = () => {
  const [allUser, setAllUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const { user: currentUser } = useUser();

  const [loadingUsers, setLoadingUsers] = useState(true);

  const getAllUsers = async () => {
    setLoadingUsers(true);
    setError(null);
    try {
      const { data }: any = await nexiosInstance.get("/auth/user");

      setAllUser(data);
    } catch (err) {
      setError("Couldn't load chefs to follow.");
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    getAllUsers();
  }, []);

  return (
    <div className="w-full space-y-2 rounded-2xl border border-default-100 bg-content1 pb-5 shadow-sm">
      <div className="flex items-center justify-start gap-5 p-5">
        <h3 className="text-xl font-bold inline-block">Society</h3>
        <CreateSocietyModal />
      </div>
      <div>
        <ScrollShadow
          hideScrollBar
          className="px-5"
        >
          {!currentUser?.isPremium && (
            <div className="mb-5">
              <h4 className="pb-2">Be a premium member</h4>
              <Link href="/user/membership/payment">
                <div className="bg-sky-700 rounded-2xl inline-block shadow-sm shadow-sky-500">
                  <div className="group overflow-hidden relative after:duration-500 before:duration-500 duration-500 hover:after:duration-500 hover:after:translate-x-24 hover:before:translate-y-12 hover:before:-translate-x-32 hover:duration-500 after:absolute after:w-20 after:h-16 after:bg-sky-700 after:rounded-full after:blur-xl after:bottom-32 after:right-16 before:absolute before:bg-sky-400 before:rounded-full before:blur-xl before:top-20 before:right-16 before:w-12 before:h-12 flex justify-center items-center h-36 w-full origin-bottom-right bg-neutral-900 rounded-2xl outline outline-slate-400 -outline-offset-8">
                    <div className="z-[5] flex flex-col items-center gap-2">
                      <span className="text-slate-400 text-lg uppercase font-bold">
                        Get A👊
                      </span>
                      <span className="text-slate-400 text-3xl font-bold">
                        Premium
                      </span>
                      <p className="text-gray-50 capitalize">MEMBERSHIP</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          )}
          <div className="mb-5">
            <h3 className="text-xl font-bold mb-4">All Society</h3>

            <AllSocieties />
          </div>
          <h3 className="text-xl font-bold mb-4">Follow Chef</h3>
          {loadingUsers ? (
            <UserSkeleton />
          ) : error ? (
            <div className="rounded-2xl bg-default-100 p-4 text-center">
              <p className="text-sm text-default-500">{error}</p>
              <button
                className="mt-2 rounded-full bg-sky-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-sky-600 transition"
                type="button"
                onClick={getAllUsers}
              >
                Try again
              </button>
            </div>
          ) : !allUser?.data?.length ? (
            <p className="text-sm text-default-500">No chefs to suggest yet.</p>
          ) : (
            <div className="flex flex-col gap-3   ">
              {allUser?.data?.map((user: any, i: number) => (
                <div key={user?._id + i}>
                  {user?._id !== currentUser?.id &&
                    user?.status == "active" &&
                    user.isDeleted == false && (
                      <UserCard logedInUser={currentUser} user={user} />
                    )}
                </div>
              ))}
            </div>
          )}
        </ScrollShadow>
      </div>
      {/* <CreateSociety /> */}
    </div>
  );
};

export default SideMenuRight;

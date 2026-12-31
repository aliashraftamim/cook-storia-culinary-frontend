"use client";

import { Button } from "@nextui-org/button";
import Link from "next/link";

import Loading from "@/src/components/Shared/Loader/Loading/Loading";
import { useUser } from "@/src/context/user.provider";

import PlanAds from "./_components/PlanAds";
import PremiumInfo from "./_components/PremiumInfo";

const MembershipPage = () => {
  const { user, isUserLoading } = useUser();

  if (isUserLoading && !user) {
    return <Loading />;
  }

  if (!user) {
    return (
      <div className="mx-auto mt-10 w-full max-w-md rounded-2xl border border-default-200 bg-content1 p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold">Log in to see Premium</h1>
        <p className="mt-2 text-sm text-default-500">
          Your membership status is tied to your account.
        </p>
        <Button as={Link} className="mt-5 rounded-full bg-sky-500 font-bold text-white" href="/login">
          Log in
        </Button>
      </div>
    );
  }

  return <div>{user.isPremium ? <PremiumInfo /> : <PlanAds />}</div>;
};

export default MembershipPage;

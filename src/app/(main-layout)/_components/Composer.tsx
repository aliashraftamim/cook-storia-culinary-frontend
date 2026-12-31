"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { IoImageOutline, IoLocationOutline, IoRestaurantOutline } from "react-icons/io5";

import { useUser } from "@/src/context/user.provider";

/** Twitter/Reddit-style composer at the top of the feed. */
const Composer = () => {
  const { user } = useUser();
  return (
    <div className="border-b border-default-200 lg:border lg:rounded-2xl px-4 py-3 bg-background lg:mb-4">
      <div className="flex gap-3">
        <Avatar size="md" src={(user as any)?.photo} name={(user as any)?.name} />
        <Link
          href="/user/add-recipe"
          className="flex-1 flex items-center text-default-500 text-[17px] border-b border-default-200 pb-3"
        >
          Share your recipe, {(user as any)?.name?.split(" ")[0] || "chef"}...
        </Link>
      </div>
      <div className="flex items-center gap-1 mt-2 ml-12">
        <Link href="/user/add-recipe" aria-label="Add photo" className="p-2 rounded-full text-sky-500 hover:bg-sky-500/10">
          <IoImageOutline size={20} />
        </Link>
        <Link href="/user/add-recipe" aria-label="Add ingredients" className="p-2 rounded-full text-sky-500 hover:bg-sky-500/10">
          <IoRestaurantOutline size={20} />
        </Link>
        <Link href="/society" aria-label="Society" className="p-2 rounded-full text-sky-500 hover:bg-sky-500/10">
          <IoLocationOutline size={20} />
        </Link>
        <Link
          href="/user/add-recipe"
          className="ml-auto rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold px-5 py-1.5 text-[15px] transition active:scale-95"
        >
          Post
        </Link>
      </div>
    </div>
  );
};

export default Composer;

"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useState } from "react";
import { FaCrown } from "react-icons/fa";
import {
  IoPeopleOutline,
  IoSearchOutline,
  IoSparkles,
} from "react-icons/io5";

const SocietyMembers = ({
  members,
  adminId,
}: {
  members: any[];
  adminId?: string;
}) => {
  const [search, setSearch] = useState("");

  const filtered = (members || []).filter((member: any) =>
    (member?.userId?.username || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-extrabold">
          {members?.length || 0} member{members?.length === 1 ? "" : "s"}
        </h2>
      </div>

      <label className="mt-3 flex items-center gap-2 rounded-full lg:max-w-md bg-default-100 px-4 py-2.5 transition focus-within:ring-2 focus-within:ring-sky-500">
        <IoSearchOutline className="shrink-0 text-default-500" size={18} />
        <input
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-default-500"
          placeholder="Search members..."
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      {filtered.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((member: any) => {
            const memberUser = member?.userId;
            const isAdmin = !!adminId && memberUser?._id === adminId;

            return (
              <Link
                key={member?._id}
                className="flex min-w-0 items-center gap-3 rounded-2xl border border-default-200 bg-content1 p-3 shadow-sm transition hover:bg-default-50 active:scale-[0.99]"
                href={`/user/${memberUser?._id}`}
              >
                <Avatar
                  className="h-11 w-11 shrink-0"
                  name={memberUser?.username}
                  src={memberUser?.profilePicture}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[15px] font-bold capitalize leading-tight">
                      {memberUser?.username}
                    </p>
                    {memberUser?.isPremium && (
                      <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        <IoSparkles size={10} />
                        Pro
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-default-500">
                    {isAdmin ? (
                      <>
                        <FaCrown className="text-amber-500" size={11} />
                        Admin
                      </>
                    ) : (
                      "Member"
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-default-200 bg-content1 px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-default-100 text-default-500">
            <IoPeopleOutline size={26} />
          </span>
          <p className="mt-4 font-extrabold">
            {search.trim() ? "No members found" : "No members yet"}
          </p>
          <p className="mt-1 text-sm text-default-500">
            {search.trim()
              ? "Try another name."
              : "Members will show up here once they join."}
          </p>
        </div>
      )}
    </section>
  );
};

export default SocietyMembers;

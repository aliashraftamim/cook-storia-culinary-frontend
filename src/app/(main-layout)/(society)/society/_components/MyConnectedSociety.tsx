"use client";
import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  IoChevronForward,
  IoEarthOutline,
  IoLockClosedOutline,
  IoPeopleOutline,
} from "react-icons/io5";

import { useUser } from "@/src/context/user.provider";
import { getMyConnectedSocietyFromAPI } from "@/src/services/SocietyServices";
import { IUser } from "@/src/types/user";

const MyConnectedSociety = () => {
  const { user }: IUser | any = useUser();
  const [myConnectedSocieties, setMyConnectedSocieties] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchConnectedSocieties = async () => {
      if (!user?.id) {
        setLoading(false);

        return;
      }
      try {
        const societies = await getMyConnectedSocietyFromAPI(user?.id);

        setMyConnectedSocieties(societies?.data ?? []);
      } catch (error) {
        console.error("Error fetching connected societies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConnectedSocieties();
  }, [user?.id, user]);

  return (
    <div>
      <h3 className="mb-4 text-xl font-bold">My Societies</h3>
      {loading ? (
        <div aria-label="Loading my societies" className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-center gap-3 rounded-2xl border border-default-200 bg-content1 px-3 py-2.5"
            >
              <div className="h-10 w-10 shrink-0 rounded-xl bg-default-200" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-2/3 rounded bg-default-200" />
                <div className="h-2.5 w-1/3 rounded bg-default-200" />
              </div>
            </div>
          ))}
        </div>
      ) : myConnectedSocieties.length > 0 ? (
        <ul className="space-y-2">
          {myConnectedSocieties.map((society: any) => {
            const info = society?.societyId ?? {};
            const isPrivate =
              (info.privacyType ?? "").toLowerCase() === "private";
            const members = Array.isArray(info.members)
              ? info.members.length
              : typeof info.memberCount === "number"
                ? info.memberCount
                : null;

            return (
              <li key={society._id}>
                <Link
                  className="flex items-center gap-3 rounded-2xl border border-default-200 bg-content1 px-3 py-2.5 transition hover:border-sky-500/50 hover:bg-default-50"
                  href={`/society/${info?._id}`}
                >
                  <Avatar
                    alt={`Avatar of ${info?.societyName}`}
                    className="shrink-0"
                    name={info?.societyName}
                    radius="lg"
                    size="md"
                    src={info?.coverImage || undefined}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-default-900">
                      {info?.societyName}
                    </span>
                    <span className="mt-0.5 flex items-center gap-2 text-xs capitalize text-default-500">
                      <span className="inline-flex items-center gap-1">
                        {isPrivate ? (
                          <IoLockClosedOutline />
                        ) : (
                          <IoEarthOutline />
                        )}
                        {info?.privacyType || "Public"}
                      </span>
                      {members !== null && (
                        <span className="inline-flex items-center gap-1 normal-case">
                          <IoPeopleOutline />
                          {members} {members === 1 ? "member" : "members"}
                        </span>
                      )}
                    </span>
                  </span>
                  <IoChevronForward
                    className="shrink-0 text-default-400"
                    size={16}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-1 text-sm text-default-400">
          You haven&apos;t joined any society yet.
        </p>
      )}
    </div>
  );
};

export default MyConnectedSociety;

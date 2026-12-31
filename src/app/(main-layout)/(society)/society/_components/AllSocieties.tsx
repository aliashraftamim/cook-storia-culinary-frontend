import { Avatar } from "@nextui-org/avatar";
import { Button } from "@nextui-org/button";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  IoCheckmark,
  IoEarthOutline,
  IoLockClosedOutline,
  IoPeopleOutline,
} from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { connectSociety, getSociety } from "@/src/services/SocietyServices";
import { ISociety } from "@/src/types/society";

const AllSocieties = () => {
  const [societies, setSocieties] = useState<ISociety[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());
  const [loadError, setLoadError] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const { user }: any = useUser();

  const fetchSocieties = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await getSociety(user?.id);

      setSocieties(data || []);
    } catch (error) {
      console.error("Error fetching societies:", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSocieties();
  }, [user?.id, user]); // Trigger fetch on user id change

  const connect = async (society: ISociety) => {
    const societyId = society._id;
    if (!user?.id) return toast.error("Please log in to join a society.");
    if ((society.privacyType ?? "").toLowerCase() === "private")
      return toast.error(
        "This is a private society — joining is by invitation only"
      );
    if (joiningId) return;

    setJoiningId(societyId);
    setJoinedIds((prev) => new Set(prev).add(societyId)); // optimistic

    try {
      const result = await connectSociety({ userId: user?.id, societyId });

      if (result?.success) {
        // Refetch societies after successful connection
        fetchSocieties();
        toast.success("Society connected!");
      } else {
        setJoinedIds((prev) => {
          const next = new Set(prev);

          next.delete(societyId);

          return next;
        });
        toast.error("Society not connected!");
      }
    } catch (error) {
      setJoinedIds((prev) => {
        const next = new Set(prev);

        next.delete(societyId);

        return next;
      });
      toast.error("Error connecting to society!");
      console.error(error);
    } finally {
      setJoiningId(null);
    }
  };

  if (loading) {
    return (
      <div aria-label="Loading societies" className="space-y-2">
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
            <div className="h-7 w-14 shrink-0 rounded-full bg-default-200" />
          </div>
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="px-1 text-sm text-default-400">
        <p>Couldn&apos;t load societies.</p>
        <button
          className="mt-1 font-semibold text-sky-500 hover:underline"
          type="button"
          onClick={fetchSocieties}
        >
          Try again
        </button>
      </div>
    );
  }

  if (societies.length === 0) {
    return (
      <p className="px-1 text-sm text-default-400">
        No new societies to discover right now.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {societies.map((society: ISociety) => {
        const joined = joinedIds.has(society._id);
        const isPrivate =
          (society.privacyType ?? "").toLowerCase() === "private";
        const members = Array.isArray((society as any).members)
          ? (society as any).members.length
          : typeof (society as any).memberCount === "number"
            ? (society as any).memberCount
            : null;

        return (
          <li key={society._id}>
            <Link
              className="flex items-center gap-3 rounded-2xl border border-default-200 bg-content1 px-3 py-2.5 transition hover:border-sky-500/50 hover:bg-default-50"
              href={`/society/${society._id}`}
            >
              <Avatar
                alt={`Avatar of ${society.societyName}`}
                className="shrink-0"
                name={society.societyName}
                radius="lg"
                size="md"
                src={society.coverImage || undefined}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-default-900">
                  {society.societyName}
                </span>
                <span className="mt-0.5 flex items-center gap-2 text-xs capitalize text-default-500">
                  <span className="inline-flex items-center gap-1">
                    {isPrivate ? <IoLockClosedOutline /> : <IoEarthOutline />}
                    {society.privacyType || "Public"}
                  </span>
                  {members !== null && (
                    <span className="inline-flex items-center gap-1 normal-case">
                      <IoPeopleOutline />
                      {members} {members === 1 ? "member" : "members"}
                    </span>
                  )}
                </span>
              </span>
              {joined ? (
                <Button
                  isDisabled
                  aria-label={`Joined ${society.societyName}`}
                  className="shrink-0 bg-default-100 font-semibold text-default-500"
                  radius="full"
                  size="sm"
                  startContent={<IoCheckmark size={14} />}
                  onClick={(e) => e.preventDefault()}
                >
                  Joined
                </Button>
              ) : (
                <Button
                  aria-label={`Connect with ${society.societyName}`}
                  className="shrink-0 font-semibold"
                  color="primary"
                  isLoading={joiningId === society._id}
                  radius="full"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    connect(society);
                  }}
                >
                  {isPrivate ? "Private" : "Join"}
                </Button>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default AllSocieties;

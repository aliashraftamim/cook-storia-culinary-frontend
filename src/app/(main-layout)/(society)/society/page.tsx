"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  IoCheckmark,
  IoEarthOutline,
  IoLockClosedOutline,
  IoPeopleOutline,
  IoSearchOutline,
} from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { normalizeId } from "@/src/lib/ids";
import { useUser } from "@/src/context/user.provider";
import {
  connectSociety,
  getMyConnectedSocietyFromAPI,
} from "@/src/services/SocietyServices";

import CreateSocietyModal from "./_components/_createSociety/CreateSocietyModal";

/** Gradient fallbacks for societies without a cover image. */
const COVER_GRADIENTS = [
  "from-orange-400 via-rose-400 to-fuchsia-500",
  "from-sky-400 via-cyan-400 to-teal-400",
  "from-violet-400 via-purple-400 to-fuchsia-400",
  "from-amber-400 via-orange-400 to-rose-400",
  "from-emerald-400 via-teal-400 to-sky-500",
];

const gradientFor = (name = "") =>
  COVER_GRADIENTS[
    name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
      COVER_GRADIENTS.length
  ];

const memberCountOf = (society: any): number | null => {
  if (Array.isArray(society?.members)) return society.members.length;
  if (typeof society?.memberCount === "number") return society.memberCount;
  if (typeof society?.membersCount === "number") return society.membersCount;

  return null;
};

const SocietyPage = () => {
  const { user }: any = useUser();
  const [societies, setSocieties] = useState<any[]>([]);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");

  const fetchSocieties = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data }: any = await nexiosInstance.get("/society");

      if (!data?.success) throw new Error(data?.message);
      setSocieties(data?.data ?? []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSocieties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Membership comes from the connected-societies endpoint (same source as
  // the left side menu); guests simply get no "My societies" section.
  useEffect(() => {
    if (!user?.id) return;

    (async () => {
      try {
        const res = await getMyConnectedSocietyFromAPI(user.id);
        const ids = (res?.data ?? [])
          .map((m: any) =>
            typeof m?.societyId === "string" ? m.societyId : m?.societyId?._id
          )
          .filter(Boolean);

        setJoinedIds(new Set(ids));
      } catch {
        // Non-fatal: everything just shows under Discover.
      }
    })();
  }, [user?.id]);

  const isMine = (society: any) =>
    joinedIds.has(society._id) ||
    (!!user?.id && normalizeId(society.admin) === user.id);

  const join = async (society: any) => {
    if (!user?.id) {
      toast.error("Please log in to join a society.");

      return;
    }
    if (joiningId) return;
    if ((society.privacyType ?? "").toLowerCase() === "private") {
      toast.error("This is a private society — joining is by invitation only");

      return;
    }

    setJoiningId(society._id);
    setJoinedIds((prev) => new Set(prev).add(society._id)); // optimistic

    try {
      const result = await connectSociety({
        userId: user.id,
        societyId: society._id,
      });

      if (result?.success) {
        toast.success(`Joined ${society.societyName}!`);
      } else {
        throw new Error("not connected");
      }
    } catch {
      setJoinedIds((prev) => {
        const next = new Set(prev);

        next.delete(society._id);

        return next;
      });
      toast.error("Could not join this society. Please try again.");
    } finally {
      setJoiningId(null);
    }
  };

  const filtered = useMemo(
    () =>
      societies.filter((s) =>
        (s.societyName ?? "").toLowerCase().includes(search.toLowerCase())
      ),
    [societies, search]
  );

  const mySocieties = filtered.filter(isMine);
  const discoverSocieties = filtered.filter((s) => !isMine(s));

  const renderCard = (society: any) => {
    const joined = isMine(society);
    const isAdmin = !!user?.id && normalizeId(society.admin) === user.id;
    const members = memberCountOf(society);
    const isPrivate = (society.privacyType ?? "").toLowerCase() === "private";

    return (
      <article
        key={society._id}
        className="flex flex-col overflow-hidden rounded-2xl border border-default-200 bg-content1 shadow-sm transition hover:shadow-md"
      >
        <Link
          aria-label={`Open ${society.societyName}`}
          className="relative block h-24 shrink-0 overflow-hidden"
          href={`/society/${society._id}`}
        >
          {society.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt=""
              className="h-full w-full object-cover"
              src={society.coverImage}
            />
          ) : (
            <span
              className={`flex h-full w-full items-center justify-center bg-gradient-to-br text-4xl font-extrabold text-white/90 ${gradientFor(society.societyName)}`}
            >
              {(society.societyName ?? "?").trim().charAt(0).toUpperCase()}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col px-4 pb-4">
          <Avatar
            className="-mt-7 h-14 w-14 shrink-0 text-lg ring-4 ring-content1"
            name={society.societyName}
            radius="lg"
            src={society.coverImage || undefined}
          />
          <Link className="mt-2 min-w-0" href={`/society/${society._id}`}>
            <h3 className="truncate font-extrabold leading-tight hover:text-sky-600 dark:hover:text-sky-400">
              {society.societyName}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-default-500">
            {society.description || "No description yet."}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-default-100 px-2.5 py-1 text-xs font-medium capitalize text-default-600">
              {isPrivate ? <IoLockClosedOutline /> : <IoEarthOutline />}
              {society.privacyType || "Public"}
            </span>
            {members !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-default-100 px-2.5 py-1 text-xs font-medium text-default-600">
                <IoPeopleOutline />
                {members} {members === 1 ? "member" : "members"}
              </span>
            )}
            {isAdmin && (
              <span className="inline-flex items-center rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
                Admin
              </span>
            )}
          </div>

          <div className="mt-auto flex items-center gap-2 pt-4">
            {joined ? (
              <button
                disabled
                className="inline-flex flex-1 cursor-default items-center justify-center gap-1 rounded-full bg-default-100 px-4 py-2 text-sm font-semibold text-default-500"
                type="button"
              >
                <IoCheckmark size={16} /> Joined
              </button>
            ) : (
              <button
                className="flex-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/30 transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
                disabled={joiningId === society._id}
                type="button"
                onClick={() => join(society)}
              >
                {joiningId === society._id ? "Joining…" : isPrivate ? "Private" : "Join"}
              </button>
            )}
            <Link
              className="rounded-full border border-default-300 px-4 py-2 text-sm font-semibold transition hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400"
              href={`/society/${society._id}`}
            >
              View
            </Link>
          </div>
        </div>
      </article>
    );
  };

  const renderSection = (title: string, list: any[]) =>
    list.length > 0 && (
      <section className="mt-6">
        <h2 className="mb-3 flex items-baseline gap-2 text-lg font-extrabold">
          {title}
          <span className="text-sm font-medium text-default-400">
            {list.length}
          </span>
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(renderCard)}
        </div>
      </section>
    );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 pb-6 sm:py-6 lg:pb-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-rose-500 to-fuchsia-600 p-5 text-white shadow-md sm:p-7">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-3 -top-6 text-[7rem] opacity-25"
        >
          🍲
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-2 right-24 hidden text-5xl opacity-25 sm:block"
        >
          👩‍🍳
        </span>
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">
                <IoPeopleOutline /> Societies
              </h1>
              <p className="mt-1 max-w-md text-sm text-white/90 sm:text-base">
                Find your people — cooking clubs, recipe circles and foodie
                communities to cook along with.
              </p>
            </div>
            <CreateSocietyModal onCreated={fetchSocieties} triggerClassName="bg-white text-rose-600 shadow hover:bg-white/90 dark:text-rose-600" />
          </div>
          <label className="relative mt-4 block max-w-xl">
            <IoSearchOutline
              className="absolute left-4 top-1/2 -translate-y-1/2 text-default-400"
              size={18}
            />
            <input
              className="w-full rounded-full border-0 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 shadow outline-none ring-white/50 placeholder:text-default-400 focus:ring-4 dark:bg-content1 dark:text-foreground"
              placeholder="Search societies…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
      </div>

      {loading ? (
        <div
          aria-label="Loading societies"
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-2xl border border-default-200 bg-content1"
            >
              <div className="h-24 bg-default-200" />
              <div className="px-4 pb-4">
                <div className="-mt-7 h-14 w-14 rounded-2xl bg-default-200 ring-4 ring-content1" />
                <div className="mt-3 h-4 w-1/2 rounded bg-default-200" />
                <div className="mt-2 h-3 w-3/4 rounded bg-default-200" />
                <div className="mt-2 h-3 w-2/3 rounded bg-default-200" />
                <div className="mt-4 h-9 rounded-full bg-default-200" />
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="px-6 pt-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 text-3xl text-rose-500">
            <IoPeopleOutline />
          </span>
          <h2 className="mt-4 text-xl font-extrabold">
            Couldn&apos;t load societies
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-default-500">
            Something went wrong while fetching societies.
          </p>
          <button
            className="mt-5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98]"
            type="button"
            onClick={fetchSocieties}
          >
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-6 pt-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/10 text-3xl text-sky-500">
            <IoPeopleOutline />
          </span>
          <h2 className="mt-4 text-xl font-extrabold">No societies found</h2>
          <p className="mx-auto mt-1 max-w-sm text-default-500">
            {search
              ? `Nothing matches “${search}”. Try another search, or start your own society.`
              : "No societies yet — be the first to start one."}
          </p>
          <div className="mt-5 flex justify-center">
            <CreateSocietyModal onCreated={fetchSocieties} />
          </div>
        </div>
      ) : (
        <>
          {renderSection("My societies", mySocieties)}
          {renderSection(
            mySocieties.length > 0 ? "Discover" : "Discover societies",
            discoverSocieties
          )}
        </>
      )}
    </div>
  );
};

export default SocietyPage;

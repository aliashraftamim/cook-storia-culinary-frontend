"use client";

import { Avatar } from "@nextui-org/avatar";
import moment from "moment";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaCrown } from "react-icons/fa";
import {
  IoCheckmarkCircle,
  IoEarthOutline,
  IoInformationCircleOutline,
  IoLockClosedOutline,
  IoPeopleOutline,
} from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { useUser } from "@/src/context/user.provider";
import { normalizeId } from "@/src/lib/ids";
import { authHeaders } from "@/src/services/authHeaders";
import { connectSociety } from "@/src/services/SocietyServices";
import { ILogInUser } from "@/src/types/user";

import CreateSocietyPost from "../_components/_singleSociety/CreateSocietyPost";
import GroupChat from "../_components/_singleSociety/GroupChat";
import SocietyHeader from "../_components/_singleSociety/SocietyHeader";
import SocietyMembers from "../_components/_singleSociety/SocietyMembers";
import SocietyPost from "../_components/_singleSociety/SocietyPosts";

type TabId = "posts" | "chat" | "members" | "about";

export default function GroupPage({ params }: any) {
  const [society, setSociety] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("posts");
  const [joining, setJoining] = useState(false);
  const { user }: ILogInUser | any = useUser();

  // Find the current member
  const currentMember = members.find(
    (member) => normalizeId(member?.userId) === user?.id
  );
  const isAdmin = !!user?.id && normalizeId(society?.admin) === user.id;
  const isPrivate = /private/i.test(society?.privacyType || "");
  const canViewContent = !isPrivate || !!currentMember || isAdmin;
  const memberCount = society?.memberCount ?? members.length;

  const fetchSociety = useCallback(async () => {
    setError(null);
    try {
      const headers = await authHeaders();
      const { data: society }: any = await nexiosInstance.get(
        `/society/single/${params.id}`,
        { headers }
      );

      if (!society?.data) throw new Error("Society not found");
      setSociety(society.data);
      // Members of a private society are hidden from non-members (403) —
      // that must not take down the whole page / gate screen.
      try {
        const { data: societyMember }: any = await nexiosInstance.get(
          `/society-member/single/${params?.id}`,
          { headers }
        );

        setMembers(societyMember?.data || []);
      } catch {
        setMembers([]);
      }
    } catch (err) {
      console.error("Error fetching society:", err);
      setError("Failed to fetch society information");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchSociety();
  }, [fetchSociety]);

  const handleJoin = async () => {
    if (!user?.id) return toast.error("Log in to join this society");
    if (joining) return;
    if (isPrivate && !isAdmin) {
      toast.error("This is a private society — joining is by invitation only");

      return;
    }
    setJoining(true);
    try {
      const result = await connectSociety({
        userId: user.id,
        societyId: params.id,
      });

      if (result?.success) {
        toast.success("Society connected!");
        await fetchSociety();
      } else {
        toast.error(result?.message || "Society not connected!");
      }
    } catch (err) {
      toast.error("Error connecting to society!");
      console.error(err);
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="pb-10">
        <div className="h-40 w-full animate-pulse bg-default-200 sm:h-56" />
        <div className="mx-auto w-full max-w-5xl animate-pulse px-4 sm:px-6">
          <div className="-mt-10 h-20 w-20 rounded-2xl bg-default-200 ring-4 ring-background" />
          <div className="mt-4 h-6 w-1/2 rounded bg-default-200" />
          <div className="mt-3 flex gap-2">
            <div className="h-6 w-24 rounded-full bg-default-200" />
            <div className="h-6 w-28 rounded-full bg-default-200" />
          </div>
          <div className="mt-4 h-4 w-full rounded bg-default-200" />
          <div className="mt-2 h-4 w-2/3 rounded bg-default-200" />
          <div className="mt-6 h-32 w-full rounded-2xl bg-default-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 pt-16 sm:px-6">
        <div className="rounded-2xl border border-default-200 bg-content1 p-8 text-center shadow-sm">
          <IoInformationCircleOutline
            className="mx-auto text-default-400"
            size={40}
          />
          <p className="mt-3 font-bold">Couldn&apos;t load this society</p>
          <p className="mt-1 text-sm text-default-500">{error}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              className="rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition active:scale-95"
              type="button"
              onClick={() => {
                setLoading(true);
                fetchSociety();
              }}
            >
              Try again
            </button>
            <Link
              className="rounded-full border border-default-300 px-5 py-2 text-sm font-bold transition active:scale-95"
              href="/society"
            >
              Back to societies
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "posts", label: "Posts" },
    { id: "chat", label: "Group Chat" },
    { id: "members", label: "Members", count: memberCount },
    { id: "about", label: "About" },
  ];

  const adminChip = society?.admin?._id ? (
    <Link
      className="flex min-w-0 items-center gap-1.5 rounded-full bg-default-100 py-1 pl-1 pr-3 text-xs font-semibold transition hover:bg-default-200"
      href={`/user/${society.admin._id}`}
    >
      <Avatar
        className="h-5 w-5 shrink-0"
        name={society.admin.username}
        src={society.admin.profilePicture}
      />
      <FaCrown className="shrink-0 text-amber-500" size={12} />
      <span className="max-w-[140px] truncate capitalize">
        {society.admin.username}
      </span>
      <span className="shrink-0 font-normal text-default-500">· Admin</span>
    </Link>
  ) : null;

  return (
    <div className="pb-10">
      <SocietyHeader
        coverImage={society?.coverImage}
        societyName={society?.societyName}
      />

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        {/* Identity */}
        <div className="flex items-end justify-between gap-3">
          <Avatar
            className="-mt-10 h-20 w-20 shrink-0 rounded-2xl text-2xl ring-4 ring-background"
            name={society?.societyName}
            radius="lg"
            src={society?.coverImage}
          />
          {currentMember || isAdmin ? (
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-sky-500/15 px-3.5 py-2 text-sm font-bold text-sky-600 dark:text-sky-400">
              <IoCheckmarkCircle size={17} />
              {isAdmin && !currentMember ? "Admin" : "Joined"}
            </span>
          ) : user ? (
            <button
              className="shrink-0 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:opacity-90 active:scale-95 disabled:opacity-60"
              disabled={joining}
              type="button"
              onClick={handleJoin}
            >
              {joining ? "Joining..." : isPrivate ? "Private society" : "Join society"}
            </button>
          ) : null}
        </div>

        <h1 className="mt-3 break-words text-2xl font-extrabold leading-tight">
          {society?.societyName || "Society Name"}
        </h1>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1 text-xs font-semibold capitalize">
            {isPrivate ? (
              <IoLockClosedOutline size={13} />
            ) : (
              <IoEarthOutline size={13} />
            )}
            {society?.privacyType || "Society privacy"}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1 text-xs font-semibold">
            <IoPeopleOutline size={13} />
            {memberCount} member{memberCount === 1 ? "" : "s"}
          </span>
          {adminChip}
        </div>

        {society?.description && (
          <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-default-600">
            {society.description}
          </p>
        )}

        {/* Sticky pill tabs */}
        <div className="sticky top-14 z-20 -mx-4 lg:top-16 sm:-mx-6 mt-5 border-b border-default-200 bg-background/85 px-4 py-2.5 backdrop-blur-md sm:px-6">
          <div
            aria-label="Society sections"
            className="flex gap-1 rounded-full bg-default-100 p-1 lg:w-fit"
            role="tablist"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  aria-selected={active}
                  className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full min-w-0 px-1 py-2 text-xs sm:px-2 sm:text-sm lg:flex-none lg:px-6 font-bold transition active:scale-95 sm:text-sm ${
                    active
                      ? "bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 text-white shadow-sm"
                      : "text-default-600 hover:text-foreground"
                  }`}
                  role="tab"
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <span
                      className={`text-[11px] font-semibold ${
                        active ? "text-white/80" : "text-default-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab panels (only the active one mounts, as with NextUI Tabs) */}
        <div className="mt-4">
          {!canViewContent && activeTab !== "about" ? (
            <section className="rounded-2xl border border-default-200 bg-content1 px-6 py-12 text-center shadow-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-default-100 text-default-500">
                <IoLockClosedOutline size={26} />
              </span>
              <p className="mt-4 font-extrabold">This society is private</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-default-500">
                Posts, chat and members are only visible to members.
                Joining a private society is by invitation only.
              </p>
            </section>
          ) : (
            <>
          {activeTab === "posts" && (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
              <div className="min-w-0 space-y-4">
                {currentMember || isAdmin ? (
                  <CreateSocietyPost
                    currentSocietyMember={currentMember}
                    societyId={params?.id}
                  />
                ) : (
                  <section className="rounded-2xl border border-default-200 bg-content1 p-4 text-center shadow-sm">
                    <p className="text-sm text-default-500">
                      {user
                        ? "Join this society to post and comment."
                        : "Log in and join this society to post and comment."}
                    </p>
                  </section>
                )}
                <SocietyPost societyId={params?.id} />
              </div>
              <aside className="sticky top-36 hidden space-y-4 xl:block">
                <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
                  <h2 className="text-sm font-extrabold">About</h2>
                  <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-default-600">
                    {society?.description || "No description yet."}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-default-500">
                    <IoPeopleOutline size={14} /> {memberCount} member
                    {memberCount === 1 ? "" : "s"} ·{" "}
                    <span className="capitalize">
                      {society?.privacyType || "Public"}
                    </span>
                  </p>
                </section>
                <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold">Members</h2>
                    <button
                      className="text-xs font-bold text-sky-600 hover:underline dark:text-sky-400"
                      type="button"
                      onClick={() => setActiveTab("members")}
                    >
                      See all
                    </button>
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {members.slice(0, 6).map((member: any) => (
                      <li
                        key={member?._id}
                        className="flex min-w-0 items-center gap-2.5"
                      >
                        <Avatar
                          className="h-8 w-8 shrink-0"
                          name={member?.userId?.username}
                          src={member?.userId?.profilePicture}
                        />
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold capitalize">
                          {member?.userId?.username || "Member"}
                        </span>
                        {member?.role && (
                          <span className="shrink-0 rounded-full bg-default-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-default-500">
                            {member.role}
                          </span>
                        )}
                      </li>
                    ))}
                    {members.length === 0 && (
                      <li className="text-sm text-default-500">
                        No members yet.
                      </li>
                    )}
                  </ul>
                </section>
              </aside>
            </div>
          )}

          {activeTab === "chat" && (
            <GroupChat memberCount={memberCount} societyId={params?.id} />
          )}

          {activeTab === "members" && (
            <SocietyMembers adminId={society?.admin?._id} members={members} />
          )}

          {activeTab === "about" && (
            <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
              <h2 className="text-base font-extrabold">About this society</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-default-600">
                {society?.description || "No description yet."}
              </p>

              <dl className="mt-5 space-y-3 border-t border-default-100 pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-semibold text-default-500">
                    {isPrivate ? (
                      <IoLockClosedOutline size={16} />
                    ) : (
                      <IoEarthOutline size={16} />
                    )}
                    Privacy
                  </dt>
                  <dd className="font-bold capitalize">
                    {society?.privacyType || "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 font-semibold text-default-500">
                    <IoPeopleOutline size={16} />
                    Members
                  </dt>
                  <dd className="font-bold">{memberCount}</dd>
                </div>
                {society?.createdAt && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-semibold text-default-500">Created</dt>
                    <dd className="font-bold">
                      {moment(society.createdAt).format("MMM D, YYYY")}
                    </dd>
                  </div>
                )}
                {society?.admin?._id && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 font-semibold text-default-500">
                      <FaCrown className="text-amber-500" size={14} />
                      Admin
                    </dt>
                    <dd>
                      <Link
                        className="flex items-center gap-2 font-bold capitalize hover:underline"
                        href={`/user/${society.admin._id}`}
                      >
                        <Avatar
                          className="h-6 w-6"
                          name={society.admin.username}
                          src={society.admin.profilePicture}
                        />
                        <span className="max-w-[180px] truncate">
                          {society.admin.username}
                        </span>
                      </Link>
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

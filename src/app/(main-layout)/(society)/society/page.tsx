"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoChatbubblesOutline, IoPeopleOutline, IoSearchOutline } from "react-icons/io5";

import nexiosInstance from "@/src/config/nexios.instance";

import CreateSocietyModal from "./_components/_createSociety/CreateSocietyModal";

const SocietyPage = () => {
  const [societies, setSocieties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data }: any = await nexiosInstance.get("/society");
        setSocieties(data?.data ?? []);
      } catch {
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = societies.filter((s) =>
    s.societyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-default-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold">Societies</h1>
          <CreateSocietyModal />
        </div>
        <label className="mt-3 flex items-center gap-2 rounded-full bg-default-100 px-4 py-2.5 focus-within:ring-2 ring-sky-500">
          <IoSearchOutline className="text-default-500 shrink-0" size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search societies..."
            className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-default-500"
          />
        </label>
      </header>

      {loading ? (
        <div className="animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-3 px-4 py-4 border-b border-default-100">
              <div className="w-14 h-14 rounded-2xl bg-default-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/2 rounded bg-default-200" />
                <div className="h-3 w-3/4 rounded bg-default-200" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center px-8 pt-16">
          <p className="text-4xl">👥</p>
          <h2 className="text-xl font-extrabold mt-3">No societies found</h2>
          <p className="text-default-500 mt-1">Try another search, or create your own.</p>
        </div>
      ) : (
        <ul>
          {filtered.map((society) => (
            <li key={society._id}>
              <Link
                href={`/society/${society._id}`}
                className="flex gap-3 px-4 py-4 border-b border-default-100 hover:bg-default-50 transition"
              >
                <Avatar
                  radius="lg"
                  src={society.coverImage}
                  name={society.societyName}
                  className="w-14 h-14 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold leading-tight">{society.societyName}</p>
                  <p className="text-sm text-default-500 line-clamp-2 mt-0.5">{society.description}</p>
                  <p className="flex items-center gap-3 text-xs text-default-400 mt-1.5">
                    <span className="flex items-center gap-1">
                      <IoPeopleOutline /> {society.privacyType}
                    </span>
                    <span className="flex items-center gap-1 text-sky-500 font-semibold">
                      <IoChatbubblesOutline /> Open group chat
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SocietyPage;

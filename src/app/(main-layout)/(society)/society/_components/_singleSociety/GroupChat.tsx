"use client";

import { Avatar } from "@nextui-org/avatar";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoChatbubblesOutline, IoPaperPlane } from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { authHeaders } from "@/src/services/authHeaders";

const API = process.env.NEXT_PUBLIC_BASE_API;

/** Realtime society group chat. Opening it joins you; only members can read/send. */
export default function GroupChat({
  societyId,
  memberCount,
}: {
  societyId: string;
  memberCount?: number;
}) {
  const { user } = useUser();
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [joined, setJoined] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<string | undefined>(undefined);
  const joinedRef = useRef(false);

  const call = useCallback(async (path: string, init?: RequestInit) => {
    const res = await fetch(`${API}/society-chat/${societyId}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    });
    const data = await res.json();
    if (!data?.success) throw new Error(data?.message ?? "Chat error");
    return data.data;
  }, [societyId]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    setJoinError(null);
    (async () => {
      try {
        await call("/join", { method: "POST" });
        if (!alive) return;
        setJoined(true);
        joinedRef.current = true;
        const msgs = await call("/messages");
        if (!alive) return;
        setMessages(msgs);
        lastRef.current = msgs.at(-1)?.createdAt;
      } catch (e: any) {
        if (!alive) return;
        setJoined(false);
        setJoinError(e?.message || "Could not join the group chat");
      }
    })();
    const timer = setInterval(async () => {
      if (!lastRef.current && !joinedRef.current) return;
      try {
        const after = lastRef.current ? `?after=${encodeURIComponent(lastRef.current)}` : "";
        const msgs = await call(`/messages${after}`);
        if (alive && msgs.length) {
          setMessages((m) => [...m, ...msgs.filter((x: any) => !m.some((y) => y._id === x._id))]);
          lastRef.current = msgs.at(-1)?.createdAt;
        }
      } catch {}
    }, 3000);
    return () => { alive = false; clearInterval(timer); };
  }, [user, call, retryCount]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const body = text.trim();
    setText("");
    const optimistic = {
      _id: `temp-${Date.now()}`, text: body, createdAt: new Date().toISOString(),
      userId: { _id: user?.id, username: (user as any)?.name, profilePicture: (user as any)?.photo },
    };
    setMessages((m) => [...m, optimistic]);
    try {
      const saved = await call("/messages", { method: "POST", body: JSON.stringify({ text: body }) });
      setMessages((m) => m.map((x) => (x._id === optimistic._id ? saved : x)));
      lastRef.current = saved.createdAt;
    } catch {
      setMessages((m) => m.filter((x) => x._id !== optimistic._id));
      setText(body);
      toast.error("Message failed");
    }
  };

  if (!user) {
    return (
      <div className="rounded-2xl border border-default-200 bg-content1 px-6 py-12 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-500/15 text-sky-500">
          <IoChatbubblesOutline size={26} />
        </span>
        <p className="mt-4 font-extrabold">Group chat</p>
        <p className="mt-1 text-sm text-default-500">
          Log in to join the group chat.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[65dvh] w-full max-w-3xl min-h-[420px] lg:h-[calc(100dvh-320px)] lg:min-h-[480px] flex-col overflow-hidden rounded-2xl border border-default-200 bg-content1 shadow-sm">
      {/* Header strip */}
      <div className="flex items-center gap-2.5 border-b border-default-100 px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-500">
          <IoChatbubblesOutline size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-bold leading-tight">Group chat</p>
          <p className="truncate text-xs text-default-500">
            {memberCount !== undefined
              ? `${memberCount} member${memberCount === 1 ? "" : "s"} · Only members can read and send`
              : "Only members can read and send"}
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-default-50/60 px-4 py-3">
        {!joined && !joinError && (
          <p className="animate-pulse pt-8 text-center text-sm text-default-500">
            Joining group...
          </p>
        )}
        {!joined && joinError && (
          <div className="pt-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
              <IoChatbubblesOutline size={26} />
            </span>
            <p className="mt-4 font-extrabold">Couldn&apos;t join the chat</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-default-500">
              {joinError}
            </p>
            <button
              className="mt-4 rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white transition hover:bg-sky-600 active:scale-95"
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
            >
              Try again
            </button>
          </div>
        )}
        {joined && messages.length === 0 && (
          <div className="pt-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-500/15 text-sky-500">
              <IoChatbubblesOutline size={26} />
            </span>
            <p className="mt-4 font-extrabold">No messages yet</p>
            <p className="mt-1 text-sm text-default-500">
              Say hello to the group 👋
            </p>
          </div>
        )}
        {messages.map((m) => {
          const mine = String(m.userId?._id) === String(user.id);
          return (
            <div key={m._id} className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
              {!mine && (
                <Avatar
                  className="h-8 w-8 shrink-0"
                  name={m.userId?.username}
                  src={m.userId?.profilePicture}
                />
              )}
              <div className={`max-w-[80%] sm:max-w-[65%] ${mine ? "text-right" : ""}`}>
                {!mine && (
                  <p className="mb-0.5 text-xs font-bold capitalize text-default-600">
                    {m.userId?.username}
                  </p>
                )}
                <div
                  className={`inline-block break-words rounded-2xl px-3.5 py-2 text-left text-[15px] leading-snug ${
                    mine
                      ? "rounded-br-md bg-sky-500 text-white"
                      : "rounded-bl-md border border-default-100 bg-content1 shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
                <p className="mt-0.5 text-[11px] text-default-400">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        className="flex items-center gap-2 border-t border-default-100 bg-content1 px-3 py-2.5"
        onSubmit={send}
      >
        <input
          className="min-w-0 flex-1 rounded-full bg-default-100 px-4 py-2.5 text-[15px] outline-none transition placeholder:text-default-500 focus:ring-2 focus:ring-sky-500"
          maxLength={1000}
          disabled={!joined}
          placeholder={joined ? "Message the group..." : "Join the chat to message"}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          aria-label="Send"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white transition hover:bg-sky-600 active:scale-90 disabled:opacity-40"
          disabled={!joined || !text.trim()}
          type="submit"
        >
          <IoPaperPlane size={18} />
        </button>
      </form>
    </div>
  );
}

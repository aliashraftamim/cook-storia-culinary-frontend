"use client";

import { Avatar } from "@nextui-org/avatar";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoArrowBack, IoCheckmarkCircle, IoPaperPlane, IoSearchOutline } from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { authHeaders } from "@/src/services/authHeaders";

const API = process.env.NEXT_PUBLIC_BASE_API;

const timeLabel = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today
    ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
};

/** Twitter-style direct messages. */
export default function MessagesPage() {
  const { user, isUserLoading } = useUser();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [conversationsError, setConversationsError] = useState<string | null>(null);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<string | undefined>(undefined);

  const call = useCallback(async (path: string, init?: RequestInit) => {
    const res = await fetch(`${API}/dm${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    });
    const data = await res.json();
    if (!data?.success) throw new Error(data?.message ?? "Chat error");
    return data.data;
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      const data = await call("/conversations");
      setConversations(Array.isArray(data) ? data : []);
      setConversationsError(null);
    } catch {
      setConversationsError("Couldn't load your messages.");
    } finally {
      setLoading(false);
    }
  }, [call]);

  const retryConversations = useCallback(() => {
    setLoading(true);
    setConversationsError(null);
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (user) loadConversations();
  }, [user, loadConversations]);

  useEffect(() => {
    if (!active) return;
    let alive = true;
    lastRef.current = undefined;
    setMessages([]);
    setMessagesError(null);
    setMessagesLoading(true);
    (async () => {
      try {
        const msgs = await call(`/${active._id}/messages`);
        if (!alive) return;
        setMessages(Array.isArray(msgs) ? msgs : []);
        lastRef.current = msgs.at(-1)?.createdAt;
        loadConversations();
      } catch (e: any) {
        if (alive) setMessagesError("Couldn't load this conversation.");
      } finally {
        if (alive) setMessagesLoading(false);
      }
    })();
    const timer = setInterval(async () => {
      try {
        const after = lastRef.current ? `?after=${encodeURIComponent(lastRef.current)}` : "";
        const msgs = await call(`/${active._id}/messages${after}`);
        if (alive && msgs.length) {
          setMessages((m) => [...m, ...msgs.filter((x: any) => !m.some((y) => y._id === x._id))]);
          lastRef.current = msgs.at(-1)?.createdAt;
        }
      } catch {}
    }, 3000);
    return () => { alive = false; clearInterval(timer); };
  }, [active, call, loadConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, active]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    const body = text.trim();
    setText("");
    const optimistic = {
      _id: `temp-${Date.now()}`, text: body, sender: user?.id,
      createdAt: new Date().toISOString(),
    };
    setMessages((m) => [...m, optimistic]);
    try {
      const saved = await call(`/${active._id}/messages`, {
        method: "POST", body: JSON.stringify({ text: body }),
      });
      setMessages((m) => m.map((x) => (x._id === optimistic._id ? saved : x)));
      lastRef.current = saved.createdAt;
      loadConversations();
    } catch {
      setMessages((m) => m.filter((x) => x._id !== optimistic._id));
      setText(body);
      toast.error("Message failed");
    }
  };

  if (isUserLoading && !user) {
    return (
      <div className="animate-pulse" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 px-4 py-3.5 border-b border-default-100">
            <div className="w-12 h-12 rounded-full bg-default-200 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-1/3 rounded bg-default-200" />
              <div className="h-3 w-2/3 rounded bg-default-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="px-4 py-16 text-center">
        <p className="font-extrabold">Log in to see messages</p>
        <p className="mt-1 text-sm text-default-500">
          Your conversations live here once you&apos;re signed in.
        </p>
      </div>
    );
  }

  if (active) {
    return (
      <div className="flex flex-col h-[calc(100dvh-140px)] lg:h-[85vh]">
        <header className="flex items-center gap-3 px-4 py-3 border-b border-default-200 bg-background/80 backdrop-blur-md">
          <button onClick={() => setActive(null)} aria-label="Back" className="p-1.5 -ml-1.5 rounded-full hover:bg-default-100">
            <IoArrowBack size={20} />
          </button>
          <Avatar src={active.profilePicture} name={active.username || "Chef"} />
          <div>
            <p className="font-extrabold leading-tight flex items-center gap-1">
              {active.username || "Savoria Chef"}
              {active.isPremium && <IoCheckmarkCircle className="text-sky-500" />}
            </p>
            <p className="text-sm text-default-500 leading-tight">
              @{(active.username || "chef").replace(/\s+/g, "").toLowerCase()}
            </p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {messagesLoading ? (
            <p className="text-center text-default-500 text-sm pt-10" aria-busy="true">
              Loading messages...
            </p>
          ) : messagesError ? (
            <div className="pt-10 text-center">
              <p className="text-sm text-default-500">{messagesError}</p>
              <button
                className="mt-3 rounded-full bg-sky-500 px-4 py-1.5 text-sm font-bold text-white"
                type="button"
                onClick={() => setActive({ ...active })}
              >
                Try again
              </button>
            </div>
          ) : messages.length === 0 ? (
            <p className="text-center text-default-500 text-sm pt-10">
              No messages yet. Say hello 👋
            </p>
          ) : null}
          {messages.map((m) => {
            const mine = String(m.sender) === String(user.id);
            return (
              <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] ${mine ? "text-right" : ""}`}>
                  <div className={`inline-block rounded-2xl px-3.5 py-2 text-[15px] text-left break-words ${
                    mine ? "bg-sky-500 text-white rounded-br-md" : "bg-default-100 rounded-bl-md"
                  }`}>
                    {m.text}
                  </div>
                  <p className="text-[11px] text-default-400 mt-0.5">{timeLabel(m.createdAt)}</p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="flex items-center gap-2 border-t border-default-200 px-3 py-2.5">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start a new message"
            maxLength={1000}
            className="flex-1 rounded-full bg-default-100 px-4 py-2.5 outline-none focus:ring-2 ring-sky-500 text-[15px]"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Send"
            className="w-10 h-10 rounded-full bg-sky-500 disabled:opacity-40 text-white flex items-center justify-center transition active:scale-90"
          >
            <IoPaperPlane size={18} />
          </button>
        </form>
      </div>
    );
  }

  const filtered = conversations.filter((c) =>
    (c?.user?.username || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-default-200 px-4 py-3">
        <h1 className="text-xl font-extrabold">Messages</h1>
        <label className="mt-3 flex items-center gap-2 rounded-full bg-default-100 px-4 py-2.5 focus-within:ring-2 ring-sky-500">
          <IoSearchOutline className="text-default-500 shrink-0" size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people..."
            className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-default-500"
          />
        </label>
      </header>

      {loading ? (
        <div className="animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 px-4 py-3.5 border-b border-default-100">
              <div className="w-12 h-12 rounded-full bg-default-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-default-200" />
                <div className="h-3 w-2/3 rounded bg-default-200" />
              </div>
            </div>
          ))}
        </div>
      ) : conversationsError ? (
        <div className="px-4 py-16 text-center">
          <p className="font-extrabold">Something went wrong</p>
          <p className="mt-1 text-sm text-default-500">{conversationsError}</p>
          <button
            className="mt-4 rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white"
            type="button"
            onClick={retryConversations}
          >
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-4 py-16 text-center">
          <p className="font-extrabold">
            {search ? "No people match your search" : "No conversations yet"}
          </p>
          <p className="mt-1 text-sm text-default-500">
            {search
              ? "Try a different name."
              : "Follow a chef and start a conversation from their profile."}
          </p>
        </div>
      ) : (
        <ul>
          {filtered.map(({ user: person, lastMessage, unread }) => (
            <li key={person._id}>
              <button
                onClick={() => setActive(person)}
                className="w-full flex gap-3 px-4 py-3.5 border-b border-default-100 hover:bg-default-50 transition text-left"
              >
                <Avatar src={person?.profilePicture} name={person?.username || "Chef"} className="w-12 h-12 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="flex items-center gap-1 font-bold leading-tight">
                    <span className="truncate">{person?.username || "Savoria Chef"}</span>
                    {person?.isPremium && <IoCheckmarkCircle className="text-sky-500 shrink-0" />}
                    <span className="ml-auto text-xs text-default-400 font-normal shrink-0">
                      {timeLabel(lastMessage?.createdAt)}
                    </span>
                  </p>
                  <p className={`text-sm truncate mt-0.5 ${unread ? "font-bold" : "text-default-500"}`}>
                    {lastMessage
                      ? `${String(lastMessage.sender) === String(user.id) ? "You: " : ""}${lastMessage.text}`
                      : "Tap to start chatting"}
                  </p>
                </div>
                {unread > 0 && (
                  <span className="self-center min-w-5 h-5 px-1 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { Avatar } from "@nextui-org/avatar";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoPaperPlane } from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { authHeaders } from "@/src/services/authHeaders";

const API = process.env.NEXT_PUBLIC_BASE_API;

/** Realtime society group chat. Opening it joins you; only members can read/send. */
export default function GroupChat({ societyId }: { societyId: string }) {
  const { user } = useUser();
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [joined, setJoined] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<string | undefined>(undefined);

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
    (async () => {
      try {
        await call("/join", { method: "POST" });
        if (!alive) return;
        setJoined(true);
        const msgs = await call("/messages");
        if (!alive) return;
        setMessages(msgs);
        lastRef.current = msgs.at(-1)?.createdAt;
      } catch (e: any) {
        toast.error(e.message);
      }
    })();
    const timer = setInterval(async () => {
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
  }, [user, call]);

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

  if (!user) return <p className="p-4 text-default-500">Log in to join the group chat.</p>;

  return (
    <div className="flex flex-col h-[65vh] border border-default-200 rounded-2xl overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {!joined && <p className="text-default-500 text-sm">Joining group...</p>}
        {joined && messages.length === 0 && (
          <p className="text-default-500 text-sm text-center pt-8">
            No messages yet. Say hello to the group 👋
          </p>
        )}
        {messages.map((m) => {
          const mine = String(m.userId?._id) === String(user.id);
          return (
            <div key={m._id} className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
              {!mine && <Avatar size="sm" src={m.userId?.profilePicture} name={m.userId?.username} className="shrink-0" />}
              <div className={`max-w-[75%] ${mine ? "text-right" : ""}`}>
                {!mine && <p className="text-xs font-bold mb-0.5">{m.userId?.username}</p>}
                <div className={`inline-block rounded-2xl px-3.5 py-2 text-[15px] text-left break-words ${
                  mine ? "bg-sky-500 text-white rounded-br-md" : "bg-default-100 rounded-bl-md"
                }`}>
                  {m.text}
                </div>
                <p className="text-[11px] text-default-400 mt-0.5">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </p>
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
          placeholder="Message the group..."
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

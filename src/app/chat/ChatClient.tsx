"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import io, { Socket } from "socket.io-client";
import { Send, UserPlus, ArrowLeft } from "lucide-react";

interface Message {
  userId: string;
  message: string;
}

interface Partner {
  userId: string;
  name: string;
  email: string;
}

interface User {
  id: string;
  name?: string | null;
  email?: string | null;
}

export default function ChatClient({ user }: { user: User }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get("targetUserId");

  const [socket, setSocket] = useState<Socket | null>(null);
  const [chatState, setChatState] = useState<"connecting" | "waiting" | "matched" | "left">("connecting");
  const [partner, setPartner] = useState<Partner | null>(null);
  const [room, setRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [saved, setSaved] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user.id) return;

    const socketInstance = io({
      auth: {
        userId: user.id,
        name: user.name,
        email: user.email,
        targetUserId
      }
    });

    setSocket(socketInstance);

    socketInstance.on("connect", () => {
      setChatState("connecting");
    });

    socketInstance.on("waiting", () => {
      setChatState("waiting");
    });

    socketInstance.on("matched", (data: { partner: Partner; room: string }) => {
      setPartner(data.partner);
      setRoom(data.room);
      setChatState("matched");
    });

    socketInstance.on("message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socketInstance.on("partner-disconnected", () => {
      setChatState("left");
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [user.id, user.name, user.email, targetUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket || !room) return;
    socket.emit("send-message", { room, message: input });
    setInput("");
  };

  const handleSaveUser = async () => {
    if (!partner) return;
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ savedUserId: partner.userId })
      });
      if (res.ok) {
        setSaved(true);
      }
    } catch {
      // Ignored
    }
  };

  const handleExit = () => {
    if (socket) {
      socket.emit("exit-chat");
      socket.disconnect();
    }
    router.push("/");
  };

  if (chatState === "connecting") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-black text-center p-6">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">CONNECTING...</span>
      </div>
    );
  }

  if (chatState === "waiting") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-black text-center p-6">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">FINDING A MATCH</span>
        <span className="text-xs text-zinc-600 uppercase tracking-wider mb-8">
          {targetUserId ? "waiting for saved connection..." : "waiting in queue..."}
        </span>
        <button
          onClick={handleExit}
          className="border border-zinc-800 bg-zinc-950 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white rounded-sm cursor-pointer"
        >
          Cancel
        </button>
      </div>
    );
  }

  if (chatState === "left") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-black text-center p-6">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">CHAT ENDED</span>
        <p className="text-xs text-zinc-600 uppercase tracking-wider mb-8">Your partner has left the chat.</p>
        <button
          onClick={handleExit}
          className="bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-zinc-200 rounded-sm cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-black">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handleExit}
            className="border border-zinc-800 p-2 text-zinc-400 hover:text-white rounded-sm cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex flex-col">
            <span className="text-sm font-bold uppercase tracking-wider text-white">{partner?.name}</span>
            <span className="text-xs text-zinc-500">{partner?.email}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {partner && (
            <button
              onClick={handleSaveUser}
              disabled={saved}
              className={`flex items-center gap-2 border px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm ${
                saved
                  ? "border-zinc-800 bg-zinc-950 text-zinc-600 cursor-default"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white hover:border-zinc-700 cursor-pointer"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              {saved ? "Saved" : "Save User"}
            </button>
          )}
          <button
            onClick={handleExit}
            className="border border-zinc-800 bg-zinc-950 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-500 hover:bg-red-950 hover:text-white rounded-sm cursor-pointer"
          >
            Exit Chat
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-5xl w-full mx-auto">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-xs uppercase tracking-wider text-zinc-600">
            Connected. Say hello to start the conversation.
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.userId === user.id;
            return (
              <div key={index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-md px-4 py-2.5 text-sm rounded-sm ${
                    isMe ? "bg-zinc-100 text-zinc-950 font-medium" : "bg-zinc-900 text-zinc-200 border border-zinc-800"
                  }`}
                >
                  {msg.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-zinc-800 bg-zinc-950 px-6 py-4">
        <form onSubmit={handleSendMessage} className="mx-auto flex max-w-5xl gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 placeholder-zinc-600 outline-hidden focus:border-zinc-700 rounded-sm"
          />
          <button
            type="submit"
            className="bg-white p-3 text-black hover:bg-zinc-200 rounded-sm cursor-pointer"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
}

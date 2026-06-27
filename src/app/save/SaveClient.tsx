"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageSquare, Trash2, Users } from "lucide-react";

interface SavedUser {
  id: string;
  name: string;
  email: string;
}

export default function SaveClient() {
  const router = useRouter();
  const [savedUsers, setSavedUsers] = useState<SavedUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedUsers = async () => {
      try {
        const res = await fetch("/api/save");
        if (res.ok) {
          const data = await res.json();
          setSavedUsers(data);
        }
      } catch {
        // Ignored
      } finally {
        setLoading(false);
      }
    };

    fetchSavedUsers();
  }, []);

  const handleStartChat = (userId: string) => {
    router.push(`/chat?targetUserId=${userId}`);
  };

  const handleRemoveUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/save?savedUserId=${userId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setSavedUsers((prev) => prev.filter((user) => user.id !== userId));
      }
    } catch {
      // Ignored
    }
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-black">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">LOADING...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center p-6 bg-black">
      <div className="w-full max-w-2xl mt-8">
        <div className="mb-8 flex items-center justify-between border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-wider text-white">Saved</h1>
            <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">direct matchmaking index</p>
          </div>
          <div className="border border-zinc-800 p-2.5 text-zinc-400 rounded-sm">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {savedUsers.length === 0 ? (
          <div className="border border-dashed border-zinc-850 p-12 text-center rounded-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-1">No connections saved</p>
            <p className="text-xs text-zinc-600 uppercase tracking-wider">Save partners inside active chats to list them here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between border border-zinc-800 bg-zinc-950 p-5 rounded-sm"
              >
                <div className="flex flex-col text-left">
                  <span className="text-sm font-bold uppercase tracking-wider text-white">{user.name}</span>
                  <span className="text-xs text-zinc-500 mt-1">{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStartChat(user.id)}
                    className="flex items-center gap-1.5 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-black hover:bg-zinc-200 rounded-sm cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Start Chat
                  </button>
                  <button
                    onClick={() => handleRemoveUser(user.id)}
                    className="flex items-center justify-center border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-red-500 hover:border-red-950 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

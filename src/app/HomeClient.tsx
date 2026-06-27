"use client";

import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MessageSquare, LogOut } from "lucide-react";
import { Session } from "next-auth";

export default function HomeClient({ session }: { session: Session | null }) {
  const router = useRouter();

  if (!session?.user) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 bg-black">
        <div className="w-full max-w-md border border-zinc-800 bg-zinc-950 p-8 rounded-sm">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-black uppercase tracking-widest text-white mb-2">ReLink</h1>
            <p className="text-xs tracking-wider text-zinc-500 uppercase">Google authentication required</p>
          </div>

          <button
            onClick={() => signIn("google")}
            className="w-full flex items-center justify-center gap-3 bg-white py-3 text-sm font-bold uppercase tracking-wider text-black hover:bg-zinc-200 rounded-sm cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#000000"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#000000"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#000000"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#000000"
              />
            </svg>
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 bg-black">
      <div className="w-full max-w-md flex flex-col items-center space-y-12">
        <div className="w-full border border-zinc-800 bg-zinc-950 p-6 flex items-center justify-between rounded-sm">
          <div className="flex flex-col text-left">
            <span className="text-sm font-bold uppercase tracking-wider text-white">{session.user.name}</span>
            <span className="text-xs text-zinc-500 mt-1">{session.user.email}</span>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-sm cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        <div className="flex flex-col items-center space-y-6 w-full">
          <button
            onClick={() => router.push("/chat")}
            className="w-full max-w-xs flex items-center justify-center gap-3 bg-white py-4 text-md font-black uppercase tracking-widest text-black hover:bg-zinc-200 rounded-sm cursor-pointer"
          >
            <MessageSquare className="h-5 w-5" />
            Start Chat
          </button>
          <span className="text-xs tracking-wider text-zinc-500 uppercase">anonymous queue match</span>
        </div>
      </div>
    </div>
  );
}

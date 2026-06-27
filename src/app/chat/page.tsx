import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ChatClient from "./ChatClient";
import { Suspense } from "react";

export default async function ChatPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/");
  }

  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col items-center justify-center bg-black text-center p-6">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">LOADING CHAT...</span>
        </div>
      }
    >
      <ChatClient user={session.user} />
    </Suspense>
  );
}

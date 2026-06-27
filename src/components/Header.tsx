"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  if (pathname === "/chat") return null;

  return (
    <header className="border-b border-zinc-800 bg-black px-6 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight text-white cursor-pointer">
          ReLink
        </Link>
        <nav className="flex gap-6">
          <Link href="/" className="text-sm font-medium text-zinc-400 hover:text-white cursor-pointer">
            Home
          </Link>
          <Link href="/save" className="text-sm font-medium text-zinc-400 hover:text-white cursor-pointer">
            Save
          </Link>
        </nav>
      </div>
    </header>
  );
}

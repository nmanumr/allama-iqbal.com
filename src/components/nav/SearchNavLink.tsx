"use client";

import clsx from "clsx";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { MagnifyingGlassIcon as MagnifyingGlassSolidIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function useIsSearchPage() {
  return usePathname()?.startsWith("/search") ?? false;
}

/** Icon-only nav item: outline when idle; filled with a dot under it on the current page. The dot is
 * absolutely placed so the icon stays centred, level with plain icon buttons beside it. */
export function NavIconContent({ active }: { active: boolean }) {
  const Icon = active ? MagnifyingGlassSolidIcon : MagnifyingGlassIcon;
  return (
    <>
      <Icon aria-hidden className="size-6" strokeWidth={1.7} />
      <span aria-hidden className={clsx("absolute bottom-1 size-1 rounded-full", active && "bg-gray-900")} />
    </>
  );
}

export default function SearchNavLink() {
  const active = useIsSearchPage();

  return (
    <Link
      href="/search"
      aria-label="تلاش"
      title="تلاش"
      aria-current={active ? "page" : undefined}
      className={clsx(
        "relative flex size-11 shrink-0 items-center justify-center rounded-[10px] hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:outline-hidden",
        active ? "text-gray-900" : "text-gray-500",
      )}
    >
      <NavIconContent active={active} />
    </Link>
  );
}

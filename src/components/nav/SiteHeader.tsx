import clsx from "clsx";

import Link from "next/link";

import SearchNavLink from "./SearchNavLink";

/**
 * The site bar: the site name (home link) and the primary nav, on every screen size.
 */
export default function SiteHeader({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  return (
    <header
      dir="rtl"
      className={clsx("border-b border-gray-200 bg-white font-mehr-nastaliq", hideOnMobile && "hidden md:block")}
    >
      <div className="safe-px mx-auto flex min-h-14 max-w-6xl items-center gap-4 py-2 md:min-h-16">
        {/* Nastaliq swashes overhang the glyph box; the padding keeps them clear of the edge. */}
        <Link
          href="/"
          className="-mx-2 flex-1 whitespace-nowrap rounded-md px-2 text-xl leading-[1.8] text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
        >
          کلیاتِ اقبال
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <SearchNavLink />
        </nav>
      </div>
    </header>
  );
}

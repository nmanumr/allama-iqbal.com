import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Metadata } from "next";
import Link from "next/link";

import SiteHeader from "@/components/nav/SiteHeader";
import { SEARCH_PAGE_COLUMN, SEARCH_PLACEHOLDER } from "@/components/searchField";

import indexItems from "../assets/new-index.json";
import BookTimeline, { TimelineBook } from "./BookTimeline";

// Publication order; `sort` is stable, so books from the same year keep their index order.
const books: TimelineBook[] = indexItems
  .map((book) => ({
    id: book.id,
    href: `/${book.slug}`,
    name: book.name,
    en: book.nameAlt?.en,
    year: book.year,
    language: book.language as TimelineBook["language"],
    poemCount: book.sections.reduce((sum, section) => sum + section.poems.length, 0),
  }))
  .sort((a, b) => Number(a.year) - Number(b.year));

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className={`${SEARCH_PAGE_COLUMN} pb-10`} dir="rtl">
        {/* The site bar already shows the name; keep the heading for screen readers and search engines. */}
        <h1 className="sr-only">کلیاتِ اقبال</h1>

        <Link
          href="/search"
          className="flex items-center gap-3 rounded-xl border border-gray-200 px-3.5 py-2 text-gray-500 hover:border-gray-300 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:outline-hidden sm:px-4"
        >
          <MagnifyingGlassIcon aria-hidden className="size-5 shrink-0" strokeWidth={1.7} />
          <span className="inline-block translate-y-[0.2em] text-base leading-[1.8]">{SEARCH_PLACEHOLDER}</span>
        </Link>

        <BookTimeline books={books} />
      </main>
    </>
  );
}

export const metadata: Metadata = {
  title: "Allama Iqbal's Literary Works - Complete Collection",
  description:
    "Explore the complete collection of Allama Iqbal's literary masterpieces, including poetry, prose, and philosophical works. Access his books, translated versions, and more.",
};

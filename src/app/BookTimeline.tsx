"use client";

import clsx from "clsx";
import { useState } from "react";

import Link from "next/link";

/** Mehr inks ~0.2em above its line box's centre; this lowers Urdu words to sit level with what's beside them. */
const NUDGE = "inline-block translate-y-[0.2em]";

const FOCUS_RING = "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gray-400";

export interface TimelineBook {
  id: string;
  href: string;
  name: string;
  en?: string;
  year: string;
  language: "ur" | "fa";
  poemCount: number;
}

type Filter = "all" | TimelineBook["language"];

const LANGUAGE_LABEL: Record<TimelineBook["language"], string> = { ur: "اردو", fa: "فارسی" };

function LanguagePill({ language }: { language: TimelineBook["language"] }) {
  return (
    <span
      className={clsx(
        "shrink-0 rounded-full px-2.5 text-[13px] leading-loose",
        language === "ur" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600",
      )}
    >
      <span className={NUDGE}>{LANGUAGE_LABEL[language]}</span>
    </span>
  );
}

/**
 * Every book in publication order, with a filter for Urdu or Persian. A year shared with the row above
 * is greyed out so each year reads once.
 */
export default function BookTimeline({ books }: { books: TimelineBook[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "سب", count: books.length },
    { id: "ur", label: LANGUAGE_LABEL.ur, count: books.filter((b) => b.language === "ur").length },
    { id: "fa", label: LANGUAGE_LABEL.fa, count: books.filter((b) => b.language === "fa").length },
  ];

  const shown = books.filter((b) => filter === "all" || b.language === filter);
  const years = books.map((b) => b.year);

  return (
    <>
      <div className="mt-7 flex items-center justify-between gap-4 sm:mt-10">
        <div
          role="group"
          aria-label="زبان"
          className="grid flex-1 grid-cols-3 gap-0.5 rounded-xl bg-gray-100 p-[3px] sm:flex sm:flex-none"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={clsx(
                  "flex min-h-10 items-center justify-center rounded-[9px] px-3.5 text-[15px] leading-[1.8]",
                  FOCUS_RING,
                  active ? "bg-white text-gray-900 shadow-xs" : "text-gray-600 hover:text-gray-900",
                )}
              >
                {/* Label and count share a baseline; the pair is nudged together (see NUDGE). */}
                <span className="inline-flex translate-y-[0.2em] items-baseline gap-1.5">
                  <span>{tab.label}</span>
                  <span className="font-serif-en text-xs leading-none text-gray-500 tabular-nums">{tab.count}</span>
                </span>
              </button>
            );
          })}
        </div>
        {years.length > 0 && (
          <span dir="ltr" className="hidden font-serif-en text-[13px] text-gray-500 sm:block">
            {years[0]} – {years[years.length - 1]}
          </span>
        )}
      </div>

      <ol className="mt-4 border-t border-gray-200">
        {shown.map((book, i) => {
          const repeatYear = i > 0 && shown[i - 1].year === book.year;
          return (
            <li key={book.id} className="border-b border-gray-100">
              <Link
                href={book.href}
                className={clsx(
                  "-mx-3 flex flex-col rounded-xl px-3 py-3.5 hover:bg-gray-50 sm:flex-row sm:items-start sm:gap-6 sm:py-4",
                  FOCUS_RING,
                )}
              >
                {/* Phones: year and language on one line above the title. */}
                <span className="flex items-center justify-between gap-3 sm:contents">
                  <span
                    dir="ltr"
                    className={clsx(
                      "font-serif-en text-sm font-medium text-gray-900 tabular-nums sm:w-[52px] sm:shrink-0 sm:pt-3 sm:text-[17px] sm:leading-5",
                      // Desktop has a year column, so a repeat fades; phones keep it beside the pill.
                      repeatYear && "sm:text-gray-300",
                    )}
                  >
                    {book.year}
                  </span>
                  <span className="sm:hidden">
                    <LanguagePill language={book.language} />
                  </span>
                </span>

                <span className="mt-0.5 flex min-w-0 flex-1 flex-col sm:mt-0">
                  <span className="text-[23px] leading-[1.8] text-gray-900 sm:text-[26px]">{book.name}</span>
                  <span
                    dir="ltr"
                    className="text-right font-serif-en text-sm leading-snug text-gray-600 sm:text-[15px]"
                  >
                    {book.en}
                    <span className="sm:hidden">
                      {book.en && " · "}
                      {book.poemCount} poems
                    </span>
                  </span>
                </span>

                <span className="hidden shrink-0 items-center gap-3 pt-2.5 sm:flex">
                  <span dir="ltr" className="font-serif-en text-[13px] text-gray-500 tabular-nums">
                    {book.poemCount} poems
                  </span>
                  <LanguagePill language={book.language} />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}

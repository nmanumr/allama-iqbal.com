import { Fragment } from "react";

import { ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

import SearchNavLink from "@/components/nav/SearchNavLink";

import { AdjacentButton, type AdjacentPreview } from "./AdjacentNav";
import { TranslationSettings, type TranslationSettingsInfo } from "./TranslationSettings";

type Crumb = { label: string; href?: string };

const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400";

/** `›` reads in the direction of travel for RTL text, so it needs no mirroring. */
function Separator() {
  return (
    <li aria-hidden className="text-gray-400">
      ›
    </li>
  );
}

/** Desktop reading bar: where you are, where you can go, and the translation toggle. Sticks while reading. */
export function ReadingBar({
  crumbs,
  position,
  prev,
  next,
  translation,
}: {
  crumbs: Crumb[];
  position: { index: number; total: number };
  prev: AdjacentPreview | null;
  next: AdjacentPreview | null;
  translation: TranslationSettingsInfo;
}) {
  return (
    <div dir="rtl" className="sticky top-0 z-30 hidden border-b border-gray-200 bg-gray-50 font-mehr-nastaliq md:block">
      <div className="safe-px mx-auto flex min-h-14 max-w-6xl items-center gap-4 py-1">
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          {/* Padding + equal negative margin: `overflow-hidden` would otherwise shave the first and last swashes. */}
          <ol className="-mx-2.5 flex items-center gap-2 overflow-hidden whitespace-nowrap px-2.5 py-0.5 text-[15px] leading-[1.8]">
            {crumbs.map((crumb, i) => (
              <Fragment key={i}>
                {i > 0 && <Separator />}
                {crumb.href ? (
                  <li>
                    <Link href={crumb.href} className={`rounded text-gray-700 hover:text-gray-900 ${FOCUS_RING}`}>
                      {crumb.label}
                    </Link>
                  </li>
                ) : (
                  <li aria-current="page" className="-mx-2 min-w-0 truncate px-2 text-gray-900">
                    {crumb.label}
                  </li>
                )}
              </Fragment>
            ))}
          </ol>
        </nav>
        <div className="flex items-center gap-0.5">
          {position.index >= 0 && (
            // Mehr inks ~0.2em above the line box's centre, so its words get nudged level with the icons.
            // The Latin digits use the sans font with normal metrics and stay put.
            <span className="ms-2 flex items-center gap-1 whitespace-nowrap text-[13px] leading-[1.8] text-gray-500">
              <span className="inline-block translate-y-[0.2em]">نظم</span>
              <span className="font-serif-en text-xs tabular-nums">{position.index + 1}</span>
              <span className="inline-block translate-y-[0.2em]">از</span>
              <span className="font-serif-en text-xs tabular-nums">{position.total}</span>
            </span>
          )}
          <AdjacentButton poem={prev} direction="prev" />
          <AdjacentButton poem={next} direction="next" />
          <span aria-hidden className="mx-1.5 h-5 w-px bg-gray-300" />
          <TranslationSettings info={translation} variant="popover" />
        </div>
      </div>
    </div>
  );
}

/** Mobile poem header: back to the book, the poem's title and trail, search, and the translation toggle. */
export function MobilePoemHeader({
  backHref,
  backLabel,
  title,
  crumbs,
  translation,
}: {
  backHref: string;
  backLabel: string;
  title?: string;
  crumbs: Crumb[];
  translation: TranslationSettingsInfo;
}) {
  return (
    <header
      dir="rtl"
      className="sticky top-0 z-30 border-b border-gray-200 bg-gray-50 pt-[env(safe-area-inset-top)] font-mehr-nastaliq md:hidden"
    >
      <div className="flex min-h-16 items-center gap-1 py-1.5 pl-[max(0.25rem,env(safe-area-inset-left))] pr-[max(0.25rem,env(safe-area-inset-right))]">
        <Link
          href={backHref}
          aria-label={backLabel}
          className={`flex size-11 shrink-0 items-center justify-center rounded-lg text-gray-700 ${FOCUS_RING}`}
        >
          <ChevronRightIcon aria-hidden className="size-[22px]" strokeWidth={1.8} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          {title && <span className="-mx-2 truncate px-2 text-base leading-[1.8] text-gray-900">{title}</span>}
          <nav aria-label="Breadcrumb">
            <ol className="-mx-2 flex items-center gap-1.5 overflow-hidden whitespace-nowrap px-2 text-[13px] leading-[1.8]">
              {crumbs.map((crumb, i) => (
                <Fragment key={i}>
                  {i > 0 && <Separator />}
                  <li className={i === crumbs.length - 1 ? "-mx-2 min-w-0 truncate px-2" : undefined}>
                    <Link href={crumb.href!} className={`rounded text-gray-600 ${FOCUS_RING}`}>
                      {crumb.label}
                    </Link>
                  </li>
                </Fragment>
              ))}
            </ol>
          </nav>
        </div>
        <SearchNavLink />
        <TranslationSettings info={translation} variant="sheet" />
      </div>
    </header>
  );
}

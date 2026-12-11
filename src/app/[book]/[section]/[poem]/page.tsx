import { Suspense } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import { Metadata } from "next";
import Link from "next/link";

import type PoemType from "@/assets/content/armaghan-e-hijaz/01/01.json";
import PatchLocationHash from "@/components/PatchLocationHash";
import SiteHeader from "@/components/nav/SiteHeader";
import { findAdjacentPoems, findPoemPosition } from "@/utils/books";

import { MobilePoemHeader, ReadingBar } from "./ReadingNav";
import { TranslationSettingsProvider } from "./TranslationSettings";
import { SizeProvider, Stanza } from "./components";

type Props = {
  params: Promise<{ book: string; section: string; poem: string }>;
};

export default async function Poem({ params }: Props) {
  const { book, section, poem: poemId } = await params;

  const poem = await import(`../../../../assets/content/${book}/${section}/${poemId}.json`).then(
    (m) => m.default as typeof PoemType,
  );

  const { next, prev } = findAdjacentPoems(book, section, poemId);
  const position = findPoemPosition(book, section, poemId);

  const bookHref = `/${poem.bookId}`;
  const sectionHref = poem.sectionId ? `/${poem.bookId}#${poem.sectionId}` : bookHref;
  const trail = [
    { label: poem.bookName, href: bookHref },
    ...(poem.sectionName ? [{ label: poem.sectionName, href: sectionHref }] : []),
  ];
  const adjacent = (p: typeof next) => p && { href: `/${p.book.slug}/${p.section.slug}/${p.slug}`, name: p.name };

  return (
    <TranslationSettingsProvider>
      <Suspense fallback={null}>
        <PatchLocationHash />
      </Suspense>
      {/* One wrapper for bars + poem: `position: sticky` only holds within its parent, and <body> is just
          one viewport tall (h-full), so the bars would scroll away after the first screen without it. */}
      <div>
        <SiteHeader hideOnMobile />
        <ReadingBar
          crumbs={[{ label: "کتب", href: "/" }, ...trail, { label: poem.name || poem.bookName }]}
          position={position}
          prev={adjacent(prev)}
          next={adjacent(next)}
        />
        <MobilePoemHeader
          backHref={sectionHref}
          backLabel={`${poem.bookName} پر واپس`}
          title={poem.name}
          crumbs={trail}
        />
        <div className="px-4 py-10 text-center font-nastaliq leading-[2] sm:px-6 md:px-4 lg:px-12" dir="rtl">
          <div
            dir="rtl"
            className="mx-auto mb-10 w-full max-w-6xl whitespace-pre-wrap text-center font-nastaliq leading-[2]"
          >
            {poem.name && <h1 className="text-4xl font-normal leading-[2]">{poem.name}</h1>}
            {(poem as any)["name-ur"] && (
              <div dir="rtl" className="leading-[2.2]">
                {(poem as any)["name-ur"]}
              </div>
            )}
            {poem["name-en"] && <div dir="ltr">{poem["name-en"]}</div>}
          </div>

          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center font-nastaliq leading-[2.2] @container">
            {poem.Para.map((para) => (
              <SizeProvider key={para.id}>
                <Stanza para={para} />
              </SizeProvider>
            ))}
          </div>

          {(poem as { credits?: string }).credits && (
            <div dir="ltr" className="mx-auto my-2 w-full max-w-6xl px-4 py-2 text-start text-sm text-gray-600">
              {(poem as { credits?: string }).credits}
            </div>
          )}

          <div className="mx-auto mt-24 flex w-full max-w-6xl justify-between gap-x-10 px-4 pb-10 font-nastaliq leading-[1.8] sm:grid-cols-2">
            {/* Same order as the reading bar: in RTL, previous sits on the right and next on the left. */}
            {prev ? (
              <Link
                href={`/${prev.book.slug}/${prev.section.slug}/${prev.slug}`}
                aria-label={`پچھلی نظم: ${prev.name}`}
                className="hidden items-center justify-start gap-x-4 pe-10 text-start text-xl md:flex"
              >
                <ChevronRightIcon aria-hidden className="relative -bottom-4 size-8 shrink-0" />
                <div className="space-y-4 text-lg">
                  <div className="text-xs">{[prev.book.name, prev.section.name].filter(Boolean).join(" › ")}</div>
                  <div>{prev.name}</div>
                </div>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={`/${next.book.slug}/${next.section.slug}/${next.slug}`}
                aria-label={`اگلی نظم: ${next.name}`}
                className="ms-auto flex items-center justify-end gap-x-4 ps-10 text-end text-xl"
              >
                <div className="space-y-4 text-lg">
                  <div className="text-xs">{[next.book.name, next.section.name].filter(Boolean).join(" › ")}</div>
                  <div>{next.name}</div>
                </div>
                <ChevronLeftIcon aria-hidden className="relative -bottom-4 size-8 shrink-0" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </TranslationSettingsProvider>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { book, section, poem: poemId } = await params;

  const poem = await import(`../../../../assets/content/${book}/${section}/${poemId}.json`).then(
    (m) => m.default as typeof PoemType,
  );

  const description = `Explore the profound words of Allama Iqbal in '${poem?.name}' from his book '${poem.bookName}'. Dive deep into his philosophical and poetic genius.`;
  const title = `${poem?.name} - ${poem.bookName}`;

  return {
    title: `${title} | allama-iqbal.com`,
    openGraph: {
      type: "article",
      title,
      description,
      siteName: "Iqbal's Poetry",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
    authors: { name: "Allama Iqbal" },
    keywords: `Iqbal, Poetry, ${poem.bookName}, ${poem?.name}, Allama Iqbal Poems, Urdu Poetry, Persian Poetry`,
    description,
  };
}

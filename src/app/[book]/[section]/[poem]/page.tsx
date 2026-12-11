import { Suspense } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import { Metadata } from "next";
import Link from "next/link";

import PatchLocationHash from "@/components/PatchLocationHash";
import SiteHeader from "@/components/nav/SiteHeader";
import { findAdjacentPoems, findPoemEntry, findPoemPosition } from "@/utils/books";
import { firstLine, firstText, loadPoem } from "@/utils/poem-content";

import type { AdjacentPreview } from "./AdjacentNav";
import { MobilePoemHeader, ReadingBar } from "./ReadingNav";
import { type TranslationSettingsInfo, TranslationSettingsProvider } from "./TranslationSettings";
import { SizeProvider, Stanza } from "./components";

type Props = {
  params: Promise<{ book: string; section: string; poem: string }>;
};

type AdjacentPoem = ReturnType<typeof findAdjacentPoems>["next"];

/** "حصہ اول ــ 1905 تک" → "حصہ اول": the date range is too long for a chip. */
function shortSectionName(name: string) {
  return name.split("ــ")[0].trim();
}

/** Ghazals have no title in their content file; the index names them by their opening misra. */
function displayName(bookId: string, sectionId: string, poemId: string, title: string) {
  return title || findPoemEntry(bookId, sectionId, poemId)?.poem.name || "";
}

/** Everything the previous/next preview card shows, read from the index and the neighbour's content. */
async function toPreview(
  p: AdjacentPoem | null,
  current: { book: string; section: string },
): Promise<AdjacentPreview | null> {
  if (!p) return null;

  const content = await loadPoem(p.book.id, p.section.id, p.id);
  const untitled = !content.name;
  const nameAlt = p.nameAlt as { en?: string; romanized?: string } | undefined;
  const sectionName = p.section.name as string | null | undefined;

  const crossing =
    p.book.id !== current.book
      ? { label: "نئی کتاب", name: p.book.name }
      : p.section.id !== current.section && sectionName
        ? { label: "نیا حصہ", name: shortSectionName(sectionName) }
        : undefined;

  return {
    href: `/${p.book.slug}/${p.section.slug}/${p.slug}`,
    name: p.name,
    kind: untitled ? (sectionName?.includes("رباعیات") ? "رباعی" : "غزل") : "نظم",
    en: untitled ? undefined : nameAlt?.en,
    couplet: untitled
      ? firstText(content, "Original")
          ?.split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 2)
      : undefined,
    romanized: untitled ? nameAlt?.romanized : undefined,
    position: findPoemPosition(p.book.id, p.section.id, p.id),
    crossing,
  };
}

export default async function Poem({ params }: Props) {
  const { book, section, poem: poemId } = await params;

  const poem = await loadPoem(book, section, poemId);

  const { next, prev } = findAdjacentPoems(book, section, poemId);
  const position = findPoemPosition(book, section, poemId);
  const current = { book, section };
  const [prevPreview, nextPreview] = await Promise.all([toPreview(prev, current), toPreview(next, current)]);
  const name = displayName(book, section, poemId, poem.name);

  const translation: TranslationSettingsInfo = {
    bookLanguage: findPoemEntry(book, section, poemId)?.book.language ?? "ur",
    urduSample: firstLine(firstText(poem, "Urdu")),
    englishSample: firstLine(firstText(poem, "English")),
  };

  const bookHref = `/${poem.bookId}`;
  const sectionHref = poem.sectionId ? `/${poem.bookId}#${poem.sectionId}` : bookHref;
  const trail = [
    { label: poem.bookName, href: bookHref },
    ...(poem.sectionName ? [{ label: poem.sectionName, href: sectionHref }] : []),
  ];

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
          crumbs={[{ label: "کتب", href: "/" }, ...trail, { label: name || poem.bookName }]}
          position={position}
          prev={prevPreview}
          next={nextPreview}
          translation={translation}
        />
        <MobilePoemHeader
          backHref={sectionHref}
          backLabel={`${poem.bookName} پر واپس`}
          title={name}
          crumbs={trail}
          translation={translation}
        />
        <div className="px-4 py-10 text-center font-nastaliq leading-loose sm:px-6 md:px-4 lg:px-12" dir="rtl">
          <div
            dir="rtl"
            className="mx-auto mb-10 w-full max-w-6xl text-center font-nastaliq leading-loose whitespace-pre-wrap"
          >
            {poem.name && <h1 className="text-4xl leading-loose font-normal">{poem.name}</h1>}
            {(poem as any)["name-ur"] && (
              <div dir="rtl" className="leading-[2.2]">
                {(poem as any)["name-ur"]}
              </div>
            )}
            {poem["name-en"] && (
              <div dir="ltr" className="font-serif-en">
                {poem["name-en"]}
              </div>
            )}
          </div>

          <div className="@container mx-auto flex w-full max-w-6xl flex-col items-center justify-center font-nastaliq leading-[2.2]">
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

  const poem = await loadPoem(book, section, poemId);
  const name = displayName(book, section, poemId, poem.name);

  const description = `Explore the profound words of Allama Iqbal in '${name}' from his book '${poem.bookName}'. Dive deep into his philosophical and poetic genius.`;
  const title = `${name} - ${poem.bookName}`;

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
    keywords: `Iqbal, Poetry, ${poem.bookName}, ${name}, Allama Iqbal Poems, Urdu Poetry, Persian Poetry`,
    description,
  };
}

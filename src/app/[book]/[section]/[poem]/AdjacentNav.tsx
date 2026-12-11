"use client";

import clsx from "clsx";

import { PreviewCard } from "@base-ui/react/preview-card";
import { Tooltip } from "@base-ui/react/tooltip";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

/** What the card says about the poem behind a previous/next arrow. Built on the server in `page.tsx`. */
export interface AdjacentPreview {
  href: string;
  /** Title, or a ghazal's opening misra (ghazals have no title of their own). */
  name: string;
  /** "نظم", "غزل" or "رباعی": the noun in "اگلی …" / "پچھلی …". */
  kind: string;
  /** Titled poems: their English name. */
  en?: string;
  /** Untitled poems (ghazals, rubaiyat): the full opening couplet, shown in place of a title. */
  couplet?: string[];
  /** Untitled poems: the romanized opening line, standing in for the missing English name. */
  romanized?: string;
  position: { index: number; total: number };
  /** Set when the poem is in another section or book, so the jump isn't a surprise. */
  crossing?: { label: string; name: string };
}

const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400";
const ICON_BOX = "flex size-10 items-center justify-center rounded-lg";

/** Mehr inks ~0.2em above its line box's centre; this lowers Urdu words to sit level with what's beside them. */
const NUDGE = "inline-block translate-y-[0.2em]";

const POPUP_MOTION =
  "origin-[var(--transform-origin)] transition-[transform,opacity] duration-150 ease-out data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 motion-reduce:transition-none";

function Num({ children }: { children: number }) {
  return <span className="font-serif-en text-[11px] tabular-nums">{children}</span>;
}

function CardBody({ poem, direction }: { poem: AdjacentPreview; direction: "prev" | "next" }) {
  const label = `${direction === "prev" ? "پچھلی" : "اگلی"} ${poem.kind}`;

  return (
    <>
      <div className="flex items-center gap-1.5 whitespace-nowrap text-xs leading-[1.8] text-gray-500">
        <span className={NUDGE}>{label}</span>
        <span aria-hidden>·</span>
        {poem.crossing ? (
          <span className="-mx-1 max-w-[12rem] truncate rounded-full bg-emerald-50 px-2 text-emerald-700">
            <span className={NUDGE}>
              {poem.crossing.label}: {poem.crossing.name}
            </span>
          </span>
        ) : (
          poem.position.index >= 0 && (
            <span className="flex items-center gap-1">
              <Num>{poem.position.index + 1}</Num>
              <span className={NUDGE}>از</span>
              <Num>{poem.position.total}</Num>
            </span>
          )
        )}
      </div>

      {poem.couplet ? (
        <div className="mt-1 text-[17px] leading-[1.9] text-gray-900">
          {poem.couplet.map((line, i) => (
            <div key={i} className="-mx-2 truncate px-2">
              {line}
            </div>
          ))}
        </div>
      ) : (
        <div className="-mx-2 mt-0.5 truncate px-2 text-xl leading-[1.8] text-gray-900">{poem.name}</div>
      )}

      {(poem.en || poem.romanized) && (
        <div dir="ltr" className="mt-1 truncate text-right font-serif-en text-[13px] leading-snug text-gray-500">
          {poem.en ?? poem.romanized}
        </div>
      )}
    </>
  );
}

/**
 * One reading-bar arrow. With a poem behind it, hovering (or focusing) the arrow opens a preview card
 * that names the poem; the card is a link too. With none, the arrow is pale and a tooltip says why.
 * Touch screens never hover, so a tap just follows the link.
 */
export function AdjacentButton({ poem, direction }: { poem: AdjacentPreview | null; direction: "prev" | "next" }) {
  const Icon = direction === "prev" ? ChevronRightIcon : ChevronLeftIcon;
  const label = direction === "prev" ? "پچھلی نظم" : "اگلی نظم";

  if (!poem) {
    return (
      <Tooltip.Root>
        <Tooltip.Trigger
          delay={300}
          render={<span role="link" aria-disabled="true" aria-label={label} tabIndex={0} />}
          className={clsx(ICON_BOX, FOCUS_RING, "cursor-not-allowed text-gray-300")}
        >
          <Icon aria-hidden className="size-[18px]" strokeWidth={1.8} />
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner side="bottom" sideOffset={6} className="z-50">
            <Tooltip.Popup
              dir="rtl"
              className={clsx(
                // Equal padding; the nudge on the text balances Mehr's high ink (see NUDGE).
                "whitespace-nowrap rounded-lg bg-gray-900 px-3 py-[5px] font-mehr-nastaliq text-[13px] leading-[2.2] text-white",
                POPUP_MOTION,
              )}
            >
              <span className={NUDGE}>{direction === "prev" ? "یہ پہلی نظم ہے" : "یہ آخری نظم ہے"}</span>
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    );
  }

  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        delay={500}
        closeDelay={200}
        href={poem.href}
        aria-label={`${label}: ${poem.name}`}
        render={<Link href={poem.href} />}
        className={clsx(
          ICON_BOX,
          FOCUS_RING,
          "text-gray-700 hover:bg-gray-100 hover:text-gray-900 data-[popup-open]:bg-gray-200 data-[popup-open]:text-gray-900",
        )}
      >
        <Icon aria-hidden className="size-[18px]" strokeWidth={1.8} />
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        {/* Left edges line up with the arrow, so the card grows into the page rather than off it. */}
        <PreviewCard.Positioner
          side="bottom"
          align="start"
          alignOffset={-4}
          sideOffset={8}
          collisionPadding={12}
          className="z-50"
        >
          <PreviewCard.Popup
            dir="rtl"
            className={clsx(
              "w-[17rem] rounded-xl border border-gray-200 bg-white font-mehr-nastaliq shadow-[0_12px_32px_-8px_rgba(17,24,39,0.16),0_2px_6px_rgba(17,24,39,0.06)]",
              POPUP_MOTION,
            )}
          >
            <Link
              href={poem.href}
              tabIndex={-1}
              className="block rounded-xl px-4 pb-3.5 pt-3 text-right hover:bg-gray-50"
            >
              <CardBody poem={poem} direction={direction} />
            </Link>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

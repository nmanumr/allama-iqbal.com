"use client";

import clsx from "clsx";
import { useState } from "react";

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

/** The card's glide between the two arrows: same curve and length as Base UI's "animating the preview card" demo. */
const GLIDE = "duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/**
 * Old and new content slide past each other in the direction the pointer moved. The page is RTL, so moving
 * from the previous arrow (right) to the next one (left) is a leftward move.
 */
const VIEWPORT_MOTION = clsx(
  "relative h-full w-full overflow-clip rounded-[11px]",
  "[&>[data-current]]:w-[var(--popup-width)] [&>[data-previous]]:w-[var(--popup-width)]",
  "[&>*]:translate-x-0 [&>*]:opacity-100 [&>*]:transition-[transform,opacity] [&>*]:duration-[350ms,175ms] [&>*]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:[&>*]:transition-none",
  "[&[data-activation-direction~=left]>[data-current][data-starting-style]]:-translate-x-[30%] [&[data-activation-direction~=left]>[data-current][data-starting-style]]:opacity-0",
  "[&[data-activation-direction~=right]>[data-current][data-starting-style]]:translate-x-[30%] [&[data-activation-direction~=right]>[data-current][data-starting-style]]:opacity-0",
  "[&[data-activation-direction~=left]>[data-previous][data-ending-style]]:translate-x-[30%] [&[data-activation-direction~=left]>[data-previous][data-ending-style]]:opacity-0",
  "[&[data-activation-direction~=right]>[data-previous][data-ending-style]]:-translate-x-[30%] [&[data-activation-direction~=right]>[data-previous][data-ending-style]]:opacity-0",
);

type CardPayload = { poem: AdjacentPreview; direction: "prev" | "next" };
type CardHandle = PreviewCard.Handle<CardPayload>;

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
 * The reading bar's previous/next arrows. Both share one preview card, so once it is open, moving to the
 * other arrow swaps it over at once, and the card glides, resizes and slides its content across.
 */
export function AdjacentNav({ prev, next }: { prev: AdjacentPreview | null; next: AdjacentPreview | null }) {
  const [handle] = useState(() => PreviewCard.createHandle<CardPayload>());

  return (
    <>
      <AdjacentButton poem={prev} direction="prev" handle={handle} />
      <AdjacentButton poem={next} direction="next" handle={handle} />
      <AdjacentCard handle={handle} />
    </>
  );
}

/**
 * One reading-bar arrow. With a poem behind it, hovering (or focusing) the arrow opens the shared preview
 * card that names the poem; the card is a link too. With none, the arrow is pale and a tooltip says why.
 * Touch screens never hover, so a tap just follows the link.
 */
function AdjacentButton({
  poem,
  direction,
  handle,
}: {
  poem: AdjacentPreview | null;
  direction: "prev" | "next";
  handle: CardHandle;
}) {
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
    <PreviewCard.Trigger
      handle={handle}
      payload={{ poem, direction }}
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
  );
}

function AdjacentCard({ handle }: { handle: CardHandle }) {
  return (
    <PreviewCard.Root handle={handle}>
      {({ payload }) => (
        <PreviewCard.Portal>
          {/* Left edges line up with the arrow, so the card grows into the page rather than off it. */}
          <PreviewCard.Positioner
            side="bottom"
            align="start"
            alignOffset={-4}
            sideOffset={8}
            collisionPadding={12}
            className={clsx(
              "z-50 h-[var(--positioner-height)] w-[var(--positioner-width)] max-w-[var(--available-width)] transition-[top,left,right,bottom,transform]",
              GLIDE,
            )}
          >
            <PreviewCard.Popup
              dir="rtl"
              className={clsx(
                "relative h-[var(--popup-height,auto)] w-[var(--popup-width,auto)] rounded-xl border border-gray-200 bg-white font-mehr-nastaliq shadow-[0_12px_32px_-8px_rgba(17,24,39,0.16),0_2px_6px_rgba(17,24,39,0.06)]",
                // Size glides with the position; opening and closing stay quick.
                "origin-[var(--transform-origin)] transition-[width,height,transform,opacity] duration-[350ms,350ms,150ms,150ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                "data-[ending-style]:scale-[0.98] data-[starting-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
              )}
            >
              <PreviewCard.Viewport className={VIEWPORT_MOTION}>
                {payload && (
                  <Link
                    href={payload.poem.href}
                    tabIndex={-1}
                    className="block w-[17rem] px-4 pb-3.5 pt-3 text-right hover:bg-gray-50"
                  >
                    <CardBody poem={payload.poem} direction={payload.direction} />
                  </Link>
                )}
              </PreviewCard.Viewport>
            </PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      )}
    </PreviewCard.Root>
  );
}

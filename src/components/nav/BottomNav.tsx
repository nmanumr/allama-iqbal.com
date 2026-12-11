"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";

import Link from "next/link";

import { NavIconContent, useIsSearchPage } from "./SearchNavLink";

function isEditable(el: Element | null) {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true;
  return (
    el instanceof HTMLInputElement && !["checkbox", "radio", "button", "submit", "reset", "range"].includes(el.type)
  );
}

/**
 * True while a text field has focus, i.e. while the on-screen keyboard is likely up. Chrome on Android
 * shrinks the viewport and would park the fixed bar right on top of the keyboard; iOS leaves it floating
 * mid-screen as the page scrolls. Neither is useful while typing, so the bar steps aside.
 */
function useTyping() {
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const update = () => setTyping(isEditable(document.activeElement));
    // `focusout` fires before focus lands on the next element; check once it has.
    const onFocusOut = () => requestAnimationFrame(update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", onFocusOut);
    update();
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return typing;
}

/**
 * Mobile bottom bar. Not mounted yet: with search as the only destination it sat almost empty, so the
 * site bar carries search on phones too. Mount it in the root layout once there are more tabs.
 *
 * Fixed to the layout viewport and padded by the home-indicator inset, which needs
 * `viewport-fit=cover` (set in the root layout); the same inset applies in a standalone PWA window.
 * A spacer of the same height keeps the end of the page from sliding under it.
 */
export default function BottomNav() {
  const active = useIsSearchPage();
  const typing = useTyping();

  return (
    <>
      <div aria-hidden className="h-[calc(3.5rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label="Main"
        dir="rtl"
        className={clsx(
          "fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white safe-px pb-[env(safe-area-inset-bottom)] [-webkit-tap-highlight-color:transparent] md:hidden",
          typing && "hidden",
        )}
      >
        <div className="flex h-14 items-stretch justify-around">
          <Link
            href="/search"
            aria-label="تلاش"
            aria-current={active ? "page" : undefined}
            className={clsx(
              "relative flex min-w-16 items-center justify-center focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:outline-hidden focus-visible:ring-inset",
              active ? "text-gray-900" : "text-gray-500",
            )}
          >
            <NavIconContent active={active} />
          </Link>
        </div>
      </nav>
    </>
  );
}

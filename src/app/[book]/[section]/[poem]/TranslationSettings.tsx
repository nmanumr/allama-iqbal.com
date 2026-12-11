"use client";

import clsx from "clsx";
import { ReactNode, createContext, use, useCallback } from "react";

import { Drawer } from "@base-ui/react/drawer";
import { Popover } from "@base-ui/react/popover";
import { Switch } from "@base-ui/react/switch";
import { LanguageIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useLocalStorage } from "@mantine/hooks";

interface TranslationContextProps {
  ur: boolean;
  en: boolean;
  toggleTranslation: (lang: "en" | "ur", val: boolean) => void;
}

export const TranslationContext = createContext<TranslationContextProps>({
  ur: true,
  en: true,
  toggleTranslation: () => undefined,
});

export function TranslationSettingsProvider({ children }: { children: ReactNode }) {
  const [ur, setUr] = useLocalStorage({
    key: "ur-translation",
    defaultValue: true,
  });
  const [en, setEn] = useLocalStorage({
    key: "en-translation",
    defaultValue: true,
  });

  const toggleTranslation = useCallback(
    (lang: "en" | "ur", val: boolean) => {
      if (lang === "ur") {
        setUr(val);
      }
      if (lang === "en") {
        setEn(val);
      }
    },
    [setEn, setUr],
  );

  return <TranslationContext.Provider value={{ ur, en, toggleTranslation }}>{children}</TranslationContext.Provider>;
}

/** What the open poem offers, so the panel can name the Urdu row right and show real samples. */
export interface TranslationSettingsInfo {
  /** Urdu books carry word meanings; Persian books carry a full Urdu translation. */
  bookLanguage: string;
  urduSample?: string;
  englishSample?: string;
}

const TITLE = "ترجمہ اور معنی";
const TRIGGER_LABEL = "ترجمہ کی ترتیبات";

function SettingRow({
  checked,
  onCheckedChange,
  title,
  sample,
  available,
  english,
  size,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  title: string;
  sample?: string;
  available: boolean;
  english?: boolean;
  size: "popover" | "sheet";
}) {
  const sheet = size === "sheet";

  return (
    // The whole row is the label, so it toggles from anywhere, not only on the switch.
    <label
      className={clsx(
        "flex cursor-pointer items-center gap-4 rounded-[10px]",
        sheet ? "min-h-16 border-b border-gray-100 px-1 py-2 last-of-type:border-b-0" : "px-3 py-2.5 hover:bg-gray-50",
      )}
    >
      {/* Dim only the text: the switch still works, because the setting carries over to other poems. */}
      <span className={clsx("flex min-w-0 flex-1 flex-col gap-0.5", !available && "opacity-[0.45]")}>
        {english ? (
          <span
            dir="ltr"
            lang="en"
            className={clsx(
              "text-right font-serif-en font-medium leading-normal text-gray-900",
              sheet ? "text-base" : "text-sm",
            )}
          >
            {title}
          </span>
        ) : (
          <span className={clsx("leading-[1.8] text-gray-900", sheet ? "text-[17px]" : "text-[15px]")}>{title}</span>
        )}
        {available && sample ? (
          english ? (
            <span
              dir="ltr"
              lang="en"
              className={clsx(
                "truncate text-left font-serif-en leading-normal text-gray-500",
                sheet ? "text-[13px]" : "text-xs",
              )}
            >
              {sample}
            </span>
          ) : (
            <span
              className={clsx("-mx-1.5 truncate px-1.5 leading-[1.9] text-gray-500", sheet ? "text-sm" : "text-[13px]")}
            >
              {sample}
            </span>
          )
        ) : (
          !available && <span className="text-[13px] leading-[1.9] text-gray-500">اس نظم میں دستیاب نہیں</span>
        )}
      </span>
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={clsx(
          "relative shrink-0 rounded-full bg-gray-300 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 data-[checked]:bg-gray-900 motion-reduce:transition-none",
          sheet ? "h-[30px] w-[50px]" : "h-[22px] w-[38px]",
        )}
      >
        {/* RTL: off sits on the right (start), on slides to the left (end). */}
        <Switch.Thumb
          className={clsx(
            "absolute top-[3px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-[right] duration-150 motion-reduce:transition-none",
            sheet ? "right-[3px] size-6 data-[checked]:right-[23px]" : "right-[3px] size-4 data-[checked]:right-[19px]",
          )}
        />
      </Switch.Root>
    </label>
  );
}

function SettingsRows({ info, size }: { info: TranslationSettingsInfo; size: "popover" | "sheet" }) {
  const { en, ur, toggleTranslation } = use(TranslationContext);
  const footer = !en && !ur ? "صرف اصل متن دکھایا جا رہا ہے۔" : "یہ ترتیب اس براؤزر میں یاد رکھی جاتی ہے۔";

  return (
    <>
      <div>
        <SettingRow
          size={size}
          checked={ur}
          onCheckedChange={(v) => toggleTranslation("ur", v)}
          title={info.bookLanguage === "fa" ? "اردو ترجمہ" : "الفاظ کے معنی"}
          sample={info.urduSample}
          available={!!info.urduSample}
        />
        <SettingRow
          size={size}
          english
          checked={en}
          onCheckedChange={(v) => toggleTranslation("en", v)}
          title="English translation"
          sample={info.englishSample}
          available={!!info.englishSample}
        />
      </div>
      <p
        className={clsx(
          "text-xs leading-[1.8] text-gray-400",
          size === "popover" ? "mx-1.5 mt-1 border-t border-gray-100 px-1.5 pb-1 pt-2" : "mt-2",
        )}
      >
        {footer}
      </p>
    </>
  );
}

const TRIGGER_CLASS =
  "flex size-10 shrink-0 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 data-[popup-open]:bg-gray-200 data-[popup-open]:text-gray-900";

function TriggerIcon() {
  return <LanguageIcon aria-hidden strokeWidth={1.6} className="size-[22px]" />;
}

/**
 * The translation toggle: a popover under the reading-bar button on desktop, a bottom sheet from the
 * mobile poem header. Changes apply instantly; there's nothing to save.
 */
export function TranslationSettings({
  info,
  variant,
}: {
  info: TranslationSettingsInfo;
  variant: "popover" | "sheet";
}) {
  if (variant === "sheet") {
    return (
      <Drawer.Root>
        <Drawer.Trigger aria-label={TRIGGER_LABEL} className={TRIGGER_CLASS}>
          <TriggerIcon />
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 bg-gray-900 opacity-[calc(0.35*(1-var(--drawer-swipe-progress,0)))] transition-opacity duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[swiping]:duration-0" />
          <Drawer.Viewport className="fixed inset-0 flex items-end justify-center">
            <Drawer.Popup
              dir="rtl"
              className="w-full max-w-lg rounded-t-[18px] bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-2 font-mehr-nastaliq shadow-[0_-8px_24px_rgba(0,0,0,0.12)] outline-none transition-transform duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] [transform:translateY(var(--drawer-swipe-movement-y,0px))] data-[swiping]:select-none data-[swiping]:duration-0 data-[ending-style]:[transform:translateY(100%)] data-[starting-style]:[transform:translateY(100%)]"
            >
              <div aria-hidden className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-gray-300" />
              <Drawer.Content>
                <div className="flex items-center justify-between">
                  <Drawer.Title className="text-lg font-normal leading-[1.8]">{TITLE}</Drawer.Title>
                  <Drawer.Close
                    aria-label="بند کریں"
                    className="-ml-2.5 flex size-11 items-center justify-center rounded-lg text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                  >
                    <XMarkIcon aria-hidden className="size-[22px]" strokeWidth={1.8} />
                  </Drawer.Close>
                </div>
                <SettingsRows info={info} size="sheet" />
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Popover.Root>
      <Popover.Trigger aria-label={TRIGGER_LABEL} title={TRIGGER_LABEL} className={TRIGGER_CLASS}>
        <TriggerIcon />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          alignOffset={-4}
          sideOffset={8}
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup
            dir="rtl"
            className="w-80 origin-[var(--transform-origin)] rounded-[14px] border border-gray-200 bg-white p-1.5 text-right font-mehr-nastaliq shadow-[0_12px_32px_-8px_rgba(17,24,39,0.18),0_2px_6px_rgba(17,24,39,0.06)] outline-none transition-[transform,opacity] duration-150 ease-out data-[ending-style]:scale-[0.98] data-[starting-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none"
          >
            <Popover.Title className="px-3 pb-0.5 pt-1.5 text-base font-normal leading-[1.8] text-gray-900">
              {TITLE}
            </Popover.Title>
            <SettingsRows info={info} size="popover" />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

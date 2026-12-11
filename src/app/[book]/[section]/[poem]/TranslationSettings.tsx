"use client";

import { ReactNode, createContext, use, useCallback } from "react";

import { LanguageIcon } from "@heroicons/react/24/outline";
import { useLocalStorage } from "@mantine/hooks";
import * as Popover from "@radix-ui/react-popover";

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

export function TranslationSettings() {
  const { en, ur, toggleTranslation } = use(TranslationContext);

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="ترجمہ کی ترتیبات"
        title="ترجمہ کی ترتیبات"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 data-[state=open]:bg-gray-100 data-[state=open]:text-gray-900"
      >
        <LanguageIcon aria-hidden strokeWidth={1.6} className="size-[22px]" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={4}
          align="end"
          collisionPadding={8}
          className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-48 rounded border border-gray-200 bg-white p-4 font-sans shadow-md outline-none"
        >
          <p className="mb-2.5 font-medium">Translation Settings</p>

          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-x-2.5">
              <input
                className="rounded-sm"
                checked={en}
                onChange={(e) => toggleTranslation("en", e.target.checked)}
                type="checkbox"
              />
              <div>English</div>
            </label>
            <label className="flex cursor-pointer items-center gap-x-2.5">
              <input
                className="rounded-sm"
                checked={ur}
                onChange={(e) => toggleTranslation("ur", e.target.checked)}
                type="checkbox"
              />
              <div>Urdu</div>
            </label>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

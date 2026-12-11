import { useEffect } from "react";
import { useSearchBox } from "react-instantsearch";

import { Select } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useDebouncedCallback, useLocalStorage } from "@mantine/hooks";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Placeholder from "@tiptap/extension-placeholder";
import Text from "@tiptap/extension-text";
import { EditorContent, useEditor } from "@tiptap/react";
import { useQueryState } from "nuqs";

import { SEARCH_PLACEHOLDER } from "@/components/searchField";

import SuggestionList from "./SearchBox/SuggestionsList";
import { EditorContext } from "./SearchBox/context";
import { WordSuggestion } from "./SearchBox/suggestions-ext";
import "./searchbox.css";

/** Which spelling Roman typing turns into. The example shows what that means. */
const TRANSLITERATION_LANGUAGES: Record<string, string> = { ur: "اردو", fa: "فارسی" };
const TRANSLITERATION_EXAMPLES: Record<string, [roman: string, native: string]> = {
  ur: ["khudi", "خودی"],
  fa: ["del", "دل"],
};

/** Mehr inks ~0.2em above its line box's centre; this lowers Urdu words to sit level with what's beside them. */
const NUDGE = "inline-block translate-y-[0.2em]";

const CustomDocument = Document.extend({
  content: "block",
});

export default function SearchBox() {
  const [inputValue, setInputValue] = useQueryState("q");
  const [transLang, setTransLang] = useLocalStorage({
    key: "trans-lang",
    defaultValue: "ur",
  });
  const { refine } = useSearchBox({}, { $$widgetType: "ais.searchBox" });

  // The editor stays instant; only the Algolia query and the URL trail behind it.
  const setQuery = useDebouncedCallback((q: string) => {
    setInputValue(q);
    refine(q);
  }, 150);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      CustomDocument,
      Text,
      Paragraph,
      WordSuggestion,
      Placeholder.configure({
        placeholder: SEARCH_PLACEHOLDER,
      }),
    ],
    content: inputValue,
    onUpdate: ({ editor: ed }) => {
      setQuery(ed.getText());
    },
  });

  useEffect(() => {
    if (inputValue) {
      refine(inputValue);
    }
  }, []);

  return (
    <div className="relative">
      {editor?.isInitialized && (
        <>
          {/* Inset 5px from the box's outer edge (1px border + 4px), the same as its gap above and below. */}
          <div className="absolute inset-y-0 end-[5px] z-10 flex items-center">
            <Select.Root
              items={TRANSLITERATION_LANGUAGES}
              value={transLang}
              onValueChange={(value) => value && setTransLang(value)}
            >
              <Select.Trigger
                aria-label="رومن حروف کی زبان"
                className="flex h-9 items-center gap-1 rounded-lg bg-gray-100 pe-2 ps-2.5 font-mehr-nastaliq text-sm leading-[1.8] text-gray-900 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 data-[popup-open]:bg-gray-200"
              >
                <Select.Value className={NUDGE} />
                <Select.Icon>
                  <ChevronDownIcon aria-hidden className="size-3.5" />
                </Select.Icon>
              </Select.Trigger>

              <Select.Portal>
                <Select.Positioner
                  alignItemWithTrigger={false}
                  align="start"
                  alignOffset={-5}
                  sideOffset={10}
                  collisionPadding={12}
                  className="z-50"
                >
                  <Select.Popup
                    dir="rtl"
                    className="w-72 origin-[var(--transform-origin)] rounded-xl border border-gray-200 bg-white p-1.5 font-mehr-nastaliq shadow-[0_12px_32px_-8px_rgba(17,24,39,0.16),0_2px_6px_rgba(17,24,39,0.06)] outline-none transition-[transform,opacity] duration-150 ease-out data-[ending-style]:scale-[0.98] data-[starting-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none"
                  >
                    <Select.Group>
                      <Select.GroupLabel className="px-2.5 pb-1.5 pt-2">
                        <span className="block text-sm leading-[1.8] text-gray-900">
                          <span className={NUDGE}>رومن حروف میں لکھیں</span>
                        </span>
                        <span className="block text-[13px] leading-[1.8] text-gray-500">
                          <span className={NUDGE}>تجاویز اس زبان کے املا میں آئیں گی</span>
                        </span>
                      </Select.GroupLabel>
                      {Object.entries(TRANSLITERATION_LANGUAGES).map(([value, label]) => {
                        const [roman, native] = TRANSLITERATION_EXAMPLES[value];
                        return (
                          <Select.Item
                            key={value}
                            value={value}
                            className="flex min-h-[52px] cursor-default select-none items-center gap-2.5 rounded-lg px-2.5 py-1 outline-none data-[highlighted]:bg-gray-50 data-[selected]:bg-gray-100"
                          >
                            <span className="flex flex-1 flex-col">
                              <Select.ItemText className="text-base leading-[1.8] text-gray-900">
                                <span className={NUDGE}>{label}</span>
                              </Select.ItemText>
                              <span
                                dir="ltr"
                                className="text-right font-serif-en text-[13px] leading-normal text-gray-500"
                              >
                                {roman} → <span className="font-mehr-nastaliq">{native}</span>
                              </span>
                            </span>
                            <span className="flex w-[18px] justify-center">
                              <Select.ItemIndicator>
                                <CheckIcon aria-hidden className="size-[18px] text-gray-900" />
                              </Select.ItemIndicator>
                            </span>
                          </Select.Item>
                        );
                      })}
                    </Select.Group>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>
        </>
      )}

      {/* Same spot as the icon in the home page's search link: its 1px border plus 14px (16px from sm) padding. */}
      <div className="pointer-events-none absolute inset-y-0 start-[15px] z-10 flex items-center text-gray-500 sm:start-[17px]">
        <MagnifyingGlassIcon aria-hidden className="size-5" strokeWidth={1.7} />
      </div>

      {/* The editor mounts after hydration; until then this stand-in holds the box's exact size. */}
      {!editor?.isInitialized && (
        <div
          aria-hidden
          className="rounded-xl border border-gray-200 py-2 pe-[88px] ps-[46px] text-base leading-[1.8] text-gray-500 sm:ps-12"
        >
          <span className="inline-block translate-y-[0.2em]">{inputValue || SEARCH_PLACEHOLDER}</span>
        </div>
      )}

      <EditorContext.Provider value={editor}>
        <EditorContent dir="rtl" className="editor" editor={editor} />
        <SuggestionList />
      </EditorContext.Provider>
    </div>
  );
}

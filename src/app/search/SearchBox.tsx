import { useEffect } from "react";
import { useSearchBox } from "react-instantsearch";

import { Select } from "@base-ui/react/select";
import { ChevronDownIcon } from "@heroicons/react/16/solid";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useDebouncedCallback, useLocalStorage } from "@mantine/hooks";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Placeholder from "@tiptap/extension-placeholder";
import Text from "@tiptap/extension-text";
import { EditorContent, useEditor } from "@tiptap/react";
import { useQueryState } from "nuqs";

import SuggestionList from "./SearchBox/SuggestionsList";
import { EditorContext } from "./SearchBox/context";
import { WordSuggestion } from "./SearchBox/suggestions-ext";
import "./searchbox.css";

const TRANSLITERATION_LANGUAGES: Record<string, string> = { ur: "UR", fa: "FA" };
const TRANSLITERATION_NAMES: Record<string, string> = { ur: "اردو", fa: "فارسی" };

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
        placeholder: "کتابیں، نظمیں یا اشعار تلاش کریں",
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
          <div className="absolute inset-y-0 end-4 z-10 flex items-center">
            <Select.Root
              items={TRANSLITERATION_LANGUAGES}
              value={transLang}
              onValueChange={(value) => value && setTransLang(value)}
            >
              <Select.Trigger className="flex items-center gap-x-px rounded font-sans text-sm font-bold text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400">
                <Select.Value />
                <Select.Icon>
                  <ChevronDownIcon className="size-4" />
                </Select.Icon>
              </Select.Trigger>

              <Select.Portal>
                <Select.Positioner alignItemWithTrigger={false} align="end" sideOffset={6} className="z-50">
                  <Select.Popup className="overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg outline-none">
                    <Select.Group>
                      <Select.GroupLabel className="px-4 py-0.5 font-sans text-sm font-semibold text-gray-600">
                        Transliteration Language
                      </Select.GroupLabel>
                      {Object.entries(TRANSLITERATION_LANGUAGES).map(([value, label]) => (
                        <Select.Item
                          key={value}
                          value={value}
                          className="relative flex cursor-default select-none items-center gap-x-2.5 px-4 py-2 outline-none data-[highlighted]:bg-gray-200 [&>span]:text-sm [&>span]:font-semibold"
                        >
                          <Select.ItemText className="font-sans text-sm font-bold">{label}</Select.ItemText>
                          <span className="font-mehr-nastaliq">{TRANSLITERATION_NAMES[value]}</span>
                        </Select.Item>
                      ))}
                    </Select.Group>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>
          <div className="absolute inset-y-0 start-3 flex items-center">
            <MagnifyingGlassIcon className="size-5 text-gray-600" strokeWidth={1.7} />
          </div>
        </>
      )}

      <EditorContext.Provider value={editor}>
        <EditorContent dir="rtl" className="editor leading-[2]" editor={editor} />
        <SuggestionList />
      </EditorContext.Provider>
    </div>
  );
}

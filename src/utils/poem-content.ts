import type PoemType from "@/assets/content/armaghan-e-hijaz/01/01.json";

export type PoemContent = typeof PoemType;

export function loadPoem(bookId: string, sectionId: string, poemId: string) {
  return import(`../assets/content/${bookId}/${sectionId}/${poemId}.json`).then((m) => m.default as PoemContent);
}

type Lang = "Original" | "Urdu" | "English";

/** The first non-empty text of the given language across the poem's verses. */
export function firstText(poem: PoemContent, lang: Lang): string | undefined {
  for (const para of poem.Para) {
    for (const verse of para.Verse ?? []) {
      const text = (verse.Text as { lang?: string; _content?: string }[])
        .find((t) => t.lang === lang)
        ?._content?.trim();
      if (text) return text;
    }
  }
  return undefined;
}

/** The first non-empty line of a multi-line text. */
export function firstLine(text: string | undefined) {
  return text
    ?.split("\n")
    .find((line) => line.trim())
    ?.trim();
}

/* eslint-disable @typescript-eslint/no-unused-vars */
import indexItems from "@/assets/new-index.json";

export const flattenIndex = () => {
  const books = indexItems.map(
    ({ sections, ...book }) =>
      ({
        type: "book",
        ...book,
      }) as const,
  );

  const sectionsWithBook = indexItems.flatMap(({ sections, ...book }) =>
    sections.map(({ poems, ...section }) => ({ ...section, poems, book }) as const),
  );

  const poemsWithSection = sectionsWithBook.flatMap(({ poems, book, ...section }) =>
    poems.map(
      (poem) =>
        ({
          ...poem,
          section,
          book,
        }) as const,
    ),
  );

  const sections = sectionsWithBook
    .filter((e) => !!e.name)
    .map(
      ({ poems, ...section }) =>
        ({
          type: "section",
          ...section,
        }) as const,
    );

  const poems = poemsWithSection
    .filter((e) => !!e.name)
    .map(
      (poem) =>
        ({
          type: "poem",
          ...poem,
        }) as const,
    );

  return [...books, ...sections, ...poems] as (
    | (typeof books)[number]
    | (typeof poems)[number]
    | (typeof sections)[number]
  )[];
};

export function findAdjacentPoems(bookId: string, sectionId: string, poemId: string) {
  let prev = null;
  let next = null;

  const flattenedPoems = flattenIndex().filter((p) => p.type === "poem");
  type PoemType = Extract<(typeof flattenedPoems)[number], { type: "poem" }>;

  const currentIndex = flattenedPoems.findIndex(
    (poem) => poem.type === "poem" && poem.book.id === bookId && poem.section.id === sectionId && poem.id === poemId,
  );

  if (currentIndex > 0) {
    prev = flattenedPoems[currentIndex - 1];
  }

  if (currentIndex < flattenedPoems.length - 1) {
    next = flattenedPoems[currentIndex + 1];
  }

  return { prev, next } as { prev: PoemType; next: PoemType };
}

/** The poem's 0-based position among its book's poems (the same list prev/next walks), and the total. */
export function findPoemPosition(bookId: string, sectionId: string, poemId: string) {
  let index = -1;
  let total = 0;

  for (const item of flattenIndex()) {
    if (item.type !== "poem" || item.book.id !== bookId) continue;
    if (item.section.id === sectionId && item.id === poemId) index = total;
    total += 1;
  }

  return { index, total };
}

/** The index entry for a poem, with its book and section. Ghazals have no title in their content file;
 * here their `name` is the opening misra, so this is the place to get a displayable name. */
export function findPoemEntry(bookId: string, sectionId: string, poemId: string) {
  for (const book of indexItems) {
    if (book.id !== bookId) continue;
    for (const section of book.sections) {
      if (section.id !== sectionId) continue;
      const poem = section.poems.find((p) => p.id === poemId);
      if (poem) return { book, section, poem };
    }
  }
  return null;
}

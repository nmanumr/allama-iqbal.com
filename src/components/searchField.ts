/**
 * The home page's search link and the search page's search box sit in the same spot, so moving
 * between the two pages doesn't shift the box. Both pages lay out in this column (same width,
 * gutters and top offset under the site bar) and share the placeholder text. The box itself is
 * styled in src/app/page.tsx (link) and src/app/search/searchbox.css (editor); keep them in step.
 */
export const SEARCH_PAGE_COLUMN = "safe-px mx-auto w-full max-w-[816px] pt-6 font-mehr-nastaliq sm:pt-12";

export const SEARCH_PLACEHOLDER = "کتاب، نظم یا شعر تلاش کریں";

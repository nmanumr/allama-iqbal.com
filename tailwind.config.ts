import containerQueries from "@tailwindcss/container-queries";
import tailwindForms from "@tailwindcss/forms";
import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Nastaliq fonts have no (or plain) Latin glyphs; digits and English inside Urdu text fall
        // back to the site's Latin serif instead of the browser default.
        "mehr-nastaliq": ['"Mehr_Nastaliq_Web"', "var(--font-serif-en)", "Georgia", "serif"],
        nastaliq: ["var(--font-nastaliq)", "var(--font-serif-en)", "Georgia", "serif"],
        "serif-en": ["var(--font-serif-en)", "Georgia", "serif"],
      },
    },
  },
  plugins: [containerQueries, tailwindForms],
} satisfies Config;

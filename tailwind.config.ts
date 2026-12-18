import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#122321",
        tide: "#1F3A3D",
        sand: "#EFE6D8",
        foam: "#FAF6EE",
        seafoam: "#7FA996",
        gold: "#C9962C",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-archivo)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-archivo)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-newsreader)", "ui-serif", "Georgia", "serif"],
      },
      maxWidth: {
        measure: "66ch",
      },
    },
  },
  plugins: [],
};

export default config;

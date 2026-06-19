import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#05070d",
        panel: "#0b101b",
        cyan: "#32e6ff",
        violet: "#8b5cf6"
      },
      boxShadow: { neon: "0 0 40px rgba(50,230,255,.13)" },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px)"
      }
    }
  },
  plugins: []
} satisfies Config;

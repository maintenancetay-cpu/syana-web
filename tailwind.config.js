// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  // تم إزالة خاصية darkMode بالكامل (الوضع الافتراضي هو "light")
  theme: {
    extend: {
      colors: {
        // ربط الألوان بمتغيرات CSS من globals.css
        background: "var(--color-background)",
        foreground: "var(--foreground)",
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        accent: "var(--color-accent)",
        text: "var(--color-text)",
        "secondary-text": "var(--color-secondary-text)",
        hint: "var(--color-hint)",
        "text-header": "var(--color-text-header)",
        surface: "var(--color-surface)",
        "input-background": "var(--color-input-background)",
        success: "var(--color-success)",
        error: "var(--color-error)",
        warning: "var(--color-warning)",
        info: "var(--color-info)",
        enabled: "var(--color-enabled)",
        disabled: "var(--color-disabled)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Tahoma", "Arial", "sans-serif"],
      },
      fontWeight: {
        extrabold: "800",
        black: "900",
      },
    },
  },
  corePlugins: {
    backdropBlur: true,
  },
  plugins: [require("@tailwindcss/forms")],
};

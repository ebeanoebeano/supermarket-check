/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "ui-sans-serif", "system-ui"],
      },
      colors: {
        primary: "var(--color-primary)",
        primaryLight: "var(--color-primary-light)",
        "primary-light": "var(--color-primary-light)",
        primaryDark: "var(--color-primary-dark)",
        "primary-dark": "var(--color-primary-dark)",
        secondary: "var(--color-secondary)",
        accent: "var(--color-accent)",
        accentLight: "var(--color-accent-light)",
        accentDark: "var(--color-accent-dark)",
        blue: "var(--color-secondary-blue)",
        background: "var(--color-background)",
        "body-text": "var(--color-body-text)",
        ink: "var(--color-body-text)",
        muted: "var(--color-muted)",
        border: "var(--color-border)",
        success: "var(--color-success)",
        error: "var(--color-error)",
        warning: "var(--color-warning)",
        dark: "var(--color-body-text)",
        "dark-surface": "#111827",
        "dark-elevated": "#1F2937",
      },
    },
  },
  plugins: [],
};

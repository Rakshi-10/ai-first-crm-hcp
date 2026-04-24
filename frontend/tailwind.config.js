/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        secondary: "#10B981",
        background: "#F9FAFB",
        ink: "#111827",
        muted: "#6B7280",
        panel: "#FFFFFF",
        border: "#E5E7EB",
        skywash: "#EEF4FF",
      },
      boxShadow: {
        soft: "0 20px 45px rgba(15, 23, 42, 0.08)",
        glass: "0 12px 28px rgba(37, 99, 235, 0.12)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(37, 99, 235, 0)" },
          "50%": { boxShadow: "0 0 0 6px rgba(37, 99, 235, 0.12)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "pulse-glow": "pulseGlow 1.6s ease-in-out 2",
        "slide-up": "slideUp 240ms ease-out",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

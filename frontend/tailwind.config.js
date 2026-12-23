/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Google Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        gemini: {
          bg: '#F8F9FA',
          surface: '#FFFFFF',
          sidebar: '#F0F4F9',
          border: '#E1E5EA',
          accent: '#1A73E8',
          hover: '#E8EEF5',
          darkBg: '#131314',
          darkSurface: '#1E1F20',
          darkSidebar: '#1B1C1D',
          darkBorder: '#303134',
          darkHover: '#2A2B2E',
          darkText: '#E3E3E3',
          darkMuted: '#9AA0A6',
        },
      },
      boxShadow: {
        soft: '0 1px 3px rgba(15, 23, 42, 0.05), 0 8px 24px rgba(15, 23, 42, 0.04)',
        pill: '0 2px 10px rgba(26, 115, 232, 0.14)',
      },
    },
  },
  plugins: [],
};

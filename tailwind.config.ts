import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B0E',
        panel: '#15151B',
        line: '#26262F',
        coral: '#FF5A36',
        lime: '#C8FF4D',
        bone: '#F4F1EA',
      },
      fontFamily: {
        display: ['"Avenir Next"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        body: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"SF Mono"', '"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      borderRadius: {
        chat: '18px',
      },
    },
  },
  plugins: [],
};

export default config;

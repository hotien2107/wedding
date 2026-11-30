import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F5F0E8',
        ivory: '#FFFDF9',
        terracotta: '#C97B63',
        'nha-gai': '#E8B4B8',
        'nha-gai-dark': '#C48187',
        'nha-trai': '#8A9A7B',
        'nha-trai-dark': '#677758',
        'bao-hy': '#D4AF6A',
        'bao-hy-dark': '#B38C45',
        charcoal: '#3A322A',
        muted: '#9A8C76',
        envelope: {
          flap: '#EDE4D3',
          body: '#F5F0E8',
          border: '#D9CDB8',
          seal: '#B23A2E',
        },
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        'spring-envelope': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};

export default config;

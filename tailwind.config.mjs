import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'brand-navy':  '#1E2F4D',
        'brand-slate': '#4A5568',
        'brand-teal':  '#2B7A6F',
        'brand-light': '#F7F8FA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-body': '#4A5568',
            '--tw-prose-headings': '#1E2F4D',
            '--tw-prose-bold': '#1E2F4D',
            '--tw-prose-links': '#2B7A6F',
            '--tw-prose-code': '#1E2F4D',
            '--tw-prose-bullets': '#2B7A6F',
            '--tw-prose-counters': '#4A5568',
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            // Wide tables scroll inside the page on phones.
            table: { display: 'block', overflowX: 'auto' },
            pre: { border: '1px solid #E5E7EB' },
            img: { borderRadius: '0.5rem' },
          },
        },
      },
    },
  },
  plugins: [typography],
};

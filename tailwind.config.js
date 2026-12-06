/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#F6F4FB',
        card: '#FFFFFF',
        ink: '#1B1530',
        muted: '#6F6A85',
        line: '#E8E4F3',
        primary: { DEFAULT: '#6D3AEA', soft: '#EEE8FF' },
        danger: { DEFAULT: '#D92D3A', soft: '#FFE9EA' },
        success: { DEFAULT: '#12803F', soft: '#E3F8EC' },
      },
    },
  },
  plugins: [],
};

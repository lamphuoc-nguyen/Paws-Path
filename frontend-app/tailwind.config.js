/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#090F43', 900: '#000843', 800: '#1A1A4E' },
        brand: { DEFAULT: '#002DAC', 600: '#0037B8', 500: '#0056FF', 400: '#3EA7FE' },
        accent: { DEFAULT: '#C2FE47', pink: '#FB50DA' },
        surface: { DEFAULT: '#F4F6FF', alt: '#F1F2FA' },
        muted: '#5B6280',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        pixel: ['"Pixelify Sans"', 'ui-monospace', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'fade-slide-in': 'fadeSlideIn 0.6s ease',
        'petal-fall': 'petalFall 3.6s ease-in forwards',
        'pop-in': 'popIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both',
        'drill-btn-in': 'drillBtnIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        petalFall: {
          '0%': { opacity: '0', transform: 'translate3d(0,-20px,0) rotate(0deg)' },
          '10%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'translate3d(var(--petal-drift,40px),420px,0) rotate(var(--petal-spin,320deg))' },
        },
        popIn: {
          from: { opacity: '0', transform: 'scale(0.6)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeSlideIn: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        drillBtnIn: {
          from: { opacity: '0', transform: 'translateY(16px) scale(0.9)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
}

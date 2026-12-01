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
        // Nunito: rounded and easy to read, with full Vietnamese support (body and UI text).
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        // Baloo 2: chunky, playful titles and buttons (also has Vietnamese).
        display: ['"Baloo 2"', 'Nunito', 'system-ui', 'sans-serif'],
        // Kenney Future matches the UI pack but is Latin only: digits and short labels.
        game: ['"Kenney Future"', '"Baloo 2"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'fade-slide-in': 'fadeSlideIn 0.6s ease',
        'title-shine': 'titleShine 3.2s ease-in-out infinite',
        'title-flow': 'titleFlow 6s linear infinite',
        twinkle: 'twinkle 1.8s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite',
        zap: 'zap 2.6s steps(1) infinite',
        'petal-fall': 'petalFall 3.6s ease-in forwards',
        'pop-in': 'popIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both',
        'drill-btn-in': 'drillBtnIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
        'stamp-slam': 'stampSlam 0.55s cubic-bezier(0.22,1.4,0.36,1) both',
        'coin-gain': 'coinGain 1.8s ease-out forwards',
        'deal-card': 'dealCard 0.4s cubic-bezier(0.34,1.4,0.64,1) both',
      },
      keyframes: {
        // Postcard slides out of the map-style stack; --deal-x is its distance from the stack.
        dealCard: {
          '0%': { transform: 'translateX(var(--deal-x, 0)) rotate(-6deg)', opacity: '0' },
          '100%': { transform: 'none', opacity: '1' },
        },
        titleShine: {
          '0%, 55%': { transform: 'translateX(-150%) skewX(-12deg)' },
          '100%': { transform: 'translateX(400%) skewX(-12deg)' },
        },
        titleFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '300% 50%' },
        },
        zap: {
          '0%, 84%, 90%, 100%': { filter: 'none' },
          '86%': { filter: 'brightness(1.7) drop-shadow(0 0 6px #c4b5fd) drop-shadow(0 0 12px #8b5cf6)' },
          '88%': { filter: 'brightness(1.1)' },
          '92%': { filter: 'brightness(1.5) drop-shadow(0 0 8px #ddd6fe)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.2', transform: 'scale(0.6) rotate(0deg)' },
          '50%': { opacity: '1', transform: 'scale(1.1) rotate(45deg)' },
        },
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
        coinGain: {
          '0%': { opacity: '0', transform: 'translateY(6px) scale(0.7)' },
          '15%': { opacity: '1', transform: 'translateY(0) scale(1.1)' },
          '70%': { opacity: '1', transform: 'translateY(-10px) scale(1)' },
          '100%': { opacity: '0', transform: 'translateY(-22px) scale(1)' },
        },
        stampSlam: {
          '0%': { opacity: '0', transform: 'scale(2.4) rotate(-28deg)' },
          '60%': { opacity: '1', transform: 'scale(0.92) rotate(-8deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-10deg)' },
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

/** Keyframes and motion rules of the cross-section (motionCss also applies them under "Always animate"). */
export const CROSS_SECTION_CSS = `
        @keyframes gs-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes geo-sway {
          0%, 100% { transform: rotate(-1.6deg); }
          50% { transform: rotate(1.6deg); }
        }
        @keyframes geo-breathe {
          0%, 100% { transform: scale(1, 1); }
          50% { transform: scale(1.02, 0.97); }
        }
        @keyframes geo-frames {
          from { transform: translateX(0); }
          to   { transform: translateX(-100%); }
        }
        @keyframes geo-cloud-drift {
          from { transform: translateX(-70vw); }
          to   { transform: translateX(70vw); }
        }
        @keyframes geo-twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.7) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.15) rotate(20deg); }
        }
        @keyframes geo-dig-up {
          0% { transform: translateY(14px) scale(0.5); opacity: 0.4; }
          55% { transform: translateY(-10px) scale(1.2); opacity: 1; }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes phud-xp-float {
          0% { transform: translate(-50%, -100%) scale(0.8); opacity: 0; }
          15% { transform: translate(-50%, -150%) scale(1.2); opacity: 1; }
          100% { transform: translate(-50%, -300%) scale(1); opacity: 0; }
        }
        .geo-dig-up { animation: geo-dig-up 0.7s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
        .geo-twinkle { animation: geo-twinkle 1.8s ease-in-out infinite; }
        @keyframes geo-water { from { background-position: 0 0; } to { background-position: 52px 0; } }
        @media (prefers-reduced-motion: no-preference) {
          .geo-water { animation: geo-water 3s linear infinite; }
        }
        @keyframes geo-confetti {
          0% { transform: translateY(-5vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) rotate(720deg); opacity: 0.8; }
        }
        .geo-confetti { opacity: 0; }
        @media (prefers-reduced-motion: no-preference) {
          .geo-confetti { animation: geo-confetti 2.6s ease-in forwards; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .geo-cloud { animation: geo-cloud-drift linear infinite; }
        }
      `;

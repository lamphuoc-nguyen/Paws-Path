/** Hand-drawn treasure chest used for the day-7 reward and the quest-master bonus. */
export default function ChestIcon({ open = false, className = "" }: { open?: boolean; className?: string }) {
    return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id="chest-wood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#B4642B" />
                    <stop offset="1" stopColor="#7A3E17" />
                </linearGradient>
                <linearGradient id="chest-gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FFE17A" />
                    <stop offset="1" stopColor="#F2A81D" />
                </linearGradient>
            </defs>
            {open && (
                <g>
                    <circle cx="22" cy="20" r="4" fill="#FFE17A" />
                    <circle cx="32" cy="14" r="5" fill="#FFD04A" />
                    <circle cx="43" cy="20" r="4" fill="#FFE17A" />
                </g>
            )}
            {/* body */}
            <rect x="8" y="30" width="48" height="26" rx="4" fill="url(#chest-wood)" stroke="#4A2308" strokeWidth="2" />
            <rect x="8" y="38" width="48" height="4" fill="#4A2308" opacity="0.35" />
            {/* lid */}
            <path
                d={open ? "M8 30 L12 16 Q32 8 52 16 L56 30 Z" : "M8 30 Q8 14 32 14 Q56 14 56 30 Z"}
                fill="url(#chest-wood)"
                stroke="#4A2308"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            {/* bands */}
            <rect x="14" y="14" width="5" height="42" fill="url(#chest-gold)" opacity="0" />
            <rect x="14" y="30" width="5" height="26" fill="url(#chest-gold)" stroke="#8A5A00" strokeWidth="1" />
            <rect x="45" y="30" width="5" height="26" fill="url(#chest-gold)" stroke="#8A5A00" strokeWidth="1" />
            {/* lock */}
            <rect x="27" y="29" width="10" height="12" rx="2" fill="url(#chest-gold)" stroke="#8A5A00" strokeWidth="1.5" />
            <circle cx="32" cy="34" r="1.8" fill="#4A2308" />
            <rect x="31.2" y="35" width="1.6" height="4" rx="0.8" fill="#4A2308" />
        </svg>
    );
}

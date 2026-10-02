import type { BadgeCode } from '../../services/shopApi';

/** A title-plate badge image (art in /public/badges, cut by scripts/badges/slice-badges.py). */
export default function BadgePlate({
    code,
    height = 36,
    alt = '',
    locked = false,
    className = '',
}: {
    code: BadgeCode;
    height?: number;
    /** Accessible name when the plate stands alone; leave empty when text sits next to it. */
    alt?: string;
    locked?: boolean;
    className?: string;
}) {
    return (
        <img
            src={`/badges/${code}.webp`}
            alt={alt}
            aria-hidden={alt ? undefined : true}
            draggable={false}
            style={{ height }}
            className={`inline-block w-auto max-w-full select-none object-contain ${locked ? 'opacity-50 grayscale' : ''} ${className}`}
        />
    );
}

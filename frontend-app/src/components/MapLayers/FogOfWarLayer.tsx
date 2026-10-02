import { useMemo } from 'react';
import { Layer } from 'react-map-gl/maplibre';
import type { ExpressionSpecification } from 'maplibre-gl';

type Props = {
    /** Countries that have a landmark (only these can be explored, so only these are fogged). */
    landmarkIsos: string[];
    /** Countries with at least one passport stamp. */
    exploredIsos: string[];
    visible: boolean;
    /** "dark": night veil (satellite/dark maps). "mist": white clouds (bright kid-friendly maps). */
    tone?: 'dark' | 'mist';
};

// Natural Earth leaves ISO_A2 as "-99" for France and Norway; ISO_A2_EH has the real code.
const ISO: ExpressionSpecification = ['get', 'ISO_A2_EH'];

/**
 * Fog of war on the globe: unexplored countries sit under a veil (dark, or white mist on bright
 * maps) that lifts once the player stamps that country's landmark; explored countries get a gold
 * outline. The veil fades out when zoomed in so it never hides province detail. Draws on the "natural-earth" source (BaseMapLayers).
 */
export default function FogOfWarLayer({ landmarkIsos, exploredIsos, visible, tone = 'dark' }: Props) {
    const fogged = useMemo<ExpressionSpecification>(
        () => ['all', ['in', ISO, ['literal', landmarkIsos]], ['!', ['in', ISO, ['literal', exploredIsos]]]],
        [landmarkIsos, exploredIsos]
    );
    const explored = useMemo<ExpressionSpecification>(() => ['in', ISO, ['literal', exploredIsos]], [exploredIsos]);
    const visibility = visible ? 'visible' : 'none';

    return (
        <>
            {/* Mounted after the passport loads, so pin it below the hover highlight, landmarks and provinces. */}
            <Layer
                id="fog-of-war"
                beforeId="countries-hover-fill"
                type="fill"
                source="natural-earth"
                layout={{ visibility }}
                paint={{
                    'fill-color': tone === 'mist' ? '#ffffff' : '#0b1020',
                    'fill-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, ['case', fogged, 0.55, 0], 4.5, ['case', fogged, 0.35, 0], 6, 0],
                    'fill-opacity-transition': { duration: 1200, delay: 0 },
                }}
            />
            <Layer
                id="fog-of-war-explored"
                beforeId="countries-hover-fill"
                type="line"
                source="natural-earth"
                filter={explored}
                layout={{ visibility, 'line-join': 'round' }}
                paint={{
                    'line-color': '#f5b301',
                    'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 0.8, 5, 2],
                    'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, 0.85, 6, 0.4],
                }}
            />
        </>
    );
}

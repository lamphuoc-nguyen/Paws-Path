import { useMemo } from 'react';
import { Layer } from 'react-map-gl/maplibre';
import type { ExpressionSpecification } from 'maplibre-gl';

import { GLOBE_PATTERN_IDS } from '../../config/globeTextures';

type Props = {
    /** Countries that have a landmark (only these can be explored, so only these are fogged). */
    landmarkIsos: string[];
    /** Countries with at least one passport stamp. */
    exploredIsos: string[];
    visible: boolean;
    /**
     * - "cloud": soft fluffy storybook cloud blanket (cartoon / pixel maps).
     * - "mist": luminous pale sky mist (satellite / streets maps — bright and inviting for kids).
     * - "dark": night veil (dark weather mode).
     */
    tone?: 'dark' | 'mist' | 'cloud';
};

// Natural Earth leaves ISO_A2 as "-99" for France and Norway; ISO_A2_EH has the real code.
const ISO: ExpressionSpecification = ['get', 'ISO_A2_EH'];

/**
 * Fog of war on the globe: unexplored countries sit under a gentle cloud/mist veil that lifts once
 * the player stamps that country's landmark; explored countries get a gold outline. The veil fades
 * out when zoomed in so it never hides province detail. Draws on the "natural-earth" source (BaseMapLayers).
 */
export default function FogOfWarLayer({ landmarkIsos, exploredIsos, visible, tone = 'mist' }: Props) {
    const fogged = useMemo<ExpressionSpecification>(
        () => ['all', ['in', ISO, ['literal', landmarkIsos]], ['!', ['in', ISO, ['literal', exploredIsos]]]],
        [landmarkIsos, exploredIsos]
    );
    const explored = useMemo<ExpressionSpecification>(() => ['in', ISO, ['literal', exploredIsos]], [exploredIsos]);
    const visibility = visible ? 'visible' : 'none';

    const baseFillColor =
        tone === 'dark' ? '#0b1020' : tone === 'cloud' ? '#eef8ff' : '#d6eeff';
    const baseOpacity: ExpressionSpecification =
        tone === 'dark'
            ? ['interpolate', ['linear'], ['zoom'], 1.5, ['case', fogged, 0.48, 0], 4.5, ['case', fogged, 0.28, 0], 6, 0]
            : tone === 'cloud'
                ? ['interpolate', ['linear'], ['zoom'], 1.5, ['case', fogged, 0.28, 0], 4.5, ['case', fogged, 0.16, 0], 6, 0]
                : ['interpolate', ['linear'], ['zoom'], 1.5, ['case', fogged, 0.34, 0], 4.5, ['case', fogged, 0.2, 0], 6, 0];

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
                    'fill-color': baseFillColor,
                    'fill-opacity': baseOpacity,
                    'fill-opacity-transition': { duration: 1200, delay: 0 },
                }}
            />
            {tone === 'cloud' && (
                <Layer
                    id="fog-of-war-clouds"
                    beforeId="countries-hover-fill"
                    type="fill"
                    source="natural-earth"
                    filter={fogged}
                    layout={{ visibility }}
                    paint={{
                        'fill-pattern': GLOBE_PATTERN_IDS.cloudFog,
                        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, 0.56, 4.5, 0.3, 6, 0],
                        'fill-opacity-transition': { duration: 1200, delay: 0 },
                    }}
                />
            )}
            <Layer
                id="fog-of-war-explored"
                beforeId="countries-hover-fill"
                type="line"
                source="natural-earth"
                filter={explored}
                layout={{ visibility, 'line-join': 'round' }}
                paint={{
                    'line-color': '#f5b301',
                    'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 1.2, 5, 2.4],
                    'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, 0.92, 6, 0.45],
                }}
            />
        </>
    );
}

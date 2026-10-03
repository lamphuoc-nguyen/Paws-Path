/**
 * Detailed 3D models for landmarks, keyed by Wikidata id. Built from the "World Famous Landmarks"
 * Sketchfab pack by scripts/build-landmark-models.mjs (real height in metres, standing on y=0,
 * centred on the landmark point). Landmarks without a model keep the coloured building extrusion.
 */
export interface LandmarkModel {
    url: string;
    /** Half-width of the model's footprint (m): basemap buildings inside it are hidden. */
    footprint: number;
    /** Real height (m), used to frame the camera. */
    height: number;
    /** Turns the model clockwise (degrees) to match the real monument's orientation. */
    yaw?: number;
}

const base = '/models/landmarks';

const LANDMARK_MODELS: Record<string, LandmarkModel> = {
    Q243: { url: `${base}/eiffel-tower.glb`, footprint: 71, height: 330 }, // Eiffel Tower
    Q41225: { url: `${base}/big-ben.glb`, footprint: 29, height: 96 }, // Big Ben
    Q37200: { url: `${base}/great-pyramid.glb`, footprint: 118, height: 139 }, // Great Pyramid of Giza
    Q9141: { url: `${base}/taj-mahal.glb`, footprint: 70, height: 73 }, // Taj Mahal
    Q10285: { url: `${base}/colosseum.glb`, footprint: 47, height: 48 }, // Colosseum
    Q45178: { url: `${base}/sydney-opera-house.glb`, footprint: 93, height: 65 }, // Sydney Opera House
    Q5859: { url: `${base}/chichen-itza.glb`, footprint: 40, height: 30 }, // Chichen Itza
    Q9202: { url: `${base}/statue-of-liberty.glb`, footprint: 14, height: 93 }, // Statue of Liberty
    Q79961: { url: `${base}/christ-the-redeemer.glb`, footprint: 15, height: 38 }, // Christ the Redeemer
    Q12495: { url: `${base}/burj-khalifa.glb`, footprint: 72, height: 828 }, // Burj Khalifa
    Q134883: { url: `${base}/cn-tower.glb`, footprint: 56, height: 553 }, // CN Tower
};

export function landmarkModel(wikidataId: string): LandmarkModel | null {
    return LANDMARK_MODELS[wikidataId] ?? null;
}

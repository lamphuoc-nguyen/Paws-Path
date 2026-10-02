import apiClient from "./apiClient";

export interface LandmarkSummary {
    id: string;
    countryIso2: string;
    countryNameEn: string;
    countryNameVi: string | null;
    nameEn: string;
    nameVi: string | null;
    latitude: number;
    longitude: number;
}

export interface LandmarkDetail extends LandmarkSummary {
    wikidataId: string;
    categoryEn: string | null;
    categoryVi: string | null;
    descriptionEn: string | null;
    descriptionVi: string | null;
    wikipediaEn: string | null;
    wikipediaVi: string | null;
    imageUrl: string | null;
    imagePageUrl: string | null;
    imageLicense: string | null;
    imageArtist: string | null;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

// Static seed data: cache for the session so re-opening the map doesn't refetch.
let listPromise: Promise<LandmarkSummary[]> | null = null;
const detailCache = new Map<string, Promise<LandmarkDetail>>();

export const landmarkApi = {
    list(): Promise<LandmarkSummary[]> {
        listPromise ??= apiClient
            .get<ApiWrapper<LandmarkSummary[]>>("/earth/landmarks")
            .then((r) => r.data.data)
            .catch((e) => {
                listPromise = null;
                throw e;
            });
        return listPromise;
    },

    detail(id: string): Promise<LandmarkDetail> {
        let p = detailCache.get(id);
        if (!p) {
            p = apiClient
                .get<ApiWrapper<LandmarkDetail>>(`/earth/landmarks/${id}`)
                .then((r) => r.data.data)
                .catch((e) => {
                    detailCache.delete(id);
                    throw e;
                });
            detailCache.set(id, p);
        }
        return p;
    },
};

/** Picks the Vietnamese field when the UI is Vietnamese and it exists, else English. */
export function localized<T extends string | null>(lang: string, vi: T, en: string): string {
    return lang.startsWith("vi") && vi ? vi : en;
}

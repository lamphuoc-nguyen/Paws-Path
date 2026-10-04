import apiClient from './apiClient';

export interface SpeciesReason {
    speciesId: string;
    reasonEn: string;
    reasonVi: string;
    factEn: string;
    factVi: string;
}

export const earthService = {
    // 1. Navigation Fetches
    getContinents: async () => {
        const response = await apiClient.get(`/earth/continents`);
        return response.data.data;
    },

    // Added ': string' type to continentSlug
    getCountriesGeoJson: async (continentSlug: string) => {
        const response = await apiClient.get(`/earth/continents/${continentSlug}/countries/geojson`);
        return response.data;
    },

    // Added ': string' type to countrySlug
    getProvincesGeoJson: async (countrySlug: string) => {
        const response = await apiClient.get(`/earth/countries/${countrySlug}/provinces/geojson`);
        return response.data;
    },

    /** Why each crop / farm animal does well in the province (the Memory Quiz "why" data). */
    getSpeciesReasons: async (provinceSlug: string): Promise<SpeciesReason[]> => {
        const response = await apiClient.get(`/earth/provinces/${provinceSlug}/species-reasons`);
        return response.data.data ?? [];
    },

    // Added ': string' type to slug
    getProvinceDetails: async (slug: string, type: string = 'PROVINCE') => {
        const [climates, minerals, species] = await Promise.all([
            apiClient.get(`/earth/entities/${type}/${slug}/climates`),
            apiClient.get(`/earth/entities/${type}/${slug}/minerals`),
            apiClient.get(`/earth/entities/${type}/${slug}/species`),
        ]);
        return {
            climates: climates.data.data,
            minerals: minerals.data.data,
            species: species.data.data,
        };
    }
};
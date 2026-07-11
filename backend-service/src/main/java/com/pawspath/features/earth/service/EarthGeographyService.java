package com.pawspath.features.earth.service;

import com.pawspath.features.earth.dto.ProvinceDto;
import com.pawspath.features.earth.entity.Continent;
import com.pawspath.features.earth.entity.Country;
import com.pawspath.features.earth.entity.Province;
import com.pawspath.features.earth.repository.ContinentRepository;
import com.pawspath.features.earth.repository.CountryRepository;
import com.pawspath.features.earth.repository.ProvinceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthGeographyService {

    private final ContinentRepository continentRepository;
    private final CountryRepository countryRepository;
    private final ProvinceRepository provinceRepository;

    public List<Continent> getAllContinents() {
        return continentRepository.findAll();
    }

    public List<Country> getCountriesByContinentSlug(String continentSlug) {
        return continentRepository.findBySlug(continentSlug)
                .map(continent -> countryRepository.findByContinentId(continent.getId()))
                .orElse(List.of());
    }

    // ── UPDATED TO MAP TO DTO ──
    public List<ProvinceDto> getProvincesByCountrySlug(String countrySlug) {
        return countryRepository.findBySlug(countrySlug)
                .map(country -> provinceRepository.findByCountryId(country.getId()).stream()
                        .map(province -> ProvinceDto.builder()
                                .id(province.getId())
                                .code(province.getCode())
                                .name(province.getName())
                                .slug(province.getSlug())
                                .centerLat(province.getCenterLat())
                                .centerLng(province.getCenterLng())
                                .boundingBox(province.getBoundingBox())
                                .mapLayerId(province.getMapLayerId())
                                .population(province.getPopulation())
                                .build())
                        .toList())
                .orElse(List.of());
    }

    public String getProvincesGeoJsonByCountrySlug(String countrySlug) {
        return provinceRepository.getProvincesGeoJsonByCountrySlug(countrySlug);
    }

    public String getCountriesGeoJsonByContinentSlug(String continentSlug) {
        return continentRepository.findBySlug(continentSlug)
                .map(continent -> countryRepository.getCountriesGeoJsonByContinentId(continent.getId()))
                .orElse("{\"type\": \"FeatureCollection\", \"features\": []}");
    }

    /**
     * Fetches the population density grid as a GeoJSON string for a specific
     * province.
     */
    public String getProvincePopulationDensity(String provinceSlug) {
        String geoJson = provinceRepository.getPopulationDensityGeoJson(provinceSlug);

        // Fallback to an empty FeatureCollection if no data exists yet
        if (geoJson == null || geoJson.trim().isEmpty()) {
            return "{\"type\":\"FeatureCollection\",\"features\":[]}";
        }

        return geoJson;
    }

    public String getPopulationDensityGeoJsonBySlug(String slug) {
        String geoJson = provinceRepository.getPopulationDensityGeoJsonBySlug(slug);

        if (geoJson == null || geoJson.trim().isEmpty()) {
            return "{\"type\":\"FeatureCollection\",\"features\":[]}";
        }

        return geoJson;
    }
}
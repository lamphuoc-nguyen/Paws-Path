package com.pawspath.features.earth.service;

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

    public List<Province> getProvincesByCountrySlug(String countrySlug) {
        return countryRepository.findBySlug(countrySlug)
                .map(country -> provinceRepository.findByCountryId(country.getId()))
                .orElse(List.of());
    }
}

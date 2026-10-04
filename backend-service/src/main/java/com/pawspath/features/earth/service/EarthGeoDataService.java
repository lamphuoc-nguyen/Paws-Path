package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.*;
import com.pawspath.features.earth.repository.*;
import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.dto.ProvinceDetailsDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthGeoDataService {

    private final GeoClimateRepository geoClimateRepository;
    private final GeoMineralRepository geoMineralRepository;
    private final GeoSpeciesRepository geoSpeciesRepository;
    private final GeoStatisticRepository geoStatisticRepository;
    private final GeoProvinceTitleRepository geoProvinceTitleRepository;
    private final ContinentRepository continentRepository;
    private final CountryRepository countryRepository;
    private final ProvinceRepository provinceRepository;
    private final LuMineralRepository luMineralRepository;
    private final LuClimateRepository luClimateRepository;

    public UUID resolveTargetId(TargetType targetType, String slug) {
        return switch (targetType) {
            case CONTINENT -> continentRepository.findBySlug(slug)
                    .map(Continent::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException
                            .notFound("Không tìm thấy châu lục với slug: " + slug));
            case COUNTRY -> countryRepository.findBySlug(slug)
                    .map(Country::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException
                            .notFound("Không tìm thấy quốc gia với slug: " + slug));
            case PROVINCE -> provinceRepository.findBySlug(slug)
                    .map(Province::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException
                            .notFound("Không tìm thấy tỉnh/bang với slug: " + slug));
        };
    }

    public Set<GeoTargetDto> searchTargetsByNames(List<String> mineralNames, List<String> climateNames) {
        List<UUID> mineralIds = null;
        if (mineralNames != null && !mineralNames.isEmpty()) {
            mineralIds = luMineralRepository.findByNameIn(mineralNames).stream()
                    .map(LuMineral::getId)
                    .toList();
            // FIX: If names were provided but no IDs were found, the search must fail
            // immediately
            if (mineralIds.isEmpty())
                return new HashSet<>();
        }

        List<UUID> climateIds = null;
        if (climateNames != null && !climateNames.isEmpty()) {
            climateIds = luClimateRepository.findByNameIn(climateNames).stream()
                    .map(LuClimate::getId)
                    .toList();
            // FIX: Fast-fail for climates as well
            if (climateIds.isEmpty())
                return new HashSet<>();
        }

        return searchTargets(mineralIds, climateIds);
    }

    public List<GeoClimate> getClimates(TargetType targetType, UUID targetId) {
        return geoClimateRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoMineral> getMinerals(TargetType targetType, UUID targetId) {
        return geoMineralRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoSpecies> getSpecies(TargetType targetType, UUID targetId) {
        return geoSpeciesRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoStatistic> getStatistics(TargetType targetType, UUID targetId, Integer startYear, Integer endYear) {
        if (startYear != null && endYear != null) {
            return geoStatisticRepository.findByTargetTypeAndTargetIdAndYearBetweenOrderByYearAsc(targetType, targetId,
                    startYear, endYear);
        }
        return geoStatisticRepository.findByTargetTypeAndTargetIdOrderByYearAsc(targetType, targetId);
    }

    public Set<GeoTargetDto> searchTargets(List<UUID> mineralIds, List<UUID> climateIds) {
        Set<GeoTargetDto> results = new HashSet<>();
        boolean hasMinerals = mineralIds != null && !mineralIds.isEmpty();
        boolean hasClimates = climateIds != null && !climateIds.isEmpty();

        if (!hasMinerals && !hasClimates) {
            return results;
        }

        Set<GeoTargetDto> mineralTargets = null;
        if (hasMinerals) {
            mineralTargets = new HashSet<>(geoMineralRepository.findTargetsByMineralIds(mineralIds));
        }

        Set<GeoTargetDto> climateTargets = null;
        if (hasClimates) {
            climateTargets = new HashSet<>(geoClimateRepository.findTargetsByClimateIds(climateIds));
        }

        if (hasMinerals && hasClimates) {
            mineralTargets.retainAll(climateTargets); // This intersection logic is excellent!
            return mineralTargets;
        } else if (hasMinerals) {
            return mineralTargets;
        } else {
            return climateTargets;
        }
    }

    public ProvinceDetailsDto getProvinceDetails(UUID targetId) {
        Province province = provinceRepository.findById(targetId).orElse(null);
        if (province == null) {
            return null;
        }

        List<ProvinceDetailsDto.TitleDto> titles = geoProvinceTitleRepository
                .findByTargetTypeAndTargetId(TargetType.PROVINCE, targetId)
                .stream()
                .map(gpt -> new ProvinceDetailsDto.TitleDto(
                        gpt.getTitle().getName(),
                        gpt.getTitle().getIcon(),
                        gpt.getTitle().getNameVi()))
                .toList();

        return ProvinceDetailsDto.builder()
                .description(province.getDescription())
                .funFacts(province.getFunFacts() != null ? province.getFunFacts() : new String[0])
                .formerProvinces(province.getFormerProvinces() != null ? province.getFormerProvinces() : new String[0])
                .titles(titles)
                .descriptionVi(province.getDescriptionVi())
                .funFactsVi(province.getFunFactsVi() != null ? province.getFunFactsVi() : new String[0])
                .build();
    }
}
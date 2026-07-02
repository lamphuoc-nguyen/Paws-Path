package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.LuClimate;
import com.pawspath.features.earth.entity.LuMineral;
import com.pawspath.features.earth.entity.LuSpecies;
import com.pawspath.features.earth.repository.LuClimateRepository;
import com.pawspath.features.earth.repository.LuMineralRepository;
import com.pawspath.features.earth.repository.LuSpeciesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthMasterDataService {
    
    private final LuClimateRepository luClimateRepository;
    private final LuMineralRepository luMineralRepository;
    private final LuSpeciesRepository luSpeciesRepository;

    public List<LuClimate> getAllClimates() {
        return luClimateRepository.findAll();
    }

    public List<LuMineral> getAllMinerals() {
        return luMineralRepository.findAll();
    }

    public List<LuSpecies> getAllSpecies() {
        return luSpeciesRepository.findAll();
    }
}

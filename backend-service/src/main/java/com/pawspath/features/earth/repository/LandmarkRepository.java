package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Landmark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LandmarkRepository extends JpaRepository<Landmark, UUID> {
    List<Landmark> findAllByOrderByCountryNameEnAsc();
}

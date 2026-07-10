package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuTitle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuTitleRepository extends JpaRepository<LuTitle, UUID> {
}

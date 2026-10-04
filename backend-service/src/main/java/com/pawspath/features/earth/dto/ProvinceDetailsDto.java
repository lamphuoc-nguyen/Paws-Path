package com.pawspath.features.earth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProvinceDetailsDto {

    private String description;
    private String[] funFacts;
    private String[] formerProvinces;
    private List<TitleDto> titles;
    /** Vietnamese versions (null / empty when not translated: show the English). */
    private String descriptionVi;
    private String[] funFactsVi;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class TitleDto {
        private String name;
        private String icon;
        private String nameVi;
    }
}

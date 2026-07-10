package com.pawspath.features.user.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Data
@NoArgsConstructor
@Getter
@Setter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserProfileResponse {
    private UUID id;
    private String role;
    // PARENT / TEACHER / SCHOOL_ADMIN / ADMIN
    private String email;
    private String fullName;
    private String phoneNumber;
    private String relationshipType; // chỉ PARENT
    // STUDENT
    private String username;
    private Integer birthYear;
    private String ageBracket;
    private String avatarCode;


}

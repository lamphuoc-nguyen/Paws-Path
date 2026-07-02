package com.pawspath.features.user.dto;

import jakarta.validation.constraints.NotBlank;

public class LinkParentRequest {
    @NotBlank
    private String username;
    @NotBlank
    private String verificationCode;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
}


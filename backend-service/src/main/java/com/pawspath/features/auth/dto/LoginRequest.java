package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Schema(description = "Request đăng nhập")
public class LoginRequest {
    @Schema(description = "Email or username", example = "user@pawspath.com or pth.hs2841", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Identifier không được để trống")
    private String identifier;

    @Schema(description = "Mật khẩu", example = "P@ssword123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Mật khẩu không được để trống")
    private String password;

    public LoginRequest() {}

    public LoginRequest(String identifier, String password) {
        this.identifier = identifier;
        this.password = password;
    }

}


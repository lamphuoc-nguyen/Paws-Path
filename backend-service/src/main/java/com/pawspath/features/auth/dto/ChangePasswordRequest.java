package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Request đổi mật khẩu của user đang đăng nhập")
public class ChangePasswordRequest {

    @Schema(description = "Mật khẩu hiện tại", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Mật khẩu hiện tại không được để trống")
    private String currentPassword;

    // Cùng quy tắc với RegisterRequest.password
    @Schema(description = "Mật khẩu mới", example = "P@ssword123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Mật khẩu mới không được để trống")
    @Pattern(regexp = "^(?=.*[A-Z]).{8,}$", message = "Mật khẩu phải chứa ít nhất 1 chữ cái in hoa và dài từ 8 ký tự trở lên")
    private String newPassword;

    public ChangePasswordRequest() {}

    public ChangePasswordRequest(String currentPassword, String newPassword) {
        this.currentPassword = currentPassword;
        this.newPassword = newPassword;
    }
}

package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Schema(description = "Request đăng ký tài khoản")
public class RegisterRequest {

    @Schema(description = "Họ tên đầy đủ", example = "Nguyễn Văn A", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Họ tên không được để trống")
    @Size(min = 2, max = 255, message = "Họ tên phải từ 2-255 ký tự")
    private String fullName;

    @Schema(description = "Email đăng nhập", example = "user@pawspath.com", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    private String email;

    @Schema(description = "Mật khẩu tối thiểu 8 ký tự, ít nhất 1 chữ hoa", example = "Password123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Mật khẩu không được để trống")
    @jakarta.validation.constraints.Pattern(regexp = "^(?=.*[A-Z]).{8,}$", message = "Mật khẩu phải chứa ít nhất 1 chữ cái in hoa và dài từ 8 ký tự trở lên")
    private String password;

    @Schema(description = "Vai trò đăng ký (PARENT, TEACHER, SCHOOL_ADMIN)", example = "PARENT")
    private String role;

    @Schema(description = "Mối quan hệ với học sinh (PARENT, GRANDPARENT, LEGAL_GUARDIAN, OTHER). Bắt buộc với PARENT.", example = "PARENT")
    private String relationshipType;

    public RegisterRequest() {}

    public RegisterRequest(String fullName, String email, String password) {
        this.fullName = fullName;
        this.email = email;
        this.password = password;
    }

}


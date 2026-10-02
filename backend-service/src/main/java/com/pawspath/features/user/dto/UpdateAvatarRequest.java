package com.pawspath.features.user.dto;

import lombok.Data;

/** New DiceBear avatar "style:seed"; null or blank resets to the default avatar. */
@Data
public class UpdateAvatarRequest {
    private String avatarCode;
}

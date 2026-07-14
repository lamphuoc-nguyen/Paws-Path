package com.pawspath.features.user.exception;

import com.pawspath.common.exception.AppException;
import org.springframework.http.HttpStatus;

public class AlreadyDiscoveredException extends AppException {
    public AlreadyDiscoveredException(String message) {
        super(HttpStatus.CONFLICT, "ALREADY_DISCOVERED", message);
    }
}

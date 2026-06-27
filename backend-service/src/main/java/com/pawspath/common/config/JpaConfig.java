package com.pawspath.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing
public class JpaConfig {
    // Kích hoạt @CreatedDate và @LastModifiedDate trong BaseEntity
}

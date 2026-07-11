package com.pawspath.common.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Loads .env file as a Spring PropertySource before application starts.
 * This allows .env variables to be used in application.yml placeholders.
 */
@Component
public class DotenvPropertySourceInitializer implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        ConfigurableEnvironment environment = applicationContext.getEnvironment();

        // Load .env file from current directory
        Dotenv dotenv = Dotenv.configure()
                .directory(".")
                .ignoreIfMissing()
                .load();

        if (!dotenv.entries().isEmpty()) {
            Map<String, Object> properties = new HashMap<>();
            for (var entry : dotenv.entries()) {
                properties.put(entry.getKey(), entry.getValue());
            }

            // Add as a property source with high precedence
            environment.getPropertySources().addFirst(
                    new MapPropertySource("dotenv", properties)
            );
        }
    }
}
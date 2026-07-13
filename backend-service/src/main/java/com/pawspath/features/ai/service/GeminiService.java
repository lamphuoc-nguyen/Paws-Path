package com.pawspath.features.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.ai.dto.AiChatRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    private static final int MAX_ATTEMPTS = 3;

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public GeminiService(
            RestClient.Builder restClientBuilder,
            @Value("${gemini.base-url}") String baseUrl,
            @Value("${gemini.api-key:}") String apiKey,
            @Value("${gemini.model}") String model
    ) {
        this.restClient = restClientBuilder.baseUrl(baseUrl).build();
        this.apiKey = apiKey;
        this.model = model;
    }

    public String chat(AiChatRequest request) {
        if (apiKey == null || apiKey.isBlank()) {
            throw unavailable("Gemini API chưa được cấu hình trên máy chủ");
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", model);
        payload.put("messages", request.messages());
        payload.put("response_format", Map.of("type", "json_object"));

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                JsonNode response = restClient.post()
                        .uri("/chat/completions")
                        .header("Authorization", "Bearer " + apiKey)
                        .body(payload)
                        .retrieve()
                        .body(JsonNode.class);

                String content = response == null
                        ? null
                        : response.path("choices").path(0).path("message").path("content").asText(null);

                if (content == null || content.isBlank()) {
                    log.error("Gemini returned an invalid response structure");
                    throw unavailable("Gemini không trả về nội dung hợp lệ");
                }

                return content;
            } catch (RestClientResponseException ex) {
                if (isTransient(ex.getStatusCode().value()) && attempt < MAX_ATTEMPTS) {
                    log.warn("Gemini request failed with status {}, retrying ({}/{})",
                            ex.getStatusCode(), attempt, MAX_ATTEMPTS);
                    waitBeforeRetry(attempt);
                    continue;
                }
                log.error("Gemini request failed with status {}", ex.getStatusCode());
                throw unavailable("Không thể nhận phản hồi từ Gemini");
            } catch (RestClientException ex) {
                log.error("Cannot connect to Gemini", ex);
                throw unavailable("Không thể kết nối tới Gemini");
            }
        }

        throw unavailable("Không thể nhận phản hồi từ Gemini");
    }

    private boolean isTransient(int statusCode) {
        return statusCode == 408 || statusCode == 429 || statusCode >= 500;
    }

    private void waitBeforeRetry(int attempt) {
        try {
            Thread.sleep(500L * (1L << (attempt - 1)));
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw unavailable("Yêu cầu Gemini đã bị gián đoạn");
        }
    }

    private AppException unavailable(String message) {
        return new AppException(HttpStatus.SERVICE_UNAVAILABLE, "GEMINI_UNAVAILABLE", message);
    }
}

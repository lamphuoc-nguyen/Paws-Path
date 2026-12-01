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

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.Base64;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    private static final int MAX_ATTEMPTS = 3;
    private static final String TTS_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent";
    private static final int TTS_CACHE_MAX = 64;

    private final RestClient restClient;
    private final RestClient ttsClient;
    private final String apiKey;
    private final String model;
    private final Map<String, byte[]> ttsCache = Collections.synchronizedMap(
            new LinkedHashMap<>(TTS_CACHE_MAX + 1, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, byte[]> eldest) {
                    return size() > TTS_CACHE_MAX;
                }
            }
    );

    public GeminiService(
            RestClient.Builder restClientBuilder,
            @Value("${gemini.base-url}") String baseUrl,
            @Value("${gemini.api-key:}") String apiKey,
            @Value("${gemini.model}") String model
    ) {
        this.restClient = restClientBuilder.baseUrl(baseUrl).build();
        this.ttsClient = RestClient.builder().build();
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

    /**
     * Synthesizes Mai's spoken voice (Vietnamese or English) using Gemini 2.5 Flash TTS
     * with voice "Aoede" and caches the resulting 24kHz WAV bytes in memory.
     */
    public byte[] synthesizeSpeech(String text, String lang, String emotion) {
        if (apiKey == null || apiKey.isBlank()) {
            throw unavailable("Gemini API chưa được cấu hình trên máy chủ");
        }

        String safeLang = (lang != null && lang.toLowerCase().startsWith("en")) ? "en" : "vi";
        String safeEmotion = (emotion == null || emotion.isBlank()) ? "happy" : emotion.toLowerCase();
        String cacheKey = safeLang + "|" + safeEmotion + "|" + text.trim();

        byte[] cached = ttsCache.get(cacheKey);
        if (cached != null) return cached;

        String styleCue = switch (safeEmotion) {
            case "surprised", "amazed" -> "in an excited, delighted voice";
            case "thinking" -> "in a gentle, curious, thoughtful voice";
            case "cozy" -> "in a warm, gentle, encouraging voice";
            default -> "in a cheerful, warm, friendly young guide voice";
        };
        String langName = "en".equals(safeLang) ? "English" : "Vietnamese";
        String prompt = "Read aloud " + styleCue + " in natural " + langName + " for a young explorer. Speak ONLY the text below:\n" + text.trim();

        Map<String, Object> payload = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of(
                        "responseModalities", List.of("AUDIO"),
                        "speechConfig", Map.of(
                                "voiceConfig", Map.of(
                                        "prebuiltVoiceConfig", Map.of("voiceName", "Aoede")
                                )
                        )
                )
        );

        try {
            JsonNode response = ttsClient.post()
                    .uri(TTS_URL + "?key=" + apiKey)
                    .body(payload)
                    .retrieve()
                    .body(JsonNode.class);

            JsonNode inlineData = response == null
                    ? null
                    : response.path("candidates").path(0).path("content").path("parts").path(0).path("inlineData");
            String b64 = inlineData == null ? null : inlineData.path("data").asText(null);
            if (b64 == null || b64.isBlank()) {
                log.warn("Gemini TTS returned empty audio payload");
                throw unavailable("Không tạo được giọng nói lúc này");
            }

            String mimeType = inlineData.path("mimeType").asText("audio/L16;codec=pcm;rate=24000");
            byte[] raw = Base64.getDecoder().decode(b64);
            byte[] wav = mimeType.toLowerCase().contains("wav") ? raw : wrapPcmAsWav(raw, 24000, 1, 16);
            ttsCache.put(cacheKey, wav);
            return wav;
        } catch (RestClientException ex) {
            log.warn("Gemini TTS request failed: {}", ex.getMessage());
            throw unavailable("Không tạo được giọng nói lúc này");
        }
    }

    private static byte[] wrapPcmAsWav(byte[] pcm, int sampleRate, int channels, int bitsPerSample) {
        int byteRate = sampleRate * channels * bitsPerSample / 8;
        int blockAlign = channels * bitsPerSample / 8;
        ByteBuffer header = ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN);
        header.put(new byte[]{'R', 'I', 'F', 'F'});
        header.putInt(36 + pcm.length);
        header.put(new byte[]{'W', 'A', 'V', 'E'});
        header.put(new byte[]{'f', 'm', 't', ' '});
        header.putInt(16);
        header.putShort((short) 1); // PCM
        header.putShort((short) channels);
        header.putInt(sampleRate);
        header.putInt(byteRate);
        header.putShort((short) blockAlign);
        header.putShort((short) bitsPerSample);
        header.put(new byte[]{'d', 'a', 't', 'a'});
        header.putInt(pcm.length);

        ByteArrayOutputStream out = new ByteArrayOutputStream(44 + pcm.length);
        out.writeBytes(header.array());
        out.writeBytes(pcm);
        return out.toByteArray();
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

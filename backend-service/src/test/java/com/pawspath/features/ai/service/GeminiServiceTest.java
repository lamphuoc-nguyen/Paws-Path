package com.pawspath.features.ai.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.ai.dto.AiChatRequest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.ExpectedCount.times;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withRawStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class GeminiServiceTest {

    private static final String BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
    private static final String SUCCESS_BODY =
            "{\"choices\":[{\"message\":{\"content\":\"{\\\"type\\\":\\\"chat\\\",\\\"emotion\\\":\\\"happy\\\",\\\"text\\\":\\\"Xin chào!\\\"}\"}}]}";

    @Test
    void chatReturnsAssistantContent() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        GeminiService service = new GeminiService(builder, BASE_URL, "test-key", "gemini-test");

        server.expect(requestTo(BASE_URL + "/chat/completions"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer test-key"))
                .andExpect(jsonPath("$.model").value("gemini-test"))
                .andExpect(jsonPath("$.messages[0].role").value("user"))
                .andRespond(withSuccess(SUCCESS_BODY, MediaType.APPLICATION_JSON));

        assertThat(service.chat(request("Xin chào"))).contains("Xin chào!");
        server.verify();
    }

    @Test
    void chatRetriesTransientFailures() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        GeminiService service = new GeminiService(builder, BASE_URL, "test-key", "gemini-test");

        server.expect(times(2), requestTo(BASE_URL + "/chat/completions"))
                .andRespond(withRawStatus(503));
        server.expect(requestTo(BASE_URL + "/chat/completions"))
                .andRespond(withSuccess(SUCCESS_BODY, MediaType.APPLICATION_JSON));

        assertThat(service.chat(request("Xin chào"))).contains("Xin chào!");
        server.verify();
    }

    @Test
    void chatFailsCleanlyWhenApiKeyIsMissing() {
        GeminiService service = new GeminiService(RestClient.builder(), BASE_URL, "", "gemini-test");

        assertThatThrownBy(() -> service.chat(request("Xin chào")))
                .isInstanceOf(AppException.class)
                .satisfies(error -> assertThat(((AppException) error).getStatus())
                        .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
    }

    @Test
    void chatDoesNotLeakUpstreamErrorDetails() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        GeminiService service = new GeminiService(builder, BASE_URL, "test-key", "gemini-test");

        server.expect(requestTo(BASE_URL + "/chat/completions"))
                .andRespond(withRawStatus(403).body("secret upstream details"));

        assertThatThrownBy(() -> service.chat(request("Xin chào")))
                .isInstanceOf(AppException.class)
                .hasMessage("Không thể nhận phản hồi từ Gemini");
        server.verify();
    }

    private AiChatRequest request(String content) {
        return new AiChatRequest(List.of(new AiChatRequest.Message("user", content)));
    }
}

package com.intentos.backend.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class GroqClient {

    private final RestClient restClient;
    private final String model;
    private final String answerModel;

    public GroqClient(@Value("${groq.api.key}") String apiKey,
                      @Value("${groq.model}") String model,
                      @Value("${groq.answer-model}") String answerModel) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(30));
        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .baseUrl("https://api.groq.com/openai/v1")
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .build();
        this.model = model;
        this.answerModel = answerModel;
    }

    public Map<String, Object> chatJson(String systemPrompt, String userMessage) {
        String content;
        try {
            content = call(model, systemPrompt, userMessage, true, 2000);
        } catch (Exception primaryError) {
            content = call(answerModel, systemPrompt, userMessage, true, 2000);
        }
        content = content.trim();
        if (content.startsWith("```")) {
            content = content.replaceAll("^```(json)?", "").replaceAll("```$", "").trim();
        }
        return JsonParserFactory.getJsonParser().parseMap(content);
    }

    public String chatFast(String systemPrompt, String userMessage) {
        return call(answerModel, systemPrompt, userMessage, false, 800);
    }

    @SuppressWarnings("unchecked")
    private String call(String modelName, String systemPrompt, String userMessage, boolean jsonMode, int maxTokens) {
        Map<String, Object> body = new HashMap<>();
        body.put("model", modelName);
        body.put("temperature", 0.1);
        body.put("max_completion_tokens", maxTokens);
        body.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", userMessage)
        ));
        if (jsonMode) {
            body.put("response_format", Map.of("type", "json_object"));
        }
        if (modelName.startsWith("openai/gpt-oss")) {
            body.put("reasoning_effort", "low");
        }

        Map<String, Object> response;
        try {
            response = restClient.post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
        } catch (RestClientResponseException e) {
            throw new IllegalStateException("Groq " + e.getStatusCode().value() + " for " + modelName
                    + ": " + e.getResponseBodyAsString());
        }

        if (response == null || response.get("choices") == null) {
            throw new IllegalStateException("Empty response from Groq");
        }
        List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        Object content = message.get("content");
        if (content == null || content.toString().isBlank()) {
            throw new IllegalStateException("Groq returned no content for " + modelName);
        }
        return content.toString();
    }
}
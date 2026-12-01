package com.intentos.backend.dto;

public record IntentRequest(
        String text,
        String userEmail
) {
}
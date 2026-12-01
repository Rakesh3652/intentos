package com.intentos.backend.dto;

import com.intentos.backend.model.ActionStatus;

import java.util.Map;

public record StepResultDto(
        int stepNumber,
        String action,
        Map<String, Object> args,
        String reason,
        ActionStatus status,
        String message,
        Object data,
        Map<String, Object> ui
) {
}
package com.intentos.backend.dto;

import com.intentos.backend.model.Role;

import java.util.List;

public record IntentResponse(
        String traceId,
        String intent,
        String userName,
        Role role,
        String summary,
        String answer,
        String clarification,
        List<StepResultDto> steps
) {
}
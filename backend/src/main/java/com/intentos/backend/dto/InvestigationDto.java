package com.intentos.backend.dto;

public record InvestigationDto(
        OrderDto order,
        PaymentDto payment,
        long sameReasonLast7Days,
        String rootCause,
        String suggestedFix
) {
}
package com.intentos.backend.dto;

import com.intentos.backend.model.Payment;
import com.intentos.backend.model.PaymentMethod;
import com.intentos.backend.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentDto(
        Long id,
        Long orderNumber,
        BigDecimal amount,
        PaymentMethod method,
        PaymentStatus status,
        String failureReason,
        String gatewayCode,
        Integer attempts,
        LocalDateTime createdAt
) {
    public static PaymentDto from(Payment payment) {
        return new PaymentDto(
                payment.getId(),
                payment.getCustomerOrder().getOrderNumber(),
                payment.getAmount(),
                payment.getMethod(),
                payment.getStatus(),
                payment.getFailureReason(),
                payment.getGatewayCode(),
                payment.getAttempts(),
                payment.getCreatedAt()
        );
    }
}
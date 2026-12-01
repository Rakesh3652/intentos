package com.intentos.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record ReportDto(
        LocalDate from,
        LocalDate to,
        long totalOrders,
        long successfulOrders,
        long failedOrders,
        BigDecimal revenue,
        double failureRatePercent,
        Map<String, BigDecimal> revenueByCategory,
        Map<String, Long> failureReasons,
        List<String> topProducts
) {
}
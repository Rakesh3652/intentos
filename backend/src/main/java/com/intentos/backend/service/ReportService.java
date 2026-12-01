package com.intentos.backend.service;

import com.intentos.backend.dto.ReportDto;
import com.intentos.backend.model.CustomerOrder;
import com.intentos.backend.model.OrderStatus;
import com.intentos.backend.model.Payment;
import com.intentos.backend.model.PaymentStatus;
import com.intentos.backend.repository.CustomerOrderRepository;
import com.intentos.backend.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private static final Set<OrderStatus> SUCCESS_STATUSES =
            Set.of(OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED);

    private final CustomerOrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    @Transactional(readOnly = true)
    public ReportDto lastMonth() {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        return generate(lastMonth.atDay(1), lastMonth.atEndOfMonth());
    }

    @Transactional(readOnly = true)
    public ReportDto generate(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new IllegalArgumentException("Start date must be before end date");
        }
        LocalDateTime start = from.atStartOfDay();
        LocalDateTime end = to.atTime(LocalTime.MAX);

        List<CustomerOrder> orders = orderRepository.findByCreatedAtBetween(start, end);
        List<Payment> payments = paymentRepository.findByCreatedAtBetween(start, end);

        List<CustomerOrder> successful = orders.stream()
                .filter(o -> SUCCESS_STATUSES.contains(o.getStatus()))
                .toList();

        long failed = orders.stream()
                .filter(o -> o.getStatus() == OrderStatus.PAYMENT_FAILED)
                .count();

        BigDecimal revenue = successful.stream()
                .map(CustomerOrder::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        double failureRate = orders.isEmpty() ? 0 : Math.round(failed * 1000.0 / orders.size()) / 10.0;

        Map<String, BigDecimal> revenueByCategory = successful.stream()
                .collect(Collectors.groupingBy(
                        o -> o.getProduct().getCategory(),
                        TreeMap::new,
                        Collectors.reducing(BigDecimal.ZERO, CustomerOrder::getTotalAmount, BigDecimal::add)));

        Map<String, Long> failureReasons = payments.stream()
                .filter(p -> p.getStatus() == PaymentStatus.FAILED)
                .collect(Collectors.groupingBy(Payment::getFailureReason, TreeMap::new, Collectors.counting()));

        List<String> topProducts = successful.stream()
                .collect(Collectors.groupingBy(o -> o.getProduct().getName(), Collectors.summingInt(CustomerOrder::getQuantity)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(3)
                .map(e -> e.getKey() + " (" + e.getValue() + " sold)")
                .toList();

        return new ReportDto(
                from,
                to,
                orders.size(),
                successful.size(),
                failed,
                revenue,
                failureRate,
                revenueByCategory,
                failureReasons,
                topProducts
        );
    }
}
package com.intentos.backend.service;

import com.intentos.backend.dto.InvestigationDto;
import com.intentos.backend.dto.OrderDto;
import com.intentos.backend.dto.PaymentDto;
import com.intentos.backend.exception.NotFoundException;
import com.intentos.backend.model.CustomerOrder;
import com.intentos.backend.model.OrderStatus;
import com.intentos.backend.model.Payment;
import com.intentos.backend.model.PaymentStatus;
import com.intentos.backend.repository.CustomerOrderRepository;
import com.intentos.backend.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final CustomerOrderRepository orderRepository;

    @Transactional(readOnly = true)
    public List<PaymentDto> getPayments(PaymentStatus status) {
        List<Payment> payments = status == null ? paymentRepository.findAll() : paymentRepository.findByStatus(status);
        return payments.stream()
                .sorted(Comparator.comparing(Payment::getCreatedAt).reversed())
                .map(PaymentDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PaymentDto getPaymentByOrder(Long orderNumber) {
        return PaymentDto.from(findPayment(orderNumber));
    }

    @Transactional(readOnly = true)
    public InvestigationDto investigate(Long orderNumber) {
        Payment payment = findPayment(orderNumber);
        if (payment.getStatus() != PaymentStatus.FAILED) {
            throw new IllegalStateException(
                    "Payment for order " + orderNumber + " did not fail. Its status is " + payment.getStatus());
        }
        long sameReason = paymentRepository
                .findByStatusAndCreatedAtAfter(PaymentStatus.FAILED, LocalDateTime.now().minusDays(7))
                .stream()
                .filter(p -> payment.getFailureReason().equals(p.getFailureReason()))
                .count();
        return new InvestigationDto(
                OrderDto.from(payment.getCustomerOrder()),
                PaymentDto.from(payment),
                sameReason,
                payment.getFailureReason() + " (" + payment.getGatewayCode() + ")",
                suggestFix(payment.getGatewayCode())
        );
    }

    @Transactional
    public PaymentDto refund(Long orderNumber) {
        Payment payment = findPayment(orderNumber);
        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new IllegalStateException(
                    "Only successful payments can be refunded. This one is " + payment.getStatus());
        }
        payment.setStatus(PaymentStatus.REFUNDED);
        CustomerOrder order = payment.getCustomerOrder();
        order.setStatus(OrderStatus.REFUNDED);
        orderRepository.save(order);
        return PaymentDto.from(paymentRepository.save(payment));
    }

    private Payment findPayment(Long orderNumber) {
        return paymentRepository.findByCustomerOrderOrderNumber(orderNumber)
                .orElseThrow(() -> new NotFoundException("No payment found for order " + orderNumber));
    }

    private String suggestFix(String gatewayCode) {
        if (gatewayCode == null) {
            return "Check the payment gateway dashboard";
        }
        return switch (gatewayCode) {
            case "ERR_FUNDS" -> "Ask the customer to retry with another payment method";
            case "ERR_TIMEOUT" -> "Bank-side issue. Ask the customer to retry in a few minutes";
            case "ERR_CARD_EXPIRED" -> "Ask the customer to update their card details";
            case "ERR_UPI_PIN" -> "Ask the customer to reset their UPI PIN or use another method";
            case "ERR_DECLINED" -> "Ask the customer to contact their bank";
            default -> "Check the payment gateway dashboard";
        };
    }
}
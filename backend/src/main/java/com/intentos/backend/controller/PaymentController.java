package com.intentos.backend.controller;

import com.intentos.backend.dto.InvestigationDto;
import com.intentos.backend.dto.PaymentDto;
import com.intentos.backend.model.PaymentStatus;
import com.intentos.backend.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping
    public List<PaymentDto> getPayments(@RequestParam(required = false) PaymentStatus status) {
        return paymentService.getPayments(status);
    }

    @GetMapping("/order/{orderNumber}")
    public PaymentDto getPaymentByOrder(@PathVariable Long orderNumber) {
        return paymentService.getPaymentByOrder(orderNumber);
    }

    @GetMapping("/order/{orderNumber}/investigate")
    public InvestigationDto investigate(@PathVariable Long orderNumber) {
        return paymentService.investigate(orderNumber);
    }

    @PostMapping("/order/{orderNumber}/refund")
    public PaymentDto refund(@PathVariable Long orderNumber) {
        return paymentService.refund(orderNumber);
    }
}
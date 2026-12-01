package com.intentos.backend.controller;

import com.intentos.backend.dto.OrderDto;
import com.intentos.backend.model.OrderStatus;
import com.intentos.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public List<OrderDto> getOrders(@RequestParam(required = false) OrderStatus status) {
        return orderService.getOrders(status);
    }

    @GetMapping("/{orderNumber}")
    public OrderDto getOrder(@PathVariable Long orderNumber) {
        return orderService.getOrder(orderNumber);
    }
}
package com.intentos.backend.service;

import com.intentos.backend.dto.OrderDto;
import com.intentos.backend.exception.NotFoundException;
import com.intentos.backend.model.CustomerOrder;
import com.intentos.backend.model.OrderStatus;
import com.intentos.backend.repository.CustomerOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CustomerOrderRepository orderRepository;

    @Transactional(readOnly = true)
    public List<OrderDto> getOrders(OrderStatus status) {
        List<CustomerOrder> orders = status == null
                ? orderRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                : orderRepository.findByStatus(status).stream()
                    .sorted(Comparator.comparing(CustomerOrder::getCreatedAt).reversed())
                    .toList();
        return orders.stream().map(OrderDto::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getOrder(Long orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber)
                .map(OrderDto::from)
                .orElseThrow(() -> new NotFoundException("Order " + orderNumber + " not found"));
    }
}
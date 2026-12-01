package com.intentos.backend.repository;

import com.intentos.backend.model.CustomerOrder;
import com.intentos.backend.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {

    Optional<CustomerOrder> findByOrderNumber(Long orderNumber);

    List<CustomerOrder> findByStatus(OrderStatus status);

    List<CustomerOrder> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
}
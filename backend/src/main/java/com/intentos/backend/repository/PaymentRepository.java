package com.intentos.backend.repository;

import com.intentos.backend.model.Payment;
import com.intentos.backend.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByCustomerOrderOrderNumber(Long orderNumber);

    List<Payment> findByStatus(PaymentStatus status);

    List<Payment> findByStatusAndCreatedAtAfter(PaymentStatus status, LocalDateTime after);

    List<Payment> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
}
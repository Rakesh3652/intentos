package com.intentos.backend.repository;

import com.intentos.backend.model.Payment;
import com.intentos.backend.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("select p from Payment p join fetch p.customerOrder o join fetch o.product order by p.createdAt desc")
    List<Payment> findAllWithOrder();

    @Query("select p from Payment p join fetch p.customerOrder o join fetch o.product "
            + "where p.status = :status order by p.createdAt desc")
    List<Payment> findByStatusWithOrder(@Param("status") PaymentStatus status);

    @Query("select p from Payment p join fetch p.customerOrder o join fetch o.product "
            + "where o.orderNumber = :orderNumber")
    Optional<Payment> findByOrderNumberWithOrder(@Param("orderNumber") Long orderNumber);

    @Query("select count(p) from Payment p where p.status = :status "
            + "and p.failureReason = :reason and p.createdAt > :after")
    long countSameFailures(@Param("status") PaymentStatus status,
                           @Param("reason") String reason,
                           @Param("after") LocalDateTime after);

    @Query("select p.failureReason, count(p) from Payment p where p.status = :status "
            + "and p.createdAt between :start and :end group by p.failureReason")
    List<Object[]> countFailureReasons(@Param("status") PaymentStatus status,
                                       @Param("start") LocalDateTime start,
                                       @Param("end") LocalDateTime end);
}
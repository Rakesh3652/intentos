package com.intentos.backend.repository;

import com.intentos.backend.model.CustomerOrder;
import com.intentos.backend.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {

    @Query("select o from CustomerOrder o join fetch o.product order by o.createdAt desc")
    List<CustomerOrder> findAllWithProduct();

    @Query("select o from CustomerOrder o join fetch o.product where o.status = :status order by o.createdAt desc")
    List<CustomerOrder> findByStatusWithProduct(@Param("status") OrderStatus status);

    @Query("select o from CustomerOrder o join fetch o.product where o.orderNumber = :orderNumber")
    Optional<CustomerOrder> findByOrderNumberWithProduct(@Param("orderNumber") Long orderNumber);

    @Query("select o from CustomerOrder o join fetch o.product where o.createdAt between :start and :end")
    List<CustomerOrder> findByCreatedAtBetweenWithProduct(@Param("start") LocalDateTime start,
                                                          @Param("end") LocalDateTime end);
}
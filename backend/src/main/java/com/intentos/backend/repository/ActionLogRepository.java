package com.intentos.backend.repository;

import com.intentos.backend.model.ActionLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActionLogRepository extends JpaRepository<ActionLog, Long> {

    List<ActionLog> findByTraceIdOrderByStepNumberAsc(String traceId);

    List<ActionLog> findTop50ByOrderByCreatedAtDesc();
}
package com.intentos.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "action_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String traceId;

    private String userName;

    @Enumerated(EnumType.STRING)
    private Role userRole;

    @Column(length = 1000)
    private String intentText;

    private Integer stepNumber;

    private String actionName;

    @Column(columnDefinition = "TEXT")
    private String details;

    @Enumerated(EnumType.STRING)
    private ActionStatus status;

    private LocalDateTime createdAt;
}
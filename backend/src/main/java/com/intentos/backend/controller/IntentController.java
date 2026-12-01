package com.intentos.backend.controller;

import com.intentos.backend.ai.IntentService;
import com.intentos.backend.dto.IntentRequest;
import com.intentos.backend.dto.IntentResponse;
import com.intentos.backend.model.ActionLog;
import com.intentos.backend.repository.ActionLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/intent")
@RequiredArgsConstructor
public class IntentController {

    private final IntentService intentService;
    private final ActionLogRepository actionLogRepository;

    @PostMapping
    public IntentResponse run(@RequestBody IntentRequest request) {
        return intentService.handle(request);
    }

    @GetMapping("/history")
    public List<ActionLog> history() {
        return actionLogRepository.findTop50ByOrderByCreatedAtDesc();
    }

    @GetMapping("/trace/{traceId}")
    public List<ActionLog> trace(@PathVariable String traceId) {
        return actionLogRepository.findByTraceIdOrderByStepNumberAsc(traceId);
    }
}
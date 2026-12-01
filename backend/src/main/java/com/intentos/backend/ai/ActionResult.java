package com.intentos.backend.ai;

import java.util.Map;

public record ActionResult(
        String message,
        Object data,
        Map<String, Object> ui
) {
}
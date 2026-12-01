package com.intentos.backend.ai;

import com.intentos.backend.model.Role;

import java.util.Map;
import java.util.Set;
import java.util.function.Function;

public record ActionDefinition(
        String name,
        String args,
        String description,
        Set<Role> allowedRoles,
        Function<Map<String, Object>, ActionResult> handler
) {
}
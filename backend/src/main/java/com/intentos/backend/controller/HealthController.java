// "package" = which folder this file lives in. Must match the folder path exactly.
package com.intentos.backend.controller;

// Import = bring in ready-made tools from Spring so we can use them below
import org.springframework.web.bind.annotation.GetMapping;     // marks a method that answers GET requests
import org.springframework.web.bind.annotation.RequestMapping; // sets a common URL start for the whole class
import org.springframework.web.bind.annotation.RestController; // marks this class as an API class

import java.util.Map; // Map = a key/value pair list, like {"status": "ok"}

// @RestController = "this class answers web requests and returns data (JSON), not web pages"
@RestController
// @RequestMapping("/api") = every URL in this class starts with /api
@RequestMapping("/api")
public class HealthController {

    // @GetMapping("/health") = when someone opens /api/health in the browser, run this method
    @GetMapping("/health")
    public Map<String, String> health() {
        // Map.of(...) makes a small fixed Map: "status" -> "ok", "app" -> "IntentOS"
        // Spring turns it into JSON automatically: {"status":"ok","app":"IntentOS"}
        return Map.of("status", "ok", "app", "IntentOS");
    }
}
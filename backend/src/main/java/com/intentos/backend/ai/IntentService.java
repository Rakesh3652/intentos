package com.intentos.backend.ai;

import com.intentos.backend.dto.IntentRequest;
import com.intentos.backend.dto.IntentResponse;
import com.intentos.backend.dto.StepResultDto;
import com.intentos.backend.exception.NotFoundException;
import com.intentos.backend.model.ActionLog;
import com.intentos.backend.model.ActionStatus;
import com.intentos.backend.model.AppUser;
import com.intentos.backend.repository.ActionLogRepository;
import com.intentos.backend.repository.AppUserRepository;
import com.intentos.backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class IntentService {

    private static final int MAX_STEPS = 6;
    private static final int MAX_DATA_CHARS = 1200;

    private static final String ANSWER_PROMPT = """
            You are IntentOS, the assistant inside the NovaMart store admin console.
            You get the user's goal and the results of the actions the app just ran.
            Write a short, clear answer (2 to 3 sentences) for a store operator.
            Use only facts from the results. Use ₹ for money.
            If a step was BLOCKED or FAILED, say so plainly and tell the user what they can do next.
            Plain text only, no markdown.
            """;

    private final GroqClient groqClient;
    private final ActionRegistry actionRegistry;
    private final AppUserRepository userRepository;
    private final ActionLogRepository actionLogRepository;
    private final ProductService productService;

    private volatile String catalogCache;

    public IntentResponse handle(IntentRequest request) {
        long started = System.currentTimeMillis();

        if (request.text() == null || request.text().isBlank()) {
            throw new IllegalArgumentException("Type what you want to do");
        }
        AppUser user = userRepository.findByEmail(request.userEmail())
                .orElseThrow(() -> new NotFoundException("User " + request.userEmail() + " not found"));
        String intent = request.text().trim();
        String traceId = UUID.randomUUID().toString().substring(0, 8);
        List<ActionLog> logs = new ArrayList<>();

        Map<String, Object> plan;
        try {
            plan = groqClient.chatJson(buildPlannerPrompt(), intent);
        } catch (Exception e) {
            log.warn("Planner failed for trace {}: {}", traceId, e.getMessage());
            logs.add(logEntry(traceId, user, intent, 0, "plan", ActionStatus.FAILED, "Planner error: " + e.getMessage()));
            actionLogRepository.saveAll(logs);
            return new IntentResponse(traceId, intent, user.getName(), user.getRole(),
                    "Planner unavailable",
                    "The AI planner is not reachable right now. Please try again in a moment.",
                    null, List.of());
        }
        long planned = System.currentTimeMillis();

        String summary = asText(plan.get("summary"));
        String clarification = asText(plan.get("clarification"));
        List<Map<String, Object>> rawSteps = toStepList(plan.get("steps"));

        if (rawSteps.isEmpty()) {
            String question = clarification != null ? clarification : "Can you describe what you want to do in more detail?";
            logs.add(logEntry(traceId, user, intent, 0, "clarify", ActionStatus.SUCCESS, question));
            actionLogRepository.saveAll(logs);
            return new IntentResponse(traceId, intent, user.getName(), user.getRole(), summary, null, question, List.of());
        }

        List<StepResultDto> results = new ArrayList<>();
        String followUpQuestion = null;
        int stepNumber = 0;

        for (Map<String, Object> raw : rawSteps.subList(0, Math.min(MAX_STEPS, rawSteps.size()))) {
            stepNumber++;
            String actionName = asText(raw.get("action"));
            Map<String, Object> args = toArgs(raw.get("args"));
            String reason = asText(raw.get("reason"));

            StepResultDto result = runStep(stepNumber, actionName, args, reason, user);
            results.add(result);
            logs.add(logEntry(traceId, user, intent, stepNumber, actionName, result.status(),
                    "args=" + args + " | " + result.message()));

            if (result.status() != ActionStatus.SUCCESS) {
                if (result.status() == ActionStatus.FAILED) {
                    followUpQuestion = result.message();
                }
                break;
            }
        }
        long executed = System.currentTimeMillis();

        String answer = writeAnswer(intent, results);
        actionLogRepository.saveAll(logs);
        long finished = System.currentTimeMillis();

        log.info("Intent {} took {} ms (plan {} ms, actions {} ms, answer + save {} ms)",
                traceId, finished - started, planned - started, executed - planned, finished - executed);

        return new IntentResponse(traceId, intent, user.getName(), user.getRole(),
                summary, answer, followUpQuestion, results);
    }

    private StepResultDto runStep(int stepNumber, String actionName, Map<String, Object> args,
                                  String reason, AppUser user) {
        ActionDefinition action = actionRegistry.find(actionName);
        if (action == null) {
            return new StepResultDto(stepNumber, actionName, args, reason, ActionStatus.FAILED,
                    "I don't know how to do '" + actionName + "'. Can you rephrase your goal?", null, null);
        }
        if (!action.allowedRoles().contains(user.getRole())) {
            return new StepResultDto(stepNumber, actionName, args, reason, ActionStatus.BLOCKED,
                    "Permission denied: " + user.getRole() + " users can't run " + actionName
                            + ". Ask an admin or switch to a user with access.", null, null);
        }
        try {
            ActionResult result = action.handler().apply(args);
            return new StepResultDto(stepNumber, actionName, args, reason, ActionStatus.SUCCESS,
                    result.message(), result.data(), result.ui());
        } catch (NotFoundException e) {
            return new StepResultDto(stepNumber, actionName, args, reason, ActionStatus.FAILED,
                    e.getMessage() + ". Can you check the details and try again?", null, null);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return new StepResultDto(stepNumber, actionName, args, reason, ActionStatus.FAILED,
                    e.getMessage(), null, null);
        }
    }

    private String catalog() {
        if (catalogCache == null) {
            catalogCache = productService.getProducts(null, null).stream()
                    .map(p -> p.id() + ": " + p.name() + " (" + p.category() + ", ₹" + p.price() + ")")
                    .collect(Collectors.joining("\n"));
        }
        return catalogCache;
    }

    private String buildPlannerPrompt() {
        return """
                You are the planner inside IntentOS, the admin console of NovaMart, an online electronics store.
                Turn the user's goal into a short list of app actions that the app will run in order.

                Available actions:
                %s
                Product catalog (id: name):
                %s

                Today's date is %s.

                Rules:
                - Use only the actions listed above, with the exact argument names.
                - Use at most 6 steps.
                - Every action already opens the right page, so add "navigate" only when the user just wants to open a page.
                - To explain a failed payment, use getOrder and then investigatePayment.
                - Never invent order numbers or product ids. If a needed value is missing, return no steps and ask one short question in "clarification".
                - If the goal is not about this store, return no steps and say in "clarification" what you can help with.

                Reply with JSON only, in exactly this shape:
                {"summary": "one line describing the plan", "clarification": null, "steps": [{"action": "getOrder", "args": {"orderNumber": 1042}, "reason": "short reason"}]}
                """.formatted(actionRegistry.describeForPrompt(), catalog(), LocalDate.now());
    }

    private String writeAnswer(String intent, List<StepResultDto> results) {
        if (results.isEmpty()) {
            return null;
        }
        StringBuilder sb = new StringBuilder("User goal: ").append(intent).append("\n\nResults:\n");
        for (StepResultDto r : results) {
            String data = r.data() == null ? "" : String.valueOf(r.data());
            if (data.length() > MAX_DATA_CHARS) {
                data = data.substring(0, MAX_DATA_CHARS) + "...";
            }
            sb.append("Step ").append(r.stepNumber()).append(" ").append(r.action())
                    .append(" [").append(r.status()).append("]: ").append(r.message())
                    .append("\nData: ").append(data).append("\n");
        }
        try {
            return groqClient.chatFast(ANSWER_PROMPT, sb.toString()).trim();
        } catch (Exception e) {
            log.warn("Answer writer failed: {}", e.getMessage());
            return results.get(results.size() - 1).message();
        }
    }

    private ActionLog logEntry(String traceId, AppUser user, String intent, int stepNumber,
                               String actionName, ActionStatus status, String details) {
        return ActionLog.builder()
                .traceId(traceId)
                .userName(user.getName())
                .userRole(user.getRole())
                .intentText(intent)
                .stepNumber(stepNumber)
                .actionName(actionName)
                .status(status)
                .details(details)
                .createdAt(LocalDateTime.now())
                .build();
    }

    private static String asText(Object value) {
        if (value == null) {
            return null;
        }
        String s = value.toString().trim();
        return s.isEmpty() || s.equalsIgnoreCase("null") ? null : s;
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> toStepList(Object value) {
        if (!(value instanceof List<?> list)) {
            return List.of();
        }
        return list.stream()
                .filter(item -> item instanceof Map)
                .map(item -> (Map<String, Object>) item)
                .toList();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> toArgs(Object value) {
        if (value instanceof Map<?, ?> map) {
            return new LinkedHashMap<>((Map<String, Object>) map);
        }
        return new LinkedHashMap<>();
    }
}
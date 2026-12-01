package com.intentos.backend.ai;

import com.intentos.backend.dto.ComparisonDto;
import com.intentos.backend.dto.InvestigationDto;
import com.intentos.backend.dto.OrderDto;
import com.intentos.backend.dto.PaymentDto;
import com.intentos.backend.dto.ProductDto;
import com.intentos.backend.dto.ReportDto;
import com.intentos.backend.model.OrderStatus;
import com.intentos.backend.model.PaymentStatus;
import com.intentos.backend.model.Role;
import com.intentos.backend.service.OrderService;
import com.intentos.backend.service.PaymentService;
import com.intentos.backend.service.ProductService;
import com.intentos.backend.service.ReportService;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;

@Component
public class ActionRegistry {

    public static final List<String> PAGES =
            List.of("dashboard", "products", "orders", "payments", "reports", "trail");

    private static final Set<Role> ALL_ROLES = EnumSet.allOf(Role.class);
    private static final Set<Role> SUPPORT_AND_ADMIN = EnumSet.of(Role.SUPPORT, Role.ADMIN);
    private static final Set<Role> ADMIN_ONLY = EnumSet.of(Role.ADMIN);

    private final Map<String, ActionDefinition> actions = new LinkedHashMap<>();

    private final ProductService productService;
    private final OrderService orderService;
    private final PaymentService paymentService;
    private final ReportService reportService;

    public ActionRegistry(ProductService productService,
                          OrderService orderService,
                          PaymentService paymentService,
                          ReportService reportService) {
        this.productService = productService;
        this.orderService = orderService;
        this.paymentService = paymentService;
        this.reportService = reportService;
        registerAll();
    }

    public ActionDefinition find(String name) {
        return name == null ? null : actions.get(name);
    }

    public String describeForPrompt() {
        StringBuilder sb = new StringBuilder();
        for (ActionDefinition action : actions.values()) {
            sb.append("- ").append(action.name())
                    .append(" | args: ").append(action.args())
                    .append(" | ").append(action.description())
                    .append("\n");
        }
        return sb.toString();
    }

    private void register(String name, String args, String description, Set<Role> roles,
                          Function<Map<String, Object>, ActionResult> handler) {
        actions.put(name, new ActionDefinition(name, args, description, roles, handler));
    }

    private void registerAll() {

        register("navigate",
                "page (one of: dashboard, products, orders, payments, reports, trail)",
                "Open a page of the app",
                ALL_ROLES,
                args -> {
                    String page = text(args, "page");
                    if (page == null || !PAGES.contains(page.toLowerCase())) {
                        throw new IllegalArgumentException(
                                "Which page should I open? Options: " + String.join(", ", PAGES));
                    }
                    return new ActionResult("Opened the " + page.toLowerCase() + " page", null, ui(page.toLowerCase()));
                });

        register("searchProducts",
                "query (optional text), category (optional: Phones, Laptops, Audio, Wearables, Accessories)",
                "Find products by name or category",
                ALL_ROLES,
                args -> {
                    String query = text(args, "query");
                    String category = text(args, "category");
                    List<ProductDto> products = productService.getProducts(category, query);
                    return new ActionResult("Found " + products.size() + " products", products,
                            ui("products", "query", query, "category", category));
                });

        register("compareProducts",
                "productIds (list of 2 to 4 product ids from the catalog)",
                "Compare products side by side on price, rating and stock",
                ALL_ROLES,
                args -> {
                    List<Long> ids = numberList(args, "productIds");
                    ComparisonDto comparison = productService.compare(ids);
                    return new ActionResult(
                            "Compared " + comparison.products().size() + " products. Cheapest: "
                                    + comparison.cheapest() + ". Best rated: " + comparison.highestRated(),
                            comparison,
                            ui("products", "compareIds", ids));
                });

        register("listOrders",
                "status (optional: PLACED, PAID, PAYMENT_FAILED, SHIPPED, DELIVERED, REFUNDED)",
                "List orders, newest first",
                ALL_ROLES,
                args -> {
                    OrderStatus status = enumValue(OrderStatus.class, text(args, "status"));
                    List<OrderDto> orders = orderService.getOrders(status);
                    return new ActionResult(
                            "Found " + orders.size() + " orders" + (status != null ? " with status " + status : ""),
                            orders,
                            ui("orders", "status", status));
                });

        register("getOrder",
                "orderNumber (number)",
                "Open one order",
                ALL_ROLES,
                args -> {
                    Long orderNumber = requiredNumber(args, "orderNumber", "Which order number do you mean?");
                    OrderDto order = orderService.getOrder(orderNumber);
                    return new ActionResult("Order " + orderNumber + " is " + order.status(), order,
                            ui("orders", "focus", orderNumber));
                });

        register("listPayments",
                "status (optional: SUCCESS, FAILED, PENDING, REFUNDED)",
                "List payments, newest first",
                SUPPORT_AND_ADMIN,
                args -> {
                    PaymentStatus status = enumValue(PaymentStatus.class, text(args, "status"));
                    List<PaymentDto> payments = paymentService.getPayments(status);
                    return new ActionResult(
                            "Found " + payments.size() + " payments" + (status != null ? " with status " + status : ""),
                            payments,
                            ui("payments", "status", status));
                });

        register("getPayment",
                "orderNumber (number)",
                "Open the payment of one order",
                SUPPORT_AND_ADMIN,
                args -> {
                    Long orderNumber = requiredNumber(args, "orderNumber", "Which order's payment do you mean?");
                    PaymentDto payment = paymentService.getPaymentByOrder(orderNumber);
                    return new ActionResult("Payment for order " + orderNumber + " is " + payment.status(), payment,
                            ui("payments", "focus", orderNumber));
                });

        register("investigatePayment",
                "orderNumber (number)",
                "Find why a payment failed and suggest a fix",
                SUPPORT_AND_ADMIN,
                args -> {
                    Long orderNumber = requiredNumber(args, "orderNumber", "Which order's payment should I investigate?");
                    InvestigationDto investigation = paymentService.investigate(orderNumber);
                    return new ActionResult(
                            "Root cause: " + investigation.rootCause() + ". "
                                    + investigation.sameReasonLast7Days()
                                    + " payments failed for the same reason in the last 7 days",
                            investigation,
                            ui("payments", "focus", orderNumber));
                });

        register("refundPayment",
                "orderNumber (number)",
                "Refund a successful payment",
                ADMIN_ONLY,
                args -> {
                    Long orderNumber = requiredNumber(args, "orderNumber", "Which order should I refund?");
                    PaymentDto payment = paymentService.refund(orderNumber);
                    return new ActionResult("Refunded ₹" + payment.amount() + " for order " + orderNumber, payment,
                            ui("payments", "focus", orderNumber));
                });

        register("generateReport",
                "from (optional date YYYY-MM-DD), to (optional date YYYY-MM-DD). Leave both empty for last month",
                "Build a sales report for a date range",
                ALL_ROLES,
                args -> {
                    LocalDate from = date(text(args, "from"));
                    LocalDate to = date(text(args, "to"));
                    ReportDto report = (from == null || to == null)
                            ? reportService.lastMonth()
                            : reportService.generate(from, to);
                    return new ActionResult(
                            "Report " + report.from() + " to " + report.to() + ": " + report.totalOrders()
                                    + " orders, revenue ₹" + report.revenue()
                                    + ", failure rate " + report.failureRatePercent() + "%",
                            report,
                            ui("reports", "from", report.from().toString(), "to", report.to().toString()));
                });
    }

    private static String text(Map<String, Object> args, String key) {
        Object value = args.get(key);
        if (value == null) {
            return null;
        }
        String s = value.toString().trim();
        return s.isEmpty() || s.equalsIgnoreCase("null") ? null : s;
    }

    private static Long number(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number n) {
            return n.longValue();
        }
        String digits = value.toString().replaceAll("[^0-9]", "");
        return digits.isEmpty() ? null : Long.parseLong(digits);
    }

    private static Long requiredNumber(Map<String, Object> args, String key, String question) {
        Long n = number(args.get(key));
        if (n == null) {
            throw new IllegalArgumentException(question);
        }
        return n;
    }

    private static List<Long> numberList(Map<String, Object> args, String key) {
        Object value = args.get(key);
        if (!(value instanceof List<?> list)) {
            throw new IllegalArgumentException("Which products should I compare?");
        }
        return list.stream().map(ActionRegistry::number).filter(Objects::nonNull).toList();
    }

    private static LocalDate date(String value) {
        if (value == null) {
            return null;
        }
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Dates must look like 2026-11-01. Which dates do you mean?");
        }
    }

    private static <E extends Enum<E>> E enumValue(Class<E> type, String value) {
        if (value == null) {
            return null;
        }
        try {
            return Enum.valueOf(type, value.toUpperCase().replace(' ', '_'));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Unknown status '" + value + "'. Allowed: " + Arrays.toString(type.getEnumConstants()));
        }
    }

    private static Map<String, Object> ui(String page, Object... pairs) {
        Map<String, Object> ui = new LinkedHashMap<>();
        ui.put("page", page);
        for (int i = 0; i + 1 < pairs.length; i += 2) {
            if (pairs[i + 1] != null) {
                ui.put(String.valueOf(pairs[i]), pairs[i + 1]);
            }
        }
        return ui;
    }
}
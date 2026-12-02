package com.intentos.backend.config;

import com.intentos.backend.model.*;
import com.intentos.backend.repository.AppUserRepository;
import com.intentos.backend.repository.CustomerOrderRepository;
import com.intentos.backend.repository.PaymentRepository;
import com.intentos.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final long DEMO_FAILED_ORDER = 1042L;

    private final AppUserRepository userRepository;
    private final ProductRepository productRepository;
    private final CustomerOrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    private final Random random = new Random(42);

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }
        seedUsers();
        List<Product> products = seedProducts();
        seedOrdersAndPayments(products);
    }

    private void seedUsers() {
        userRepository.saveAll(List.of(
                AppUser.builder().name("Aarav Mehta").email("admin@novamart.in").role(Role.ADMIN).build(),
                AppUser.builder().name("Sneha Iyer").email("support@novamart.in").role(Role.SUPPORT).build(),
                AppUser.builder().name("Vikram Rao").email("viewer@novamart.in").role(Role.VIEWER).build()
        ));
    }

    private List<Product> seedProducts() {
        List<Product> products = List.of(
                product("Nova X1 Smartphone", "Phones", "24999", 40, 4.4, "6.5 inch AMOLED, 128 GB storage, 5000 mAh battery"),
                product("Nova X1 Pro Smartphone", "Phones", "34999", 25, 4.6, "6.7 inch AMOLED, 256 GB storage, 50 MP triple camera"),
                product("Zephyr Lite Smartphone", "Phones", "14999", 60, 4.1, "6.4 inch LCD, 64 GB storage, 6000 mAh battery"),
                product("AeroBook 14 Laptop", "Laptops", "58999", 15, 4.5, "14 inch, Ryzen 5, 16 GB RAM, 512 GB SSD"),
                product("AeroBook 16 Pro Laptop", "Laptops", "89999", 8, 4.7, "16 inch, Core i7, 32 GB RAM, 1 TB SSD"),
                product("StudyMate 15 Laptop", "Laptops", "39999", 20, 4.0, "15.6 inch, Core i3, 8 GB RAM, 512 GB SSD"),
                product("PulseBuds ANC Earbuds", "Audio", "4999", 120, 4.3, "Active noise cancelling, 30 hour battery"),
                product("BassWave Headphones", "Audio", "7999", 45, 4.4, "Over-ear, wireless, 40 hour battery"),
                product("Orbit Smartwatch", "Wearables", "9999", 35, 4.2, "AMOLED display, heart rate, SpO2, GPS"),
                product("Orbit Band 3", "Wearables", "2999", 90, 4.0, "Fitness band, 14 day battery"),
                product("VoltCharge 65W Charger", "Accessories", "1999", 150, 4.5, "GaN fast charger with 2 USB-C ports"),
                product("ShieldCase Phone Cover", "Accessories", "799", 300, 3.9, "Shockproof cover for Nova X1 series")
        );
        return productRepository.saveAll(products);
    }

    private Product product(String name, String category, String price, int stock, double rating, String description) {
        return Product.builder()
                .name(name)
                .category(category)
                .price(new BigDecimal(price))
                .stock(stock)
                .rating(rating)
                .description(description)
                .build();
    }

    private void seedOrdersAndPayments(List<Product> products) {
        String[] customers = {"Rohan Sharma", "Priya Nair", "Amit Verma", "Kavya Reddy", "Arjun Patel",
                "Neha Gupta", "Karan Singh", "Ananya Das", "Rahul Joshi", "Isha Kulkarni"};
        String[] cities = {"Mumbai", "Pune", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad"};
        String[] failureReasons = {"Insufficient funds", "Bank server timeout", "Card expired",
                "UPI PIN entered wrong 3 times", "Transaction declined by issuing bank"};
        String[] failureCodes = {"ERR_FUNDS", "ERR_TIMEOUT", "ERR_CARD_EXPIRED", "ERR_UPI_PIN", "ERR_DECLINED"};
        PaymentMethod[] methods = PaymentMethod.values();

        for (int i = 0; i < 80; i++) {
            long orderNumber = 1001L + i;
            boolean isDemoOrder = orderNumber == DEMO_FAILED_ORDER;

            Product product = products.get(random.nextInt(products.size()));
            int quantity = 1 + random.nextInt(3);
            BigDecimal total = product.getPrice().multiply(BigDecimal.valueOf(quantity));
                        LocalDateTime createdAt = isDemoOrder
                    ? LocalDateTime.now().minusHours(2)
                    : LocalDateTime.now()
                        .minusDays(random.nextInt(60))
                        .minusHours(random.nextInt(24));
            boolean failed = isDemoOrder || random.nextInt(100) < 20;
            int reasonIndex = isDemoOrder ? 1 : random.nextInt(failureReasons.length);

            CustomerOrder order = orderRepository.save(CustomerOrder.builder()
                    .orderNumber(orderNumber)
                    .customerName(customers[random.nextInt(customers.length)])
                    .customerCity(cities[random.nextInt(cities.length)])
                    .product(product)
                    .quantity(quantity)
                    .totalAmount(total)
                    .status(failed ? OrderStatus.PAYMENT_FAILED : randomSuccessStatus())
                    .createdAt(createdAt)
                    .build());

            paymentRepository.save(Payment.builder()
                    .customerOrder(order)
                    .amount(total)
                    .method(methods[random.nextInt(methods.length)])
                    .status(failed ? PaymentStatus.FAILED : PaymentStatus.SUCCESS)
                    .failureReason(failed ? failureReasons[reasonIndex] : null)
                    .gatewayCode(failed ? failureCodes[reasonIndex] : "OK")
                    .attempts(failed ? 1 + random.nextInt(3) : 1)
                    .createdAt(createdAt.plusMinutes(2))
                    .build());
        }
    }

    private OrderStatus randomSuccessStatus() {
        OrderStatus[] options = {OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED};
        return options[random.nextInt(options.length)];
    }
}
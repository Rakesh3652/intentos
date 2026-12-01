package com.intentos.backend.dto;

import com.intentos.backend.model.Product;

import java.math.BigDecimal;

public record ProductDto(
        Long id,
        String name,
        String category,
        BigDecimal price,
        Integer stock,
        Double rating,
        String description
) {
    public static ProductDto from(Product product) {
        return new ProductDto(
                product.getId(),
                product.getName(),
                product.getCategory(),
                product.getPrice(),
                product.getStock(),
                product.getRating(),
                product.getDescription()
        );
    }
}
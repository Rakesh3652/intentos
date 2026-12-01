package com.intentos.backend.dto;

import java.util.List;

public record ComparisonDto(
        List<ProductDto> products,
        String cheapest,
        String highestRated,
        String mostInStock
) {
}
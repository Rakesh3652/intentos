package com.intentos.backend.controller;

import com.intentos.backend.dto.ComparisonDto;
import com.intentos.backend.dto.ProductDto;
import com.intentos.backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public List<ProductDto> getProducts(@RequestParam(required = false) String category,
                                        @RequestParam(required = false) String search) {
        return productService.getProducts(category, search);
    }

    @GetMapping("/compare")
    public ComparisonDto compare(@RequestParam List<Long> ids) {
        return productService.compare(ids);
    }

    @GetMapping("/{id}")
    public ProductDto getProduct(@PathVariable Long id) {
        return productService.getProduct(id);
    }
}
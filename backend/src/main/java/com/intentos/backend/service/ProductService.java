package com.intentos.backend.service;

import com.intentos.backend.dto.ComparisonDto;
import com.intentos.backend.dto.ProductDto;
import com.intentos.backend.exception.NotFoundException;
import com.intentos.backend.model.Product;
import com.intentos.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<ProductDto> getProducts(String category, String search) {
        List<Product> products;
        if (search != null && !search.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCase(search.trim());
        } else if (category != null && !category.isBlank()) {
            products = productRepository.findByCategoryIgnoreCase(category.trim());
        } else {
            products = productRepository.findAll();
        }
        return products.stream().map(ProductDto::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto getProduct(Long id) {
        return productRepository.findById(id)
                .map(ProductDto::from)
                .orElseThrow(() -> new NotFoundException("Product " + id + " not found"));
    }

    @Transactional(readOnly = true)
    public ComparisonDto compare(List<Long> ids) {
        List<Long> uniqueIds = ids == null ? List.of() : ids.stream().distinct().toList();
        if (uniqueIds.size() < 2) {
            throw new IllegalArgumentException("Pick at least 2 products to compare");
        }
        List<Product> products = productRepository.findAllById(uniqueIds);
        if (products.size() != uniqueIds.size()) {
            throw new NotFoundException("One or more products were not found");
        }
        Product cheapest = products.stream().min(Comparator.comparing(Product::getPrice)).orElseThrow();
        Product highestRated = products.stream().max(Comparator.comparing(Product::getRating)).orElseThrow();
        Product mostInStock = products.stream().max(Comparator.comparing(Product::getStock)).orElseThrow();
        return new ComparisonDto(
                products.stream().map(ProductDto::from).toList(),
                cheapest.getName(),
                highestRated.getName(),
                mostInStock.getName()
        );
    }
}
package com.intentos.backend.controller;

import com.intentos.backend.model.AppUser;
import com.intentos.backend.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final AppUserRepository userRepository;

    @GetMapping
    public List<AppUser> getUsers() {
        return userRepository.findAll();
    }
}
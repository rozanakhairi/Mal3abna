package com.malabna.malabna.controller;

import com.malabna.malabna.dto.LoginRequestDTO;
import com.malabna.malabna.dto.LoginResponseDTO;
import com.malabna.malabna.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public LoginResponseDTO login(@RequestBody LoginRequestDTO request) {
        return authService.login(request);
    }
}
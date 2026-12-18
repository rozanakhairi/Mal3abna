
package com.malabna.malabna.service;

import com.malabna.malabna.dto.LoginRequestDTO;
import com.malabna.malabna.dto.LoginResponseDTO;
import com.malabna.malabna.entity.User;
import com.malabna.malabna.repository.UserRepository;
import com.malabna.malabna.security.JwtService;
import com.malabna.malabna.exception.ForbiddenException;
import com.malabna.malabna.exception.UnauthorizedException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Override
    public LoginResponseDTO login(LoginRequestDTO request) {

        // Find user by email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new UnauthorizedException("Invalid email or password"));

        // Check password
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new UnauthorizedException("Invalid email or password");
        }

        // Check account status
        if ("PENDING".equals(user.getStatus())) {
            throw new ForbiddenException(
                    "Your owner account is waiting for admin approval"
            );
        }

        if ("SUSPENDED".equals(user.getStatus())) {
            throw new ForbiddenException(
                    "Your account has been suspended"
            );
        }

        if (!"ACTIVE".equals(user.getStatus())) {
            throw new ForbiddenException(
                    "Your account is not active"
            );
        }

        // Generate JWT token
        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        // Prepare response
        LoginResponseDTO response = new LoginResponseDTO();

        response.setToken(token);
        response.setId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }
}

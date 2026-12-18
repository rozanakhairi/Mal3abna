
package com.malabna.malabna.service;

import com.malabna.malabna.dto.RegisterRequestDTO;
import com.malabna.malabna.dto.UserResponseDTO;
import com.malabna.malabna.entity.User;

import java.util.List;

public interface UserService {

    // Get all users
    List<User> getAllUsers();

    // Get user by ID
    User getUserById(Long id);

    // Get current logged-in user
    UserResponseDTO getCurrentUser();

    // Register new user
    UserResponseDTO registerUser(RegisterRequestDTO request);

    // Update existing user
    User updateUser(Long id, User user);

    // Delete user
    void deleteUser(Long id);

    // Update user account status
    UserResponseDTO updateUserStatus(Long id, String status);
}

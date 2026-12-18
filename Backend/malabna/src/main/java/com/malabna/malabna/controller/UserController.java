
package com.malabna.malabna.controller;

import com.malabna.malabna.dto.RegisterRequestDTO;
import com.malabna.malabna.dto.UserResponseDTO;
import com.malabna.malabna.entity.User;
import com.malabna.malabna.service.UserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.Valid;
import java.util.List;

@RestController //هو اللي بيستقبل البيانات ويرجعهالي في response
@RequestMapping("/api/users")
@Validated //عشان تشغلي ال انوتيشنز بتاعت @not blank
public class UserController {

    //dependency injection
    @Autowired
    private UserService userService;

    // Get all users
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get current logged-in user
    @GetMapping("/me")
    public UserResponseDTO getCurrentUser() {
        return userService.getCurrentUser();
    }

    // Get user by ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) { //5
        return userService.getUserById(id);
    }

    // Register new user
    @PostMapping("/register") //RequestBody بيستقل البيانات الل جاية من الفرونت
    public UserResponseDTO registerUser(@Valid @RequestBody RegisterRequestDTO request) {
        return userService.registerUser(request);
    }

    // Update user
    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User user) {
        return userService.updateUser(id, user);
    }

    // Delete user
    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }
}

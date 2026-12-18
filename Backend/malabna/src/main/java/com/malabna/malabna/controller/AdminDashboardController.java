
package com.malabna.malabna.controller;

import com.malabna.malabna.entity.User;
import com.malabna.malabna.dto.FieldResponseDTO;
import com.malabna.malabna.dto.BookingResponseDTO;

import com.malabna.malabna.repository.UserRepository;
import com.malabna.malabna.repository.FieldRepository;
import com.malabna.malabna.repository.BookingRepository;

import com.malabna.malabna.service.FieldService;
import com.malabna.malabna.service.BookingService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FieldRepository fieldRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private FieldService fieldService;

    @Autowired
    private BookingService bookingService;

    // Get Dashboard Statistics
    @GetMapping("/dashboard")
    public Map<String, Long> getDashboardStats() {

        return Map.of(
                "totalUsers", userRepository.count(),
                "totalFields", fieldRepository.count(),
                "totalBookings", bookingRepository.count()
        );
    }

    // Get All Users
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get All Fields
    @GetMapping("/fields")
    public List<FieldResponseDTO> getAllFields() {
        return fieldService.getAllFields();
    }

    // Get All Bookings
    @GetMapping("/bookings")
    public List<BookingResponseDTO> getAllBookings() {
        return bookingService.getAllBookings();
    }
}
